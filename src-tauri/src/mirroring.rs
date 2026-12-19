use std::io::Read;
use std::net::TcpStream;
use std::process::Command;
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Arc;
use std::thread;
use std::time::Duration;

use chrono::Utc;
use tauri::{AppHandle, Emitter};

use crate::adb::{configure_command, find_adb_path};
use crate::models::{
    AppError, DeviceCapabilities, ErrorCode, SessionState, SessionStatus, StreamConfig,
};
use crate::validation::{validate_device_serial, validate_stream_config};

pub const STREAM_LOCAL_PORT: u16 = 19876;

#[derive(Clone, serde::Serialize)]
#[serde(rename_all = "camelCase")]
pub struct FramePayload {
    pub device_id: String,
    pub width: u32,
    pub height: u32,
    pub jpeg_base64: String,
}

/// Checks whether `com.linkdroid.flow` (or `.debug`) is installed on the Android device.
pub fn is_companion_installed(serial: &str) -> bool {
    let Some(adb_path) = find_adb_path() else {
        return false;
    };
    let mut cmd = Command::new(adb_path);
    cmd.args(["-s", serial, "shell", "pm", "list", "packages", "com.linkdroid.flow"]);
    configure_command(&mut cmd);
    let Ok(out) = cmd.output() else {
        return false;
    };
    let text = String::from_utf8_lossy(&out.stdout);
    text.contains("com.linkdroid.flow")
}

/// Sets up `adb forward tcp:19876 localabstract:linkdroid_stream` and streams JPEG frames
/// from our first-party Android app into the Tauri UI via `linkdroid://frame` events.
pub fn start_first_party_stream(
    app: AppHandle,
    stop_flag: Arc<AtomicBool>,
    device_id: &str,
    config: &StreamConfig,
) -> Result<SessionState, AppError> {
    let safe_serial = validate_device_serial(device_id)?;
    let safe_config = validate_stream_config(config)?;
    let adb_path = find_adb_path().ok_or_else(|| {
        AppError::new(
            ErrorCode::AdbNotFound,
            "Android Debug Bridge (ADB) was not found.",
            None,
            true,
        )
    })?;

    let mut fwd = Command::new(&adb_path);
    fwd.args([
        "-s",
        &safe_serial,
        "forward",
        &format!("tcp:{}", STREAM_LOCAL_PORT),
        "localabstract:linkdroid_stream",
    ]);
    configure_command(&mut fwd);
    let fwd_out = fwd.output().map_err(|e| {
        AppError::new(
            ErrorCode::StreamStartFailed,
            "Failed to establish USB ADB port forward.",
            Some(e.to_string()),
            true,
        )
    })?;
    if !fwd_out.status.success() {
        return Err(AppError::new(
            ErrorCode::StreamStartFailed,
            "ADB port forward failed. Check USB connection and authorization.",
            Some(String::from_utf8_lossy(&fwd_out.stderr).trim().to_string()),
            true,
        ));
    }

    let serial_clone = safe_serial.clone();
    let app_clone = app.clone();
    thread::spawn(move || {
        if let Ok(png) = capture_adb_preview_png(&serial_clone) {
            let _ = app_clone.emit(
                "linkdroid://frame",
                FramePayload {
                    device_id: serial_clone.clone(),
                    width: 0,
                    height: 0,
                    jpeg_base64: base64_encode(&png),
                },
            );
        }
        while !stop_flag.load(Ordering::Relaxed) {
            match TcpStream::connect(("127.0.0.1", STREAM_LOCAL_PORT)) {
                Ok(mut stream) => {
                    let _ = stream.set_read_timeout(Some(Duration::from_secs(3)));
                    let mut header = [0u8; 12];
                    while !stop_flag.load(Ordering::Relaxed) {
                        if stream.read_exact(&mut header).is_err() {
                            break;
                        }
                        let len = u32::from_be_bytes([header[0], header[1], header[2], header[3]]) as usize;
                        let width = u32::from_be_bytes([header[4], header[5], header[6], header[7]]);
                        let height = u32::from_be_bytes([header[8], header[9], header[10], header[11]]);

                        if len == 0 || len > 8 * 1024 * 1024 {
                            break;
                        }
                        let mut jpeg = vec![0u8; len];
                        if stream.read_exact(&mut jpeg).is_err() {
                            break;
                        }
                        let payload = FramePayload {
                            device_id: serial_clone.clone(),
                            width,
                            height,
                            jpeg_base64: base64_encode(&jpeg),
                        };
                        let _ = app.emit("linkdroid://frame", payload);
                    }
                }
                Err(_) => {
                    thread::sleep(Duration::from_millis(500));
                }
            }
        }
    });

    Ok(SessionState {
        session_id: format!("stream-{}", safe_serial),
        device_id: safe_serial,
        status: SessionStatus::Active,
        started_at: Utc::now().timestamp_millis(),
        stream_config: safe_config,
        engine_mode: "linkdroid-first-party".to_string(),
        message: Some(
            "Connected via LinkDroid USB stream. Tap Start Screen Sharing in LinkDroid Mobile."
                .to_string(),
        ),
    })
}

/// Captures a single PNG frame over ADB (`exec-out screencap -p`) for preview or screenshots.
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

pub fn get_device_capabilities(
    device_id: &str,
    sdk_int: Option<u32>,
) -> Result<DeviceCapabilities, AppError> {
    let safe_serial = validate_device_serial(device_id)?;
    let adb_available = find_adb_path().is_some();
    let companion_installed = is_companion_installed(&safe_serial);

    Ok(DeviceCapabilities {
        device_id: safe_serial,
        adb_control: adb_available,
        scrcpy_mirroring: companion_installed,
        audio_forwarding_supported: false,
        audio_support_reason:
            "First-party LinkDroid USB stream focuses on low-latency video & control; audio forwarding is gated."
                .to_string(),
        android_sdk: sdk_int,
    })
}

pub fn base64_encode(input: &[u8]) -> String {
    const TABLE: &[u8; 64] = b"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    let mut out = String::with_capacity(input.len().div_ceil(3) * 4);
    for chunk in input.chunks(3) {
        let b0 = chunk[0] as u32;
        let b1 = if chunk.len() > 1 { chunk[1] as u32 } else { 0 };
        let b2 = if chunk.len() > 2 { chunk[2] as u32 } else { 0 };
        let triple = (b0 << 16) | (b1 << 8) | b2;
        out.push(TABLE[((triple >> 18) & 0x3F) as usize] as char);
        out.push(TABLE[((triple >> 12) & 0x3F) as usize] as char);
        if chunk.len() > 1 {
            out.push(TABLE[((triple >> 6) & 0x3F) as usize] as char);
        } else {
            out.push('=');
        }
        if chunk.len() > 2 {
            out.push(TABLE[(triple & 0x3F) as usize] as char);
        } else {
            out.push('=');
        }
    }
    out
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn encodes_base64_cleanly() {
        assert_eq!(base64_encode(b"linkdroid"), "bGlua2Ryb2lk");
    }
}
