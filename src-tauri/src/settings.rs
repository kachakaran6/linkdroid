use std::fs;
use std::path::{Path, PathBuf};

use crate::models::{AppError, ErrorCode, StreamConfig, UserPreferences, WindowLayout};

pub fn default_capture_directory() -> String {
    if let Ok(profile) = std::env::var("USERPROFILE") {
        return PathBuf::from(profile)
            .join("Pictures")
            .join("LinkDroid")
            .display()
            .to_string();
    }
    "captures".to_string()
}

pub fn default_preferences() -> UserPreferences {
    UserPreferences {
        theme: "system".to_string(),
        always_on_top: false,
        start_in_meeting_mode: false,
        capture_directory: default_capture_directory(),
        default_stream_config: StreamConfig::default(),
        phone_window_layout: WindowLayout::default(),
        onboarding_completed: false,
    }
}

pub fn load_preferences(config_path: &Path) -> UserPreferences {
    if let Ok(raw) = fs::read_to_string(config_path) {
        if let Ok(parsed) = serde_json::from_str::<UserPreferences>(&raw) {
            return parsed;
        }
    }
    default_preferences()
}

pub fn save_preferences(config_path: &Path, prefs: &UserPreferences) -> Result<(), AppError> {
    if let Some(parent) = config_path.parent() {
        fs::create_dir_all(parent).map_err(|e| {
            AppError::new(
                ErrorCode::InternalError,
                "Failed to create settings directory.",
                Some(e.to_string()),
                true,
            )
        })?;
    }
    let json = serde_json::to_string_pretty(prefs).map_err(|e| {
        AppError::new(
            ErrorCode::InternalError,
            "Failed to serialize preferences.",
            Some(e.to_string()),
            true,
        )
    })?;
    fs::write(config_path, json).map_err(|e| {
        AppError::new(
            ErrorCode::InternalError,
            "Failed to save preferences.",
            Some(e.to_string()),
            true,
        )
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn round_trips_preferences_json() {
        let mut prefs = default_preferences();
        prefs.theme = "dark".to_string();
        prefs.always_on_top = true;
        let json = serde_json::to_string(&prefs).unwrap();
        let decoded: UserPreferences = serde_json::from_str(&json).unwrap();
        assert_eq!(decoded.theme, "dark");
        assert!(decoded.always_on_top);
    }
}
