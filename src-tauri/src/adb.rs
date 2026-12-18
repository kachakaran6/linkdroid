use std::path::PathBuf;
use std::process::Command;

#[cfg(target_os = "windows")]
use std::os::windows::process::CommandExt;

use crate::models::{AdbStatus, AndroidDevice, AppError, DeviceStatus, ErrorCode};
use crate::validation::validate_device_serial;

#[cfg(target_os = "windows")]
const CREATE_NO_WINDOW: u32 = 0x08000000;

pub fn configure_command(cmd: &mut Command) {
    #[cfg(target_os = "windows")]
    {
        cmd.creation_flags(CREATE_NO_WINDOW);
    }
}

/// Finds `adb.exe` on PATH or in standard Windows Android SDK locations.
pub fn find_adb_path() -> Option<PathBuf> {
    if let Ok(output) = {
        let mut cmd = Command::new("where");
        cmd.arg("adb");
        configure_command(&mut cmd);
        cmd.output()
    } {
        if output.status.success() {
            let stdout = String::from_utf8_lossy(&output.stdout);
            if let Some(first_line) = stdout.lines().next() {
                let p = PathBuf::from(first_line.trim());
                if p.exists() {
                    return Some(p);
                }
            }
        }
    }

    let mut candidates = Vec::new();
    if let Ok(local_app_data) = std::env::var("LOCALAPPDATA") {
        candidates.push(
            PathBuf::from(&local_app_data)
                .join("Android")
                .join("Sdk")
                .join("platform-tools")
                .join("adb.exe"),
        );
    }
    if let Ok(user_profile) = std::env::var("USERPROFILE") {
        candidates.push(
            PathBuf::from(&user_profile)
                .join("AppData")
                .join("Local")
                .join("Android")
                .join("Sdk")
                .join("platform-tools")
                .join("adb.exe"),
        );
    }
    candidates.push(PathBuf::from("C:\\platform-tools\\adb.exe"));
    candidates.push(PathBuf::from("C:\\Android\\platform-tools\\adb.exe"));

    candidates.into_iter().find(|p| p.exists())
}

/// Finds `scrcpy.exe` on PATH or in common Windows installation directories.
pub fn find_scrcpy_path() -> Option<PathBuf> {
    if let Ok(output) = {
        let mut cmd = Command::new("where");
        cmd.arg("scrcpy");
        configure_command(&mut cmd);
        cmd.output()
    } {
        if output.status.success() {
            let stdout = String::from_utf8_lossy(&output.stdout);
            if let Some(first_line) = stdout.lines().next() {
                let p = PathBuf::from(first_line.trim());
                if p.exists() {
                    return Some(p);
                }
            }
        }
    }

    let mut candidates = Vec::new();
    if let Ok(local_app_data) = std::env::var("LOCALAPPDATA") {
        candidates.push(
            PathBuf::from(&local_app_data)
                .join("Microsoft")
                .join("WinGet")
                .join("Links")
                .join("scrcpy.exe"),
        );
    }
    if let Ok(user_profile) = std::env::var("USERPROFILE") {
        candidates.push(
            PathBuf::from(&user_profile)
                .join("scoop")
                .join("shims")
                .join("scrcpy.exe"),
        );
    }
    candidates.push(PathBuf::from("C:\\scrcpy\\scrcpy.exe"));
    candidates.push(PathBuf::from("C:\\Program Files\\scrcpy\\scrcpy.exe"));

    candidates.into_iter().find(|p| p.exists())
}

pub fn check_adb_and_scrcpy_status() -> AdbStatus {
    let adb_path = find_adb_path();
    let scrcpy_path = find_scrcpy_path();

    let (available, adb_version, error) = match &adb_path {
        Some(path) => {
            let mut cmd = Command::new(path);
            cmd.arg("version");
            configure_command(&mut cmd);
            match cmd.output() {
                Ok(out) if out.status.success() => {
                    let text = String::from_utf8_lossy(&out.stdout);
                    let first = text
                        .lines()
                        .next()
                        .unwrap_or("ADB available")
                        .trim()
                        .to_string();
                    (true, Some(first), None)
                }
                Ok(out) => (
                    false,
                    None,
                    Some(String::from_utf8_lossy(&out.stderr).trim().to_string()),
                ),
                Err(e) => (false, None, Some(e.to_string())),
            }
        }
        None => (
            false,
            None,
            Some("ADB executable not found on PATH or standard Android SDK locations.".to_string()),
        ),
    };

    let (scrcpy_available, scrcpy_version) = match &scrcpy_path {
        Some(path) => {
            let mut cmd = Command::new(path);
            cmd.arg("--version");
            configure_command(&mut cmd);
            match cmd.output() {
                Ok(out) if out.status.success() => {
                    let text = String::from_utf8_lossy(&out.stdout);
                    let first = text
                        .lines()
                        .next()
                        .unwrap_or("scrcpy available")
                        .trim()
                        .to_string();
                    (true, Some(first))
                }
                _ => (false, None),
            }
        }
        None => (false, None),
    };

    AdbStatus {
        available,
        path: adb_path.map(|p| p.display().to_string()),
        version: adb_version,
        scrcpy_available,
        scrcpy_path: scrcpy_path.map(|p| p.display().to_string()),
        scrcpy_version,
        error,
    }
}

