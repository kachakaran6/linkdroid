package com.linkdroid.flow.core.permissions

import android.Manifest
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.provider.Settings
import androidx.core.content.ContextCompat
import com.linkdroid.flow.domain.model.PermissionStatusItem

object PermissionHelper {
    fun hasNotificationPermission(context: Context): Boolean {
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            ContextCompat.checkSelfPermission(
                context,
                Manifest.permission.POST_NOTIFICATIONS,
            ) == PackageManager.PERMISSION_GRANTED
        } else {
            true
        }
    }

    fun buildPermissionList(
        context: Context,
        sessionActive: Boolean,
    ): List<PermissionStatusItem> {
        val notifGranted = hasNotificationPermission(context)
        return listOf(
            PermissionStatusItem(
                id = "notifications",
                title = "Session Notifications",
                rationale = "Required on Android 13+ to show the visible LinkDroid companion session notification.",
                granted = notifGranted,
                requiredForApi = "Android 13+ (API 33+)",
            ),
            PermissionStatusItem(
                id = "foreground_service",
                title = "Connected-Device Foreground Service",
                rationale = "Declared in the manifest so the USB companion bridge stays alive reliably while connected.",
                granted = true,
                requiredForApi = "Android 14+ (API 34+)",
            ),
            PermissionStatusItem(
                id = "adb_usb_debugging",
                title = "USB Debugging (System Setting)",
                rationale = "Managed by Android Developer Options and authorized per-PC via RSA prompt for ADB/scrcpy mirroring.",
                granted = Settings.Global.getInt(
                    context.contentResolver,
                    Settings.Global.ADB_ENABLED,
                    0,
                ) == 1,
                requiredForApi = "All Android versions",
            ),
            PermissionStatusItem(
                id = "session_indicator",
                title = "Active Companion Status",
                rationale = "Indicates whether LinkDroid's local USB-forwarded companion service is currently running.",
                granted = sessionActive,
                requiredForApi = "Session runtime",
            ),
        )
    }

    fun openDeveloperOptions(context: Context) {
        val intent = Intent(Settings.ACTION_APPLICATION_DEVELOPMENT_SETTINGS).apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        runCatching { context.startActivity(intent) }.onFailure {
            val fallback = Intent(Settings.ACTION_SETTINGS).apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            context.startActivity(fallback)
        }
    }

    fun openAppSettings(context: Context) {
        val intent = Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS).apply {
            data = Uri.fromParts("package", context.packageName, null)
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        context.startActivity(intent)
    }
}
