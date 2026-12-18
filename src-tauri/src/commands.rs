use std::path::PathBuf;
use std::sync::Mutex;

use chrono::Utc;
use tauri::{AppHandle, LogicalSize, Manager, Size, State, WebviewUrl, WebviewWindowBuilder};

use crate::adb::{check_adb_and_scrcpy_status, list_connected_devices, restart_adb_server};
use crate::input::{send_keyevent, send_swipe, send_tap, send_text};
use crate::mirroring::{
    capture_adb_preview_png, get_device_capabilities, start_mirroring_session,
    stop_mirroring_session,
};
use crate::models::{
    AdbStatus, AndroidDevice, AppError, CaptureItem, DeviceCapabilities, DeviceStatus,
    DiagnosticReport, ErrorCode, SessionState, StreamConfig, UserPreferences, WindowLayout,
};
use crate::process::ProcessRegistry;
use crate::recording::{
    delete_capture, ensure_capture_dir, list_captures, start_recording, stop_recording,
    take_screenshot,
};
use crate::settings::{load_preferences, save_preferences};

pub struct AppState {
    pub registry: ProcessRegistry,
    pub config_path: PathBuf,
    pub preferences: Mutex<UserPreferences>,
}

#[tauri::command]
pub fn get_adb_status() -> AdbStatus {
    check_adb_and_scrcpy_status()
}

#[tauri::command]
pub fn list_devices() -> Result<Vec<AndroidDevice>, AppError> {
    list_connected_devices()
}

#[tauri::command]
pub fn restart_adb() -> Result<(), AppError> {
    restart_adb_server()
}

#[tauri::command]
pub fn get_capabilities(
    device_id: String,
    sdk_int: Option<u32>,
) -> Result<DeviceCapabilities, AppError> {
    get_device_capabilities(&device_id, sdk_int)
}

#[tauri::command]
pub fn start_mirroring(
    state: State<'_, AppState>,
    device_id: String,
    config: StreamConfig,
) -> Result<SessionState, AppError> {
    let layout = state
        .preferences
        .lock()
        .map(|p| p.phone_window_layout.clone())
        .unwrap_or_default();
    start_mirroring_session(&state.registry, &device_id, &config, &layout)
}

#[tauri::command]
pub fn stop_mirroring(state: State<'_, AppState>, session_id: String) -> bool {
    stop_mirroring_session(&state.registry, &session_id)
}

#[tauri::command]
pub fn get_preview_frame_base64(device_id: String) -> Result<String, AppError> {
    let bytes = capture_adb_preview_png(&device_id)?;
    Ok(base64_encode(&bytes))
}

#[tauri::command]
pub fn send_device_tap(device_id: String, x: i32, y: i32) -> Result<(), AppError> {
    send_tap(&device_id, x, y)
}

#[tauri::command]
pub fn send_device_swipe(
    device_id: String,
    x1: i32,
    y1: i32,
    x2: i32,
    y2: i32,
    duration_ms: u32,
) -> Result<(), AppError> {
    send_swipe(&device_id, x1, y1, x2, y2, duration_ms)
}

#[tauri::command]
pub fn send_device_keyevent(device_id: String, keycode: u32) -> Result<(), AppError> {
    send_keyevent(&device_id, keycode)
}

#[tauri::command]
pub fn send_device_text(device_id: String, text: String) -> Result<(), AppError> {
    send_text(&device_id, &text)
}

#[tauri::command]
pub fn capture_screenshot(
    state: State<'_, AppState>,
    device_id: String,
    device_model: Option<String>,
) -> Result<CaptureItem, AppError> {
    let capture_dir = state
        .preferences
        .lock()
        .map(|p| p.capture_directory.clone())
        .map_err(|_| AppError::new(ErrorCode::InternalError, "Lock poisoned", None, false))?;
    take_screenshot(&device_id, &capture_dir, device_model)
}

#[tauri::command]
pub fn start_device_recording(
    state: State<'_, AppState>,
    device_id: String,
    max_fps: u32,
    bitrate_mbps: u32,
) -> Result<CaptureItem, AppError> {
    let capture_dir = state
        .preferences
        .lock()
        .map(|p| p.capture_directory.clone())
        .map_err(|_| AppError::new(ErrorCode::InternalError, "Lock poisoned", None, false))?;
    start_recording(&state.registry, &device_id, &capture_dir, max_fps, bitrate_mbps)
}

#[tauri::command]
pub fn stop_device_recording(
    state: State<'_, AppState>,
    device_id: String,
) -> Result<bool, AppError> {
    stop_recording(&state.registry, &device_id)
}

#[tauri::command]
pub fn list_capture_history(state: State<'_, AppState>) -> Result<Vec<CaptureItem>, AppError> {
    let capture_dir = state
        .preferences
        .lock()
        .map(|p| p.capture_directory.clone())
        .map_err(|_| AppError::new(ErrorCode::InternalError, "Lock poisoned", None, false))?;
    list_captures(&capture_dir)
}

#[tauri::command]
pub fn remove_capture_item(state: State<'_, AppState>, file_path: String) -> Result<(), AppError> {
    let capture_dir = state
        .preferences
        .lock()
        .map(|p| p.capture_directory.clone())
        .map_err(|_| AppError::new(ErrorCode::InternalError, "Lock poisoned", None, false))?;
    delete_capture(&file_path, &capture_dir)
}

#[tauri::command]
pub fn get_preferences(state: State<'_, AppState>) -> Result<UserPreferences, AppError> {
    state
        .preferences
        .lock()
        .map(|p| p.clone())
        .map_err(|_| AppError::new(ErrorCode::InternalError, "Failed to read preferences.", None, false))
}

