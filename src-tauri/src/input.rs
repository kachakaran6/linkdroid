use std::process::Command;

use crate::adb::{configure_command, find_adb_path};
use crate::models::{AppError, ErrorCode};
use crate::validation::{validate_coordinates, validate_device_serial, validate_keycode};

fn run_adb_input(serial: &str, args: &[&str]) -> Result<(), AppError> {
    let safe_serial = validate_device_serial(serial)?;
    let adb_path = find_adb_path().ok_or_else(|| {
        AppError::new(
            ErrorCode::AdbNotFound,
            "ADB executable not found.",
            None,
            true,
        )
    })?;

    let mut cmd = Command::new(adb_path);
    cmd.args(["-s", &safe_serial, "shell", "input"]);
    cmd.args(args);
    configure_command(&mut cmd);

    let out = cmd.output().map_err(|e| {
        AppError::new(
            ErrorCode::DeviceDisconnected,
            "Failed to send input command to device.",
            Some(e.to_string()),
            true,
        )
    })?;

    if !out.status.success() {
        return Err(AppError::new(
            ErrorCode::DeviceDisconnected,
            "Device rejected input command.",
            Some(String::from_utf8_lossy(&out.stderr).trim().to_string()),
            true,
        ));
    }
    Ok(())
}

pub fn send_tap(serial: &str, x: i32, y: i32) -> Result<(), AppError> {
    let (sx, sy) = validate_coordinates(x, y)?;
    let xs = sx.to_string();
    let ys = sy.to_string();
    run_adb_input(serial, &["tap", &xs, &ys])
}

pub fn build_swipe_args(
    serial: &str,
    x1: i32,
    y1: i32,
    x2: i32,
    y2: i32,
    duration_ms: u32,
) -> Result<Vec<String>, AppError> {
    let safe_serial = validate_device_serial(serial)?;
    let (sx1, sy1) = validate_coordinates(x1, y1)?;
    let (sx2, sy2) = validate_coordinates(x2, y2)?;
    let dur = duration_ms.clamp(50, 3000);
    Ok(vec![
        "-s".to_string(),
        safe_serial,
        "shell".to_string(),
        "input".to_string(),
        "swipe".to_string(),
        sx1.to_string(),
        sy1.to_string(),
        sx2.to_string(),
        sy2.to_string(),
        dur.to_string(),
    ])
}

pub fn send_swipe(
    serial: &str,
    x1: i32,
    y1: i32,
    x2: i32,
    y2: i32,
    duration_ms: u32,
) -> Result<(), AppError> {
    let (sx1, sy1) = validate_coordinates(x1, y1)?;
    let (sx2, sy2) = validate_coordinates(x2, y2)?;
    let dur = duration_ms.clamp(50, 3000).to_string();
    let xs1 = sx1.to_string();
    let ys1 = sy1.to_string();
    let xs2 = sx2.to_string();
    let ys2 = sy2.to_string();
    run_adb_input(serial, &["swipe", &xs1, &ys1, &xs2, &ys2, &dur])
}

pub fn send_keyevent(serial: &str, keycode: u32) -> Result<(), AppError> {
    let safe_code = validate_keycode(keycode)?;
    let ks = safe_code.to_string();
    run_adb_input(serial, &["keyevent", &ks])
}

/// Sanitizes text for `adb shell input text` (spaces become `%s`, shell special chars stripped).
pub fn sanitize_adb_text(input: &str) -> String {
    input
        .chars()
        .filter(|c| {
            c.is_ascii_alphanumeric() || matches!(c, ' ' | '.' | ',' | '-' | '_' | '@' | '/' | ':')
        })
        .map(|c| {
            if c == ' ' {
                "%s".to_string()
            } else {
                c.to_string()
            }
        })
        .collect()
}

pub fn send_text(serial: &str, text: &str) -> Result<(), AppError> {
    if text.is_empty() {
        return Ok(());
    }
    let sanitized = sanitize_adb_text(text);
    if sanitized.is_empty() {
        return Err(AppError::new(
            ErrorCode::InvalidInput,
            "No supported ASCII characters to send.",
            None,
            true,
        ));
    }
    run_adb_input(serial, &["text", &sanitized])
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn sanitizes_text_safely() {
        assert_eq!(sanitize_adb_text("hello world!"), "hello%sworld");
        assert_eq!(sanitize_adb_text("test;rm -rf"), "testrm%s-rf");
    }

    #[test]
    fn builds_validated_swipe_args() {
        let args = build_swipe_args("DEV1", 100, 1500, 100, 400, 10).unwrap();
        assert_eq!(
            args,
            vec!["-s", "DEV1", "shell", "input", "swipe", "100", "1500", "100", "400", "50"]
        );
        assert!(build_swipe_args("bad;id", 0, 0, 10, 10, 200).is_err());
        assert!(build_swipe_args("DEV1", -5, 0, 10, 10, 200).is_err());
        assert!(build_swipe_args("DEV1", 0, 0, 99999, 10, 200).is_err());
    }
}
