package com.linkdroid.flow.domain.model

import kotlinx.serialization.Serializable

enum class ThemePreference {
    SYSTEM,
    LIGHT,
    DARK,
}

@Serializable
data class AppPreferences(
    val onboardingCompleted: Boolean = false,
    val theme: ThemePreference = ThemePreference.SYSTEM,
    val sessionNotificationsEnabled: Boolean = true,
    val autoStartCompanionOnUsb: Boolean = false,
    val keepScreenAwakeDuringSession: Boolean = false,
)

@Serializable
data class DeviceHardwareInfo(
    val manufacturer: String,
    val model: String,
    val androidVersion: String,
    val sdkInt: Int,
    val displayWidthPx: Int,
    val displayHeightPx: Int,
    val refreshRateHz: Int,
    val supportsH264: Boolean,
    val supportsHevc: Boolean,
    val adbEnabled: Boolean,
    val usbChargingOrConnected: Boolean,
    val appVersion: String,
)

@Serializable
data class SessionRecord(
    val id: String,
    val startedAtMillis: Long,
    val endedAtMillis: Long? = null,
    val transport: String = "USB (ADB / scrcpy)",
    val desktopName: String = "Windows PC",
    val status: String = "Active",
)

data class PermissionStatusItem(
    val id: String,
    val title: String,
    val rationale: String,
    val granted: Boolean,
    val requiredForApi: String,
)