/// Parses the output of `adb devices -l` into structured `AndroidDevice` records.
pub fn parse_adb_devices_output(output: &str) -> Vec<AndroidDevice> {
    let mut devices = Vec::new();
    for line in output.lines() {
        let trimmed = line.trim();
        if trimmed.is_empty()
            || trimmed.starts_with("List of devices attached")
            || trimmed.starts_with("* daemon")
        {
            continue;
        }

        let mut parts = trimmed.split_whitespace();
        let Some(serial) = parts.next() else {
            continue;
        };
        let Some(state_str) = parts.next() else {
            continue;
        };

        let status = match state_str {
            "device" => DeviceStatus::Connected,
            "unauthorized" => DeviceStatus::Unauthorized,
            "offline" => DeviceStatus::Offline,
            "connecting" => DeviceStatus::Connecting,
            _ => DeviceStatus::Error,
        };

        let mut model = None;
        let mut product = None;
        let mut transport_id = None;

        for token in parts {
            if let Some(val) = token.strip_prefix("model:") {
                model = Some(val.replace('_', " "));
            } else if let Some(val) = token.strip_prefix("product:") {
                product = Some(val.to_string());
            } else if let Some(val) = token.strip_prefix("transport_id:") {
                transport_id = Some(val.to_string());
            }
        }

        devices.push(AndroidDevice {
            id: serial.to_string(),
            model,
            manufacturer: None,
            android_version: None,
            sdk_int: None,
            transport_id,
            product,
            status,
        });
    }
    devices
}

fn read_device_prop(adb_path: &PathBuf, serial: &str, prop: &str) -> Option<String> {
    let mut cmd = Command::new(adb_path);
    cmd.args(["-s", serial, "shell", "getprop", prop]);
    configure_command(&mut cmd);
    let out = cmd.output().ok()?;
    if !out.status.success() {
        return None;
    }
    let val = String::from_utf8_lossy(&out.stdout).trim().to_string();
    if val.is_empty() {
        None
    } else {
        Some(val)
    }
}

pub fn list_connected_devices() -> Result<Vec<AndroidDevice>, AppError> {
    let adb_path = find_adb_path().ok_or_else(|| {
        AppError::new(
            ErrorCode::AdbNotFound,
            "Android Debug Bridge (ADB) was not found.",
            Some("Install Android Platform-Tools or add adb.exe to your system PATH.".to_string()),
            true,
        )
    })?;

    let mut cmd = Command::new(&adb_path);
    cmd.args(["devices", "-l"]);
    configure_command(&mut cmd);
    let output = cmd.output().map_err(|e| {
        AppError::new(
            ErrorCode::ServerStartFailed,
            "Failed to execute ADB.",
            Some(e.to_string()),
            true,
        )
    })?;

    if !output.status.success() {
        let stderr = String::from_utf8_lossy(&output.stderr).trim().to_string();
        return Err(AppError::new(
            ErrorCode::ServerStartFailed,
            "ADB returned an error while listing devices.",
            Some(stderr),
            true,
        ));
    }

    let stdout = String::from_utf8_lossy(&output.stdout);
    let mut devices = parse_adb_devices_output(&stdout);

    for device in &mut devices {
        if device.status == DeviceStatus::Connected {
            if let Ok(safe_serial) = validate_device_serial(&device.id) {
                if device.model.is_none() {
                    device.model = read_device_prop(&adb_path, &safe_serial, "ro.product.model");
                }
                device.manufacturer =
                    read_device_prop(&adb_path, &safe_serial, "ro.product.manufacturer");
                device.android_version =
                    read_device_prop(&adb_path, &safe_serial, "ro.build.version.release");
                device.sdk_int = read_device_prop(&adb_path, &safe_serial, "ro.build.version.sdk")
                    .and_then(|s| s.parse::<u32>().ok());
            }
        }
    }

    Ok(devices)
}

pub fn restart_adb_server() -> Result<(), AppError> {
    let adb_path = find_adb_path().ok_or_else(|| {
        AppError::new(
            ErrorCode::AdbNotFound,
            "ADB not found on this machine.",
            None,
            true,
        )
    })?;

    let mut kill = Command::new(&adb_path);
    kill.arg("kill-server");
    configure_command(&mut kill);
    let _ = kill.output();

    let mut start = Command::new(&adb_path);
    start.arg("start-server");
    configure_command(&mut start);
    let out = start.output().map_err(|e| {
        AppError::new(
            ErrorCode::ServerStartFailed,
            "Failed to restart ADB server.",
            Some(e.to_string()),
            true,
        )
    })?;

    if !out.status.success() {
        return Err(AppError::new(
            ErrorCode::ServerStartFailed,
            "ADB server failed to start.",
            Some(String::from_utf8_lossy(&out.stderr).trim().to_string()),
            true,
        ));
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn parses_multiple_devices_and_states() {
        let sample = "\
* daemon not running; starting now at tcp:5037
* daemon started successfully
List of devices attached
RF8M90ABCDE            device product:o1s model:SM_G991B device:o1s transport_id:1
192.168.1.42:5555      unauthorized transport_id:2
emulator-5554          offline transport_id:3
";
        let devices = parse_adb_devices_output(sample);
        assert_eq!(devices.len(), 3);

        assert_eq!(devices[0].id, "RF8M90ABCDE");
        assert_eq!(devices[0].status, DeviceStatus::Connected);
        assert_eq!(devices[0].model.as_deref(), Some("SM G991B"));
        assert_eq!(devices[0].transport_id.as_deref(), Some("1"));

        assert_eq!(devices[1].id, "192.168.1.42:5555");
        assert_eq!(devices[1].status, DeviceStatus::Unauthorized);

        assert_eq!(devices[2].id, "emulator-5554");
        assert_eq!(devices[2].status, DeviceStatus::Offline);
    }

    #[test]
    fn handles_empty_device_list() {
        let sample = "List of devices attached\n\n";
        let devices = parse_adb_devices_output(sample);
        assert!(devices.is_empty());
    }
}