#[tauri::command]
pub fn update_preferences(
    state: State<'_, AppState>,
    preferences: UserPreferences,
) -> Result<UserPreferences, AppError> {
    save_preferences(&state.config_path, &preferences)?;
    if let Ok(mut guard) = state.preferences.lock() {
        *guard = preferences.clone();
    }
    Ok(preferences)
}

#[tauri::command]
pub fn reset_preferences(state: State<'_, AppState>) -> Result<UserPreferences, AppError> {
    let defaults = crate::settings::default_preferences();
    save_preferences(&state.config_path, &defaults)?;
    if let Ok(mut guard) = state.preferences.lock() {
        *guard = defaults.clone();
    }
    let _ = load_preferences(&state.config_path);
    Ok(defaults)
}

#[tauri::command]
pub fn run_diagnostics(state: State<'_, AppState>) -> DiagnosticReport {
    let adb_status = check_adb_and_scrcpy_status();
    let devices = list_connected_devices().unwrap_or_default();
    let connected_device_count = devices
        .iter()
        .filter(|d| d.status == DeviceStatus::Connected)
        .count();
    let unauthorized_device_count = devices
        .iter()
        .filter(|d| d.status == DeviceStatus::Unauthorized)
        .count();
    let offline_device_count = devices
        .iter()
        .filter(|d| d.status == DeviceStatus::Offline)
        .count();

    let capture_directory = state
        .preferences
        .lock()
        .map(|p| p.capture_directory.clone())
        .unwrap_or_default();
    let capture_directory_writable = ensure_capture_dir(&capture_directory).is_ok();

    let mut notes = Vec::new();
    if !adb_status.available {
        notes.push("ADB was not detected. Install Android Platform-Tools and restart LinkDroid.".to_string());
    }
    if !adb_status.scrcpy_available {
        notes.push("scrcpy was not detected on PATH. Live high-FPS mirroring requires scrcpy; ADB snapshot preview remains available.".to_string());
    }
    if unauthorized_device_count > 0 {
        notes.push("One or more Android devices are waiting for USB debugging authorization on the phone screen.".to_string());
    }

    DiagnosticReport {
        timestamp: Utc::now().timestamp_millis(),
        os_info: format!("{} ({})", std::env::consts::OS, std::env::consts::ARCH),
        adb_status,
        connected_device_count,
        unauthorized_device_count,
        offline_device_count,
        capture_directory,
        capture_directory_writable,
        notes,
    }
}

#[tauri::command]
pub fn open_floating_phone_window(
    app: AppHandle,
    layout: WindowLayout,
) -> Result<(), AppError> {
    if let Some(existing) = app.get_webview_window("phone-view") {
        let _ = existing.show();
        let _ = existing.set_focus();
        let _ = existing.set_always_on_top(layout.always_on_top);
        let _ = existing.set_decorations(!layout.borderless);
        return Ok(());
    }

    let builder = WebviewWindowBuilder::new(
        &app,
        "phone-view",
        WebviewUrl::App("index.html?window=phone-view".into()),
    )
    .title("LinkDroid — Phone View")
    .inner_size(layout.width as f64, layout.height as f64)
    .min_inner_size(300.0, 480.0)
    .resizable(true)
    .decorations(!layout.borderless)
    .always_on_top(layout.always_on_top);

    builder.build().map_err(|e| {
        AppError::new(
            ErrorCode::InternalError,
            "Failed to open floating phone window.",
            Some(e.to_string()),
            true,
        )
    })?;

    Ok(())
}

#[tauri::command]
pub fn close_floating_phone_window(app: AppHandle) -> Result<(), AppError> {
    if let Some(win) = app.get_webview_window("phone-view") {
        win.close().map_err(|e| {
            AppError::new(
                ErrorCode::InternalError,
                "Failed to close floating phone window.",
                Some(e.to_string()),
                true,
            )
        })?;
    }
    Ok(())
}

#[tauri::command]
pub fn set_window_always_on_top(
    app: AppHandle,
    label: String,
    always_on_top: bool,
) -> Result<(), AppError> {
    let win = app.get_webview_window(&label).ok_or_else(|| {
        AppError::new(ErrorCode::InvalidInput, "Target window not found.", None, true)
    })?;
    win.set_always_on_top(always_on_top).map_err(|e| {
        AppError::new(ErrorCode::InternalError, "Failed to update always-on-top.", Some(e.to_string()), true)
    })
}

#[tauri::command]
pub fn set_window_borderless(
    app: AppHandle,
    label: String,
    borderless: bool,
) -> Result<(), AppError> {
    let win = app.get_webview_window(&label).ok_or_else(|| {
        AppError::new(ErrorCode::InvalidInput, "Target window not found.", None, true)
    })?;
    win.set_decorations(!borderless).map_err(|e| {
        AppError::new(ErrorCode::InternalError, "Failed to update borderless mode.", Some(e.to_string()), true)
    })
}

#[tauri::command]
pub fn set_window_compact(
    app: AppHandle,
    label: String,
    compact: bool,
) -> Result<(), AppError> {
    let win = app.get_webview_window(&label).ok_or_else(|| {
        AppError::new(ErrorCode::InvalidInput, "Target window not found.", None, true)
    })?;
    let (w, h) = if compact { (340.0, 660.0) } else { (440.0, 840.0) };
    win.set_size(Size::Logical(LogicalSize::new(w, h)))
        .map_err(|e| {
            AppError::new(ErrorCode::InternalError, "Failed to resize window.", Some(e.to_string()), true)
        })
}

fn base64_encode(input: &[u8]) -> String {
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
