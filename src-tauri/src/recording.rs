use std::fs;
use std::path::{Path, PathBuf};
use std::process::Command;

use chrono::Utc;

use crate::adb::{configure_command, find_adb_path};
use crate::mirroring::capture_adb_preview_png;
use crate::models::{AppError, CaptureItem, ErrorCode};
use crate::process::ProcessRegistry;
use crate::validation::validate_device_serial;

pub fn ensure_capture_dir(capture_dir: &str) -> Result<PathBuf, AppError> {
    let dir = PathBuf::from(capture_dir);
    if !dir.exists() {
        fs::create_dir_all(&dir).map_err(|e| {
            AppError::new(
                ErrorCode::RecordingWriteFailed,
                "Could not create capture directory.",
                Some(e.to_string()),
                true,
            )
        })?;
    }
    Ok(dir)
}

pub fn take_screenshot(
    device_id: &str,
    capture_dir: &str,
    device_model: Option<String>,
) -> Result<CaptureItem, AppError> {
    let dir = ensure_capture_dir(capture_dir)?;
    let bytes = capture_adb_preview_png(device_id)?;
    let now = Utc::now();
    let file_name = format!("LinkDroid_Screenshot_{}.png", now.format("%Y%m%d_%H%M%S"));
    let file_path = dir.join(&file_name);

    fs::write(&file_path, &bytes).map_err(|e| {
        AppError::new(
            ErrorCode::RecordingWriteFailed,
            "Failed to write screenshot file.",
            Some(e.to_string()),
            true,
        )
    })?;

    Ok(CaptureItem {
        id: file_name.clone(),
        kind: "screenshot".to_string(),
        file_name,
        file_path: file_path.display().to_string(),
        size_bytes: bytes.len() as u64,
        duration_secs: None,
        created_at: now.timestamp_millis(),
        device_model,
    })
}

pub fn start_recording(
    registry: &ProcessRegistry,
    device_id: &str,
    capture_dir: &str,
    _max_fps: u32,
    _bitrate_mbps: u32,
) -> Result<CaptureItem, AppError> {
    let safe_serial = validate_device_serial(device_id)?;
    let dir = ensure_capture_dir(capture_dir)?;
    let now = Utc::now();
    let file_name = format!("LinkDroid_Recording_{}.mp4", now.format("%Y%m%d_%H%M%S"));
    let file_path = dir.join(&file_name);
    let path_str = file_path.display().to_string();

    let adb_path = find_adb_path().ok_or_else(|| {
        AppError::new(
            ErrorCode::AdbNotFound,
            "ADB was not found for recording.",
            None,
            true,
        )
    })?;
    let remote_tmp = format!("/sdcard/Download/{}", file_name);
    let mut cmd = Command::new(adb_path);
    cmd.args(["-s", &safe_serial, "shell", "screenrecord", &remote_tmp]);
    configure_command(&mut cmd);
    let child = cmd.spawn().map_err(|e| {
        AppError::new(
            ErrorCode::RecordingWriteFailed,
            "Failed to start ADB screenrecord.",
            Some(e.to_string()),
            true,
        )
    })?;
    registry.insert(format!("record-{}", safe_serial), child);

    Ok(CaptureItem {
        id: file_name.clone(),
        kind: "recording".to_string(),
        file_name,
        file_path: path_str,
        size_bytes: 0,
        duration_secs: Some(0),
        created_at: now.timestamp_millis(),
        device_model: None,
    })
}

/// Pure argument builder for `adb -s <serial> pull <remote_path> <local_path>`.
pub fn build_pull_args(
    serial: &str,
    remote_path: &str,
    local_path: &str,
) -> Result<Vec<String>, AppError> {
    let safe_serial = validate_device_serial(serial)?;
    if !remote_path.starts_with("/sdcard/Download/") || remote_path.contains("..") {
        return Err(AppError::new(
            ErrorCode::InvalidInput,
            "Invalid remote recording path.",
            None,
            true,
        ));
    }
    Ok(vec![
        "-s".to_string(),
        safe_serial,
        "pull".to_string(),
        remote_path.to_string(),
        local_path.to_string(),
    ])
}

