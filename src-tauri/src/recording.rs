use std::fs;
use std::path::{Path, PathBuf};
use std::process::Command;

use chrono::Utc;

use crate::adb::{configure_command, find_adb_path, find_scrcpy_path};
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
    max_fps: u32,
    bitrate_mbps: u32,
) -> Result<CaptureItem, AppError> {
    let safe_serial = validate_device_serial(device_id)?;
    let dir = ensure_capture_dir(capture_dir)?;
    let now = Utc::now();
    let file_name = format!("LinkDroid_Recording_{}.mp4", now.format("%Y%m%d_%H%M%S"));
    let file_path = dir.join(&file_name);
    let path_str = file_path.display().to_string();

    if let Some(scrcpy_path) = find_scrcpy_path() {
        let mut cmd = Command::new(scrcpy_path);
        cmd.args([
            "--serial",
            &safe_serial,
            "--no-window",
            "--no-audio",
            "--max-fps",
            &max_fps.clamp(15, 60).to_string(),
            "--video-bit-rate",
            &format!("{}M", bitrate_mbps.clamp(2, 24)),
            "--record",
            &path_str,
        ]);
        configure_command(&mut cmd);
        let child = cmd.spawn().map_err(|e| {
            AppError::new(
                ErrorCode::RecordingWriteFailed,
                "Failed to start scrcpy recording.",
                Some(e.to_string()),
                true,
            )
        })?;
        registry.insert(format!("record-{}", safe_serial), child);
    } else if let Some(adb_path) = find_adb_path() {
        // Fallback: start ADB screenrecord on device; will be pulled on stop or kept if scrcpy absent.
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
    } else {
        return Err(AppError::new(
            ErrorCode::AdbNotFound,
            "Neither scrcpy nor ADB was found for recording.",
            None,
            true,
        ));
    }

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
