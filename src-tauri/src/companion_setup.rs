use std::path::{Path, PathBuf};
use std::process::Command;
use std::time::Instant;

use serde::{Deserialize, Serialize};
use tauri::{AppHandle, Emitter, Manager};

use crate::adb::{configure_command, find_adb_path};
use crate::models::{AppError, ErrorCode};
use crate::validation::validate_device_serial;

pub const RELEASE_PACKAGE: &str = "com.linkdroid.flow";
pub const DEBUG_PACKAGE: &str = "com.linkdroid.flow.debug";
pub const MAIN_ACTIVITY: &str = "com.linkdroid.flow.MainActivity";
pub const EXTRA_AUTO_REQUEST_CAPTURE: &str = "com.linkdroid.flow.extra.AUTO_REQUEST_CAPTURE";
pub const BUNDLED_APK_RESOURCE: &str = "linkdroid-companion.apk";

#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub enum SetupStepState {
    Checking,
    Installing,
    Launching,
    WaitingConsent,
    Ready,
    Failed,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SetupStateEvent {
    pub device_id: String,
    pub state: SetupStepState,
    pub message: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CompanionSetupResult {
    pub device_id: String,
    pub package_name: String,
    pub component: String,
    pub installed_now: bool,
    pub check_ms: u64,
    pub install_ms: u64,
    pub launch_ms: u64,
    pub total_ms: u64,
}

/// Pure argument builder for `adb -s <serial> shell pm list packages <pkg>`.
pub fn build_check_installed_args(serial: &str, package_name: &str) -> Result<Vec<String>, AppError> {
    let safe_serial = validate_device_serial(serial)?;
    Ok(vec![
        "-s".to_string(),
        safe_serial,
        "shell".to_string(),
        "pm".to_string(),
        "list".to_string(),
        "packages".to_string(),
        package_name.to_string(),
    ])
}

/// Pure argument builder for `adb -s <serial> shell dumpsys package <pkg>`.
pub fn build_version_query_args(serial: &str, package_name: &str) -> Result<Vec<String>, AppError> {
    let safe_serial = validate_device_serial(serial)?;
    Ok(vec![
        "-s".to_string(),
        safe_serial,
        "shell".to_string(),
        "dumpsys".to_string(),
        "package".to_string(),
        package_name.to_string(),
    ])
}

/// Pure argument builder for `adb -s <serial> install -r <apk_path>`.
pub fn build_install_args(serial: &str, apk_path: &Path) -> Result<Vec<String>, AppError> {
    let safe_serial = validate_device_serial(serial)?;
    let path_str = apk_path.to_str().ok_or_else(|| {
        AppError::new(
            ErrorCode::InvalidInput,
            "Invalid APK path.",
            Some("Path contains non-UTF-8 characters.".to_string()),
            true,
        )
    })?;
    Ok(vec![
        "-s".to_string(),
        safe_serial,
        "install".to_string(),
        "-r".to_string(),
        path_str.to_string(),
    ])
}

/// Pure argument builder for explicit intent launch with auto-request capture extra.
pub fn build_launch_args(
    serial: &str,
    package_name: &str,
    auto_request_capture: bool,
) -> Result<Vec<String>, AppError> {
    let safe_serial = validate_device_serial(serial)?;
    let component = format!("{}/{}", package_name, MAIN_ACTIVITY);
    let mut args = vec![
        "-s".to_string(),
        safe_serial,
        "shell".to_string(),
        "am".to_string(),
        "start".to_string(),
        "-n".to_string(),
        component,
    ];
    if auto_request_capture {
        args.push("--ez".to_string());
        args.push(EXTRA_AUTO_REQUEST_CAPTURE.to_string());
        args.push("true".to_string());
    }
    Ok(args)
}

/// Parses `pm list packages` output and returns the installed package name if present.
pub fn parse_installed_package(output: &str) -> Option<String> {
    for line in output.lines() {
        let pkg = line.trim().strip_prefix("package:").unwrap_or("").trim();
        if pkg == RELEASE_PACKAGE || pkg == DEBUG_PACKAGE {
            return Some(pkg.to_string());
        }
    }
    None
}

/// Extracts `versionCode=<n>` from `dumpsys package <pkg>` output.
pub fn parse_version_code(dumpsys_output: &str) -> Option<u32> {
    for line in dumpsys_output.lines() {
        if let Some(rest) = line.trim().strip_prefix("versionCode=") {
            let num_str = rest.split_whitespace().next()?;
            return num_str.parse::<u32>().ok();
        }
    }
    None
}

/// Pure state transition helper used by unit tests and runtime orchestration.
pub fn next_setup_state(
    current: SetupStepState,
    installed: bool,
    install_succeeded: Option<bool>,
    launch_succeeded: Option<bool>,
) -> SetupStepState {
    match current {
        SetupStepState::Checking => {
            if installed {
                SetupStepState::Launching
            } else {
                SetupStepState::Installing
            }
        }
        SetupStepState::Installing => match install_succeeded {
            Some(true) => SetupStepState::Launching,
            Some(false) => SetupStepState::Failed,
            None => SetupStepState::Installing,
        },
        SetupStepState::Launching => match launch_succeeded {
            Some(true) => SetupStepState::WaitingConsent,
            Some(false) => SetupStepState::Failed,
            None => SetupStepState::Launching,
        },
        SetupStepState::WaitingConsent => SetupStepState::Ready,
        SetupStepState::Ready => SetupStepState::Ready,
        SetupStepState::Failed => SetupStepState::Failed,
    }
}

/// Maps ADB install/launch failure output into plain-language COPY-DECK style errors.
pub fn classify_setup_error(raw_output: &str) -> AppError {
    let upper = raw_output.to_ascii_uppercase();
    if upper.contains("INSTALL_FAILED_USER_RESTRICTED")
        || upper.contains("INSTALL_FAILED_ABORTED")
        || upper.contains("INSTALL_CANCELED_BY_USER")
        || upper.contains("USER_RESTRICTED")
    {
        return AppError::new(
            ErrorCode::ServerStartFailed,
            "Install blocked on your phone. Tap Allow on the \"Install via USB\" prompt and try again.",
            Some(raw_output.trim().to_string()),
            true,
        );
    }

    if upper.contains("INSTALL_FAILED_INSUFFICIENT_STORAGE")
        || upper.contains("NO SPACE LEFT ON DEVICE")
    {
        return AppError::new(
            ErrorCode::ServerStartFailed,
            "Not enough storage on your phone. Free up a little space and try again.",
            Some(raw_output.trim().to_string()),
            true,
        );
    }

    if upper.contains("DECLINED") || upper.contains("PERMISSION_DENIED") {
        return AppError::new(
            ErrorCode::ServerStartFailed,
            "Sharing didn't start. Tap Start now when your phone asks.",
            Some(raw_output.trim().to_string()),
            true,
        );
    }

    AppError::new(
        ErrorCode::ServerStartFailed,
        "Something interrupted setup on your phone. We're ready when you are.",
        Some(raw_output.trim().to_string()),
        true,
    )
}

/// Locates the bundled companion APK in Tauri resources (or dev debug APK fallback).
pub fn resolve_bundled_apk(app: &AppHandle) -> Result<PathBuf, AppError> {
    if let Ok(resource_dir) = app.path().resource_dir() {
        let candidate = resource_dir.join(BUNDLED_APK_RESOURCE);
        if candidate.exists() {
            return Ok(candidate);
        }
    }

    let dev_candidates = [
        PathBuf::from("resources").join(BUNDLED_APK_RESOURCE),
        PathBuf::from("src-tauri").join("resources").join(BUNDLED_APK_RESOURCE),
        PathBuf::from("../android/app/build/outputs/apk/debug/app-debug.apk"),
        PathBuf::from("android/app/build/outputs/apk/debug/app-debug.apk"),
    ];
    for candidate in dev_candidates {
        if candidate.exists() {
            return Ok(candidate);
        }
    }

    Err(AppError::new(
        ErrorCode::ServerStartFailed,
        "Phone app package was not found on this computer.",
        Some("Expected bundled linkdroid-companion.apk or Android debug APK.".to_string()),
        true,
    ))
}

fn emit_state(app: &AppHandle, device_id: &str, state: SetupStepState, message: Option<String>) {
    let _ = app.emit(
        "linkdroid://setup-state",
        SetupStateEvent {
            device_id: device_id.to_string(),
            state,
            message,
        },
    );
}

fn preferred_package_for_apk(apk_path: &Path) -> &'static str {
    if cfg!(debug_assertions)
        || apk_path
            .file_name()
            .and_then(|n| n.to_str())
            .is_some_and(|name| name.contains("debug"))
    {
        DEBUG_PACKAGE
    } else {
        RELEASE_PACKAGE
    }
}

