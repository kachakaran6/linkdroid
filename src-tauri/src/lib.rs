mod adb;
mod commands;
mod input;
mod mirroring;
mod models;
mod process;
mod recording;
mod settings;
mod validation;

use std::sync::Mutex;

use tauri::{Manager, RunEvent};

use commands::AppState;
use process::ProcessRegistry;
use settings::load_preferences;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let app = tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_opener::init())
        .setup(|app| {
            let app_data_dir = app
                .path()
                .app_data_dir()
                .unwrap_or_else(|_| std::path::PathBuf::from("."));
            let config_path = app_data_dir.join("preferences.json");
            let preferences = load_preferences(&config_path);

            app.manage(AppState {
                registry: ProcessRegistry::default(),
                config_path,
                preferences: Mutex::new(preferences),
                stream_stop_flag: Mutex::new(None),
            });
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::get_adb_status,
            commands::list_devices,
            commands::restart_adb,
            commands::get_capabilities,
            commands::start_mirroring,
            commands::stop_mirroring,
            commands::get_preview_frame_base64,
            commands::send_device_tap,
            commands::send_device_swipe,
            commands::send_device_keyevent,
            commands::send_device_text,
            commands::capture_screenshot,
            commands::start_device_recording,
            commands::stop_device_recording,
            commands::list_capture_history,
            commands::remove_capture_item,
            commands::get_preferences,
            commands::update_preferences,
            commands::reset_preferences,
            commands::run_diagnostics,
            commands::open_floating_phone_window,
            commands::close_floating_phone_window,
            commands::set_window_always_on_top,
            commands::set_window_borderless,
            commands::set_window_compact,
        ])
        .build(tauri::generate_context!())
        .expect("error while building LinkDroid Tauri application");

    app.run(|app_handle, event| {
        if let RunEvent::Exit = event {
            if let Some(state) = app_handle.try_state::<AppState>() {
                state.registry.kill_all();
            }
        }
    });
}