/// Pure argument builder for `adb -s <serial> shell rm -f <remote_path>`.
pub fn build_remove_remote_args(
    serial: &str,
    remote_path: &str,
) -> Result<Vec<String>, AppError> {
    let safe_serial = validate_device_serial(serial)?;
    if !remote_path.starts_with("/sdcard/Download/") || remote_path.contains("..") {
        return Err(AppError::new(
            ErrorCode::InvalidInput,
            "Invalid remote recording path.",
            None,
            true,
        ));
    }
    Ok(vec![
        "-s".to_string(),
        safe_serial,
        "shell".to_string(),
        "rm".to_string(),
        "-f".to_string(),
        remote_path.to_string(),
    ])
}

/// Maps `adb pull` failures into plain-language COPY-DECK style errors.
pub fn classify_pull_error(raw_output: &str) -> AppError {
    let upper = raw_output.to_ascii_uppercase();
    if upper.contains("NO SPACE LEFT ON DEVICE") || upper.contains("DISK FULL") {
        return AppError::new(
            ErrorCode::RecordingWriteFailed,
            "Not enough space on this computer to save the recording.",
            Some(raw_output.trim().to_string()),
            true,
        );
    }
    if upper.contains("DOES NOT EXIST")
        || upper.contains("NO SUCH FILE")
        || upper.contains("NOT FOUND")
    {
        return AppError::new(
            ErrorCode::RecordingWriteFailed,
            "Recording file was not found on your phone.",
            Some(raw_output.trim().to_string()),
            true,
        );
    }
    AppError::new(
        ErrorCode::RecordingWriteFailed,
        "Something interrupted saving the recording.",
        Some(raw_output.trim().to_string()),
        true,
    )
}

pub fn pull_finished_recording(
    device_id: &str,
    remote_path: &str,
    local_path: &str,
) -> Result<(), AppError> {
    let adb_path = find_adb_path().ok_or_else(|| {
        AppError::new(
            ErrorCode::AdbNotFound,
            "Android Debug Bridge (ADB) was not found.",
            None,
            true,
        )
    })?;

    let pull_args = build_pull_args(device_id, remote_path, local_path)?;
    let mut pull_cmd = Command::new(&adb_path);
    pull_cmd.args(&pull_args);
    configure_command(&mut pull_cmd);
    let out = pull_cmd.output().map_err(|e| {
        AppError::new(
            ErrorCode::RecordingWriteFailed,
            "Something interrupted saving the recording.",
            Some(e.to_string()),
            true,
        )
    })?;

    if !out.status.success() {
        let combined = format!(
            "{}\n{}",
            String::from_utf8_lossy(&out.stdout),
            String::from_utf8_lossy(&out.stderr)
        );
        return Err(classify_pull_error(&combined));
    }

    // Best-effort cleanup of the temporary file on the phone
    if let Ok(rm_args) = build_remove_remote_args(device_id, remote_path) {
        let mut rm_cmd = Command::new(&adb_path);
        rm_cmd.args(&rm_args);
        configure_command(&mut rm_cmd);
        let _ = rm_cmd.output();
    }

    Ok(())
}

pub fn stop_recording(registry: &ProcessRegistry, device_id: &str) -> Result<bool, AppError> {
    let safe_serial = validate_device_serial(device_id)?;
    Ok(registry.stop(&format!("record-{}", safe_serial)))
}