/// Runs the full desktop-driven setup flow for an authorized device:
/// check installed -> install if missing -> launch with capture consent extra.
pub fn ensure_companion_installed_and_launched(
    app: &AppHandle,
    device_id: &str,
) -> Result<CompanionSetupResult, AppError> {
    let safe_serial = validate_device_serial(device_id)?;
    let total_start = Instant::now();

    let adb_path = find_adb_path().ok_or_else(|| {
        AppError::new(
            ErrorCode::AdbNotFound,
            "Android Debug Bridge (ADB) was not found.",
            None,
            true,
        )
    })?;

    emit_state(app, &safe_serial, SetupStepState::Checking, None);

    // 1. Check whether com.linkdroid.flow (or .debug) is installed
    let check_start = Instant::now();
    let check_args = build_check_installed_args(&safe_serial, RELEASE_PACKAGE)?;
    let mut check_cmd = Command::new(&adb_path);
    check_cmd.args(&check_args);
    configure_command(&mut check_cmd);
    let check_out = check_cmd.output().map_err(|e| {
        AppError::new(
            ErrorCode::InternalError,
            "Could not check your phone.",
            Some(e.to_string()),
            true,
        )
    })?;
    let check_stdout = String::from_utf8_lossy(&check_out.stdout);
    let mut installed_pkg = parse_installed_package(&check_stdout);
    let check_ms = check_start.elapsed().as_millis() as u64;

    // Determine target package and install if missing
    let mut install_ms = 0u64;
    let mut installed_now = false;
    let target_pkg = if let Some(existing) = installed_pkg.take() {
        existing
    } else {
        let apk_path = resolve_bundled_apk(app)?;
        emit_state(
            app,
            &safe_serial,
            SetupStepState::Installing,
            Some("Setting up your phone…".to_string()),
        );
        let install_start = Instant::now();
        let install_args = build_install_args(&safe_serial, &apk_path)?;
        let mut install_cmd = Command::new(&adb_path);
        install_cmd.args(&install_args);
        configure_command(&mut install_cmd);
        let install_out = install_cmd.output().map_err(|e| {
            emit_state(app, &safe_serial, SetupStepState::Failed, Some(e.to_string()));
            AppError::new(
                ErrorCode::ServerStartFailed,
                "Something interrupted setup on your phone. We're ready when you are.",
                Some(e.to_string()),
                true,
            )
        })?;
        install_ms = install_start.elapsed().as_millis() as u64;

        let combined = format!(
            "{}\n{}",
            String::from_utf8_lossy(&install_out.stdout),
            String::from_utf8_lossy(&install_out.stderr)
        );
        if !install_out.status.success() {
            let err = classify_setup_error(&combined);
            emit_state(
                app,
                &safe_serial,
                SetupStepState::Failed,
                Some(err.message.clone()),
            );
            return Err(err);
        }

        installed_now = true;
        // Re-check exact installed package name (debug vs release)
        let mut recheck_cmd = Command::new(&adb_path);
        recheck_cmd.args(&check_args);
        configure_command(&mut recheck_cmd);
        if let Ok(out) = recheck_cmd.output() {
            parse_installed_package(&String::from_utf8_lossy(&out.stdout))
                .unwrap_or_else(|| preferred_package_for_apk(&apk_path).to_string())
        } else {
            preferred_package_for_apk(&apk_path).to_string()
        }
    };

    // 2. Launch with explicit intent and capture-consent extra (never bypasses consent)
    emit_state(app, &safe_serial, SetupStepState::Launching, None);
    let launch_start = Instant::now();
    let launch_args = build_launch_args(&safe_serial, &target_pkg, true)?;
    let mut launch_cmd = Command::new(&adb_path);
    launch_cmd.args(&launch_args);
    configure_command(&mut launch_cmd);
    let launch_out = launch_cmd.output().map_err(|e| {
        emit_state(app, &safe_serial, SetupStepState::Failed, Some(e.to_string()));
        AppError::new(
            ErrorCode::ServerStartFailed,
            "Could not open LinkDroid on your phone.",
            Some(e.to_string()),
            true,
        )
    })?;
    let launch_ms = launch_start.elapsed().as_millis() as u64;

    if !launch_out.status.success() {
        let combined = format!(
            "{}\n{}",
            String::from_utf8_lossy(&launch_out.stdout),
            String::from_utf8_lossy(&launch_out.stderr)
        );
        let err = classify_setup_error(&combined);
        emit_state(
            app,
            &safe_serial,
            SetupStepState::Failed,
            Some(err.message.clone()),
        );
        return Err(err);
    }

    emit_state(app, &safe_serial, SetupStepState::WaitingConsent, None);

    Ok(CompanionSetupResult {
        device_id: safe_serial,
        component: format!("{}/{}", target_pkg, MAIN_ACTIVITY),
        package_name: target_pkg,
        installed_now,
        check_ms,
        install_ms,
        launch_ms,
        total_ms: total_start.elapsed().as_millis() as u64,
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn builds_check_installed_args_without_shell() {
        let args = build_check_installed_args("3086027538000H5", RELEASE_PACKAGE).unwrap();
        assert_eq!(
            args,
            vec![
                "-s",
                "3086027538000H5",
                "shell",
                "pm",
                "list",
                "packages",
                "com.linkdroid.flow",
            ]
        );
    }

    #[test]
    fn builds_install_and_launch_args_safely() {
        let install_args =
            build_install_args("RF8M90TEST", Path::new("resources/linkdroid-companion.apk"))
                .unwrap();
        assert_eq!(
            install_args,
            vec!["-s", "RF8M90TEST", "install", "-r", "resources/linkdroid-companion.apk"]
        );

        let launch_args = build_launch_args("RF8M90TEST", DEBUG_PACKAGE, true).unwrap();
        assert_eq!(
            launch_args,
            vec![
                "-s",
                "RF8M90TEST",
                "shell",
                "am",
                "start",
                "-n",
                "com.linkdroid.flow.debug/com.linkdroid.flow.MainActivity",
                "--ez",
                EXTRA_AUTO_REQUEST_CAPTURE,
                "true",
            ]
        );
    }

    #[test]
    fn rejects_unsafe_serials_in_command_builders() {
        assert!(build_check_installed_args("abc; rm -rf /", RELEASE_PACKAGE).is_err());
        assert!(build_install_args("bad&serial", Path::new("a.apk")).is_err());
        assert!(build_launch_args("", RELEASE_PACKAGE, true).is_err());
    }

    #[test]
    fn parses_installed_package_and_version_code() {
        assert_eq!(
            parse_installed_package("package:com.linkdroid.flow\n"),
            Some(RELEASE_PACKAGE.to_string())
        );
        assert_eq!(
            parse_installed_package("package:com.linkdroid.flow.debug\n"),
            Some(DEBUG_PACKAGE.to_string())
        );
        assert_eq!(parse_installed_package("package:com.example.other\n"), None);

        let dumpsys = "    versionCode=1 minSdk=26 targetSdk=35\n    versionName=0.1.0-alpha.1";
        assert_eq!(parse_version_code(dumpsys), Some(1));
    }

    #[test]
    fn transitions_setup_states_predictably() {
        assert_eq!(
            next_setup_state(SetupStepState::Checking, false, None, None),
            SetupStepState::Installing
        );
        assert_eq!(
            next_setup_state(SetupStepState::Checking, true, None, None),
            SetupStepState::Launching
        );
        assert_eq!(
            next_setup_state(SetupStepState::Installing, false, Some(true), None),
            SetupStepState::Launching
        );
        assert_eq!(
            next_setup_state(SetupStepState::Installing, false, Some(false), None),
            SetupStepState::Failed
        );
        assert_eq!(
            next_setup_state(SetupStepState::Launching, true, None, Some(true)),
            SetupStepState::WaitingConsent
        );
        assert_eq!(
            next_setup_state(SetupStepState::WaitingConsent, true, None, Some(true)),
            SetupStepState::Ready
        );
    }

    #[test]
    fn classifies_copy_deck_install_errors() {
        let blocked = classify_setup_error("Failure [INSTALL_FAILED_USER_RESTRICTED]");
        assert!(blocked.message.contains("Install via USB"));

        let storage = classify_setup_error("Failure [INSTALL_FAILED_INSUFFICIENT_STORAGE]");
        assert!(storage.message.contains("Not enough storage"));

        let declined = classify_setup_error("Error: user declined permission");
        assert!(declined.message.contains("Tap Start now"));
    }
}
