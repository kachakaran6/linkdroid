use crate::models::{AppError, ErrorCode, StreamConfig};

/// Validates an ADB device serial so it cannot contain shell metacharacters or path traversal.
pub fn validate_device_serial(serial: &str) -> Result<String, AppError> {
    let trimmed = serial.trim();
    if trimmed.is_empty() || trimmed.len() > 128 {
        return Err(AppError::new(
            ErrorCode::InvalidInput,
            "Invalid device serial.",
            Some("Device serial must be between 1 and 128 characters.".to_string()),
            true,
        ));
    }
    let valid = trimmed
        .chars()
        .all(|c| c.is_ascii_alphanumeric() || matches!(c, '.' | ':' | '-' | '_'));
    if !valid {
        return Err(AppError::new(
            ErrorCode::InvalidInput,
            "Device serial contains unsupported characters.",
            None,
            true,
        ));
    }
    Ok(trimmed.to_string())
}

/// Validates and clamps stream configuration parameters to safe bounds.
pub fn validate_stream_config(config: &StreamConfig) -> Result<StreamConfig, AppError> {
    let max_size = config.max_size.clamp(480, 4096);
    let max_fps = config.max_fps.clamp(15, 120);
    let video_bitrate_mbps = config.video_bitrate_mbps.clamp(1, 50);

    let codec = match config.codec.as_str() {
        "h264" | "h265" | "av1" => config.codec.clone(),
        _ => {
            return Err(AppError::new(
                ErrorCode::InvalidInput,
                "Unsupported video codec.",
                Some("Supported codecs: h264, h265, av1.".to_string()),
                true,
            ));
        }
    };

    let orientation = match config.orientation.as_str() {
        "auto" | "portrait" | "landscape" => config.orientation.clone(),
        _ => {
            return Err(AppError::new(
                ErrorCode::InvalidInput,
                "Invalid orientation mode.",
                None,
                true,
            ));
        }
    };

    Ok(StreamConfig {
        max_size,
        max_fps,
        video_bitrate_mbps,
        codec,
        orientation,
        show_touches: config.show_touches,
        stay_awake: config.stay_awake,
        turn_screen_off: config.turn_screen_off,
        audio_enabled: config.audio_enabled,
    })
}

/// Validates touch/click coordinates in Android screen pixel space.
pub fn validate_coordinates(x: i32, y: i32) -> Result<(i32, i32), AppError> {
    if !(0..=16384).contains(&x) || !(0..=16384).contains(&y) {
        return Err(AppError::new(
            ErrorCode::InvalidInput,
            "Input coordinates out of valid range.",
            None,
            true,
        ));
    }
    Ok((x, y))
}

/// Validates Android keyevent codes.
pub fn validate_keycode(keycode: u32) -> Result<u32, AppError> {
    if keycode > 1000 {
        return Err(AppError::new(
            ErrorCode::InvalidInput,
            "Invalid Android keycode.",
            None,
            true,
        ));
    }
    Ok(keycode)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn accepts_valid_usb_and_tcp_serials() {
        assert_eq!(
            validate_device_serial("RF8M90ABCDE").unwrap(),
            "RF8M90ABCDE"
        );
        assert_eq!(
            validate_device_serial("192.168.1.42:5555").unwrap(),
            "192.168.1.42:5555"
        );
        assert_eq!(
            validate_device_serial("emulator-5554").unwrap(),
            "emulator-5554"
        );
    }

    #[test]
    fn rejects_unsafe_serials() {
        assert!(validate_device_serial("").is_err());
        assert!(validate_device_serial("abc; rm -rf /").is_err());
        assert!(validate_device_serial("abc&calc.exe").is_err());
    }

    #[test]
    fn clamps_stream_config_bounds() {
        let cfg = StreamConfig {
            max_size: 99999,
            max_fps: 5,
            video_bitrate_mbps: 100,
            ..StreamConfig::default()
        };
        let validated = validate_stream_config(&cfg).unwrap();
        assert_eq!(validated.max_size, 4096);
        assert_eq!(validated.max_fps, 15);
        assert_eq!(validated.video_bitrate_mbps, 50);
    }
}