pub fn list_captures(capture_dir: &str) -> Result<Vec<CaptureItem>, AppError> {
    let dir = Path::new(capture_dir);
    if !dir.exists() {
        return Ok(Vec::new());
    }

    let mut items = Vec::new();
    let entries = fs::read_dir(dir).map_err(|e| {
        AppError::new(
            ErrorCode::RecordingWriteFailed,
            "Failed to read capture directory.",
            Some(e.to_string()),
            true,
        )
    })?;

    for entry in entries.flatten() {
        let path = entry.path();
        if !path.is_file() {
            continue;
        }
        let ext = path
            .extension()
            .and_then(|e| e.to_str())
            .unwrap_or("")
            .to_lowercase();
        let kind = match ext.as_str() {
            "png" | "jpg" | "jpeg" => "screenshot",
            "mp4" | "mkv" => "recording",
            _ => continue,
        };
        let meta = match entry.metadata() {
            Ok(m) => m,
            Err(_) => continue,
        };
        let file_name = path
            .file_name()
            .and_then(|n| n.to_str())
            .unwrap_or("capture")
            .to_string();
        let created_at = meta
            .modified()
            .ok()
            .and_then(|t| t.duration_since(std::time::UNIX_EPOCH).ok())
            .map(|d| d.as_millis() as i64)
            .unwrap_or(0);

        items.push(CaptureItem {
            id: file_name.clone(),
            kind: kind.to_string(),
            file_name,
            file_path: path.display().to_string(),
            size_bytes: meta.len(),
            duration_secs: None,
            created_at,
            device_model: None,
        });
    }

    items.sort_by(|a, b| b.created_at.cmp(&a.created_at));
    Ok(items)
}

pub fn delete_capture(file_path: &str, capture_dir: &str) -> Result<(), AppError> {
    let target = PathBuf::from(file_path);
    let base = PathBuf::from(capture_dir);
    let canon_target = fs::canonicalize(&target).map_err(|_| {
        AppError::new(
            ErrorCode::InvalidInput,
            "Capture file not found.",
            None,
            true,
        )
    })?;
    let canon_base = fs::canonicalize(&base).map_err(|_| {
        AppError::new(
            ErrorCode::InvalidInput,
            "Capture directory not found.",
            None,
            true,
        )
    })?;

    if !canon_target.starts_with(&canon_base) {
        return Err(AppError::new(
            ErrorCode::InvalidInput,
            "Refusing to delete file outside capture directory.",
            None,
            true,
        ));
    }

    fs::remove_file(canon_target).map_err(|e| {
        AppError::new(
            ErrorCode::RecordingWriteFailed,
            "Failed to delete capture file.",
            Some(e.to_string()),
            true,
        )
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn builds_pull_and_remove_args_safely() {
        let pull = build_pull_args(
            "3086027538000H5",
            "/sdcard/Download/LinkDroid_Recording_20261219.mp4",
            "C:\\Captures\\rec.mp4",
        )
        .unwrap();
        assert_eq!(
            pull,
            vec![
                "-s",
                "3086027538000H5",
                "pull",
                "/sdcard/Download/LinkDroid_Recording_20261219.mp4",
                "C:\\Captures\\rec.mp4",
            ]
        );

        let rm = build_remove_remote_args(
            "3086027538000H5",
            "/sdcard/Download/LinkDroid_Recording_20261219.mp4",
        )
        .unwrap();
        assert_eq!(
            rm,
            vec![
                "-s",
                "3086027538000H5",
                "shell",
                "rm",
                "-f",
                "/sdcard/Download/LinkDroid_Recording_20261219.mp4",
            ]
        );
    }

    #[test]
    fn rejects_invalid_serial_and_path_traversal_on_pull() {
        assert!(build_pull_args("bad;id", "/sdcard/Download/a.mp4", "a.mp4").is_err());
        assert!(build_pull_args("DEV1", "/sdcard/Download/../secret", "a.mp4").is_err());
        assert!(build_remove_remote_args("DEV1", "/data/local/tmp/a.mp4").is_err());
    }

    #[test]
    fn classifies_missing_file_and_disk_full_errors() {
        let missing = classify_pull_error("adb: error: remote object '/sdcard/Download/x.mp4' does not exist");
        assert!(missing.message.contains("not found on your phone"));

        let full = classify_pull_error("No space left on device");
        assert!(full.message.contains("Not enough space"));
    }
}
