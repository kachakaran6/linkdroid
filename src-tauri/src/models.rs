use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "SCREAMING_SNAKE_CASE")]
pub enum ErrorCode {
    AdbNotFound,
    NoDevice,
    DeviceUnauthorized,
    DeviceOffline,
    UsbDriverMissing,
    ScrcpyNotFound,
    ServerStartFailed,
    StreamStartFailed,
    DecoderUnavailable,
    DeviceDisconnected,
    UnsupportedFeature,
    RecordingWriteFailed,
    InvalidInput,
    InternalError,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AppError {
    pub code: ErrorCode,
    pub message: String,
    pub details: Option<String>,
    pub recoverable: bool,
}

impl AppError {
    pub fn new(
        code: ErrorCode,
        message: impl Into<String>,
        details: Option<String>,
        recoverable: bool,
    ) -> Self {
        Self {
            code,
            message: message.into(),
            details,
            recoverable,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "lowercase")]
pub enum DeviceStatus {
    Disconnected,
    Connecting,
    Unauthorized,
    Offline,
    Connected,
    Streaming,
    Error,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AndroidDevice {
    pub id: String,
    pub model: Option<String>,
    pub manufacturer: Option<String>,
    pub android_version: Option<String>,
    pub sdk_int: Option<u32>,
    pub transport_id: Option<String>,
    pub product: Option<String>,
    pub status: DeviceStatus,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AdbStatus {
    pub available: bool,
    pub path: Option<String>,
    pub version: Option<String>,
    pub scrcpy_available: bool,
    pub scrcpy_path: Option<String>,
    pub scrcpy_version: Option<String>,
    pub error: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct StreamConfig {
    pub max_size: u32,
    pub max_fps: u32,
    pub video_bitrate_mbps: u32,
    pub codec: String,
    pub orientation: String,
    pub show_touches: bool,
    pub stay_awake: bool,
    pub turn_screen_off: bool,
    pub audio_enabled: bool,
}

impl Default for StreamConfig {
    fn default() -> Self {
        Self {
            max_size: 1920,
            max_fps: 60,
            video_bitrate_mbps: 8,
            codec: "h264".to_string(),
            orientation: "auto".to_string(),
            show_touches: false,
            stay_awake: true,
            turn_screen_off: false,
            audio_enabled: false,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "lowercase")]
pub enum SessionStatus {
    Starting,
    Active,
    Paused,
    Stopping,
    Stopped,
    Error,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SessionState {
    pub session_id: String,
    pub device_id: String,
    pub status: SessionStatus,
    pub started_at: i64,
    pub stream_config: StreamConfig,
    pub engine_mode: String,
    pub message: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct WindowLayout {
    pub x: Option<i32>,
    pub y: Option<i32>,
    pub width: u32,
    pub height: u32,
    pub always_on_top: bool,
    pub borderless: bool,
    pub compact: bool,
}

impl Default for WindowLayout {
    fn default() -> Self {
        Self {
            x: None,
            y: None,
            width: 420,
            height: 820,
            always_on_top: false,
            borderless: false,
            compact: false,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct UserPreferences {
    pub theme: String,
    pub always_on_top: bool,
    pub start_in_meeting_mode: bool,
    pub capture_directory: String,
    pub default_stream_config: StreamConfig,
    pub phone_window_layout: WindowLayout,
    pub onboarding_completed: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct DeviceCapabilities {
    pub device_id: String,
    pub adb_control: bool,
    pub scrcpy_mirroring: bool,
    pub audio_forwarding_supported: bool,
    pub audio_support_reason: String,
    pub android_sdk: Option<u32>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CaptureItem {
    pub id: String,
    pub kind: String,
    pub file_name: String,
    pub file_path: String,
    pub size_bytes: u64,
    pub duration_secs: Option<u64>,
    pub created_at: i64,
    pub device_model: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct DiagnosticReport {
    pub timestamp: i64,
    pub os_info: String,
    pub adb_status: AdbStatus,
    pub connected_device_count: usize,
    pub unauthorized_device_count: usize,
    pub offline_device_count: usize,
    pub capture_directory: String,
    pub capture_directory_writable: bool,
    pub notes: Vec<String>,
}
