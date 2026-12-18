use std::process::Command;

use chrono::Utc;

use crate::adb::{configure_command, find_adb_path, find_scrcpy_path};
use crate::models::{
    AppError, DeviceCapabilities, ErrorCode, SessionState, SessionStatus, StreamConfig,
    WindowLayout,
};
use crate::process::ProcessRegistry;
use crate::validation::{validate_device_serial, validate_stream_config};

/// Builds validated argument list for `scrcpy`.
pub fn build_scrcpy_args(
    serial: &str,
    config: &StreamConfig,
    layout: &WindowLayout,
    record_path: Option<&str>,
) -> Vec<String> {
    let mut args = vec![
        "--serial".to_string(),
        serial.to_string(),
        "--max-size".to_string(),
        config.max_size.to_string(),
        "--max-fps".to_string(),
        config.max_fps.to_string(),
        "--video-bit-rate".to_string(),
        format!("{}M", config.video_bitrate_mbps),
        "--video-codec".to_string(),
        config.codec.clone(),
        "--window-title".to_string(),
        format!("LinkDroid — {}", serial),
    ];

    if layout.always_on_top {
        args.push("--always-on-top".to_string());
    }
    if layout.borderless {
        args.push("--window-borderless".to_string());
    }
    if config.show_touches {
        args.push("--show-touches".to_string());
    }
    if config.stay_awake {
        args.push("--stay-awake".to_string());
    }
    if config.turn_screen_off {
        args.push("--turn-screen-off".to_string());
    }
    if !config.audio_enabled {
        args.push("--no-audio".to_string());
    }

    match config.orientation.as_str() {
        "portrait" => {
            args.push("--lock-video-orientation=0".to_string());
        }
        "landscape" => {
            args.push("--lock-video-orientation=1".to_string());
        }
        _ => {}
    }

    if let Some(path) = record_path {
        args.push("--record".to_string());
        args.push(path.to_string());
    }

    args
}

pub fn start_mirroring_session(
    registry: &ProcessRegistry,
    device_id: &str,
    config: &StreamConfig,
    layout: &WindowLayout,
) -> Result<SessionState, AppError> {
    let safe_serial = validate_device_serial(device_id)?;
    let safe_config = validate_stream_config(config)?;

    let scrcpy_path = find_scrcpy_path().ok_or_else(|| {
        AppError::new(
            ErrorCode::ScrcpyNotFound,
            "scrcpy mirroring engine was not found.",
            Some("Install scrcpy (e.g. via `winget install Genymobile.scrcpy`) and ensure scrcpy.exe is on PATH.".to_string()),
            true,
        )
    })?;

    let args = build_scrcpy_args(&safe_serial, &safe_config, layout, None);
    let mut cmd = Command::new(scrcpy_path);
    cmd.args(&args);
    configure_command(&mut cmd);

    let child = cmd.spawn().map_err(|e| {
        AppError::new(
            ErrorCode::StreamStartFailed,
            "Failed to launch scrcpy mirroring engine.",
            Some(e.to_string()),
            true,
        )
    })?;

    let session_id = format!("mirror-{}", safe_serial);
    registry.insert(session_id.clone(), child);

    Ok(SessionState {
        session_id,
        device_id: safe_serial,
        status: SessionStatus::Active,
        started_at: Utc::now().timestamp_millis(),
        stream_config: safe_config,
        engine_mode: "scrcpy".to_string(),
        message: Some("Live USB mirroring active via scrcpy.".to_string()),
    })
}

pub fn stop_mirroring_session(registry: &ProcessRegistry, session_id: &str) -> bool {
    registry.stop(session_id)
}

/// Captures a single PNG frame over ADB (`exec-out screencap -p`) for preview or diagnostics.
pub fn capture_adb_preview_png(device_id: &str) -> Result<Vec<u8>, AppError> {
    let safe_serial = validate_device_serial(device_id)?;
    let adb_path = find_adb_path().ok_or_else(|| {
        AppError::new(
            ErrorCode::AdbNotFound,
            "ADB executable not found.",
            None,
            true,
        )
    })?;

    let mut cmd = Command::new(adb_path);
    cmd.args(["-s", &safe_serial, "exec-out", "screencap", "-p"]);
    configure_command(&mut cmd);
    let out = cmd.output().map_err(|e| {
        AppError::new(
            ErrorCode::StreamStartFailed,
            "Failed to capture preview frame from device.",
            Some(e.to_string()),
            true,
        )
    })?;

    if !out.status.success() || out.stdout.is_empty() {
        return Err(AppError::new(
            ErrorCode::DeviceDisconnected,
            "Device did not return a screen frame. Check USB connection or authorization.",
            Some(String::from_utf8_lossy(&out.stderr).trim().to_string()),
            true,
        ));
    }

    Ok(out.stdout)
}

pub fn get_device_capabilities(device_id: &str, sdk_int: Option<u32>) -> Result<DeviceCapabilities, AppError> {
    let safe_serial = validate_device_serial(device_id)?;
    let scrcpy_available = find_scrcpy_path().is_some();
    let adb_available = find_adb_path().is_some();

    let (audio_supported, audio_reason) = match (scrcpy_available, sdk_int) {
        (false, _) => (
            false,
            "Requires scrcpy 2.0+ and Android 11 (API 30) or higher.".to_string(),
        ),
        (true, Some(sdk)) if sdk >= 30 => (
            true,
            format!("Supported via scrcpy audio forwarding (Android API {}).", sdk),
        ),
        (true, Some(sdk)) => (
            false,
            format!(
                "Android API {} detected. Audio forwarding requires Android 11 (API 30) or higher.",
                sdk
            ),
        ),
        (true, None) => (
            false,
            "Android API level unknown. Connect and authorize device to detect audio support."
                .to_string(),
        ),
    };

    Ok(DeviceCapabilities {
        device_id: safe_serial,
        adb_control: adb_available,
        scrcpy_mirroring: scrcpy_available,
        audio_forwarding_supported: audio_supported,
        audio_support_reason: audio_reason,
        android_sdk: sdk_int,
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn builds_expected_scrcpy_args() {
        let cfg = StreamConfig {
            max_size: 1280,
            max_fps: 60,
            video_bitrate_mbps: 8,
            codec: "h264".to_string(),
            orientation: "portrait".to_string(),
            show_touches: true,
            stay_awake: true,
            turn_screen_off: false,
            audio_enabled: false,
        };
        let layout = WindowLayout {
            always_on_top: true,
            borderless: true,
            ..WindowLayout::default()
        };
        let args = build_scrcpy_args("RF8M90ABCDE", &cfg, &layout, None);
        assert!(args.contains(&"--serial".to_string()));
        assert!(args.contains(&"RF8M90ABCDE".to_string()));
        assert!(args.contains(&"--always-on-top".to_string()));
        assert!(args.contains(&"--window-borderless".to_string()));
        assert!(args.contains(&"--show-touches".to_string()));
        assert!(args.contains(&"--no-audio".to_string()));
        assert!(args.contains(&"--lock-video-orientation=0".to_string()));
    }
}
