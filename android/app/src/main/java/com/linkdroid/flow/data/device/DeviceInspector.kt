package com.linkdroid.flow.data.device

import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.hardware.display.DisplayManager
import android.media.MediaCodecList
import android.os.BatteryManager
import android.os.Build
import android.provider.Settings
import android.util.DisplayMetrics
import android.view.Display
import android.view.WindowManager
import com.linkdroid.flow.BuildConfig
import com.linkdroid.flow.domain.model.DeviceHardwareInfo
import kotlin.math.roundToInt

class DeviceInspector(private val context: Context) {

    fun inspect(): DeviceHardwareInfo {
        val (widthPx, heightPx, refreshHz) = readDisplayMetrics()
        val (supportsH264, supportsHevc) = readEncoderSupport()
        val adbEnabled = runCatching {
            Settings.Global.getInt(context.contentResolver, Settings.Global.ADB_ENABLED, 0) == 1
        }.getOrDefault(false)

        val batteryIntent = context.registerReceiver(
            null,
            IntentFilter(Intent.ACTION_BATTERY_CHANGED),
        )
        val plugged = batteryIntent?.getIntExtra(BatteryManager.EXTRA_PLUGGED, 0) ?: 0
        val usbPlugged = (plugged and BatteryManager.BATTERY_PLUGGED_USB) != 0

        return DeviceHardwareInfo(
            manufacturer = Build.MANUFACTURER.replaceFirstChar { it.uppercase() },
            model = Build.MODEL,
            androidVersion = Build.VERSION.RELEASE ?: "Unknown",
            sdkInt = Build.VERSION.SDK_INT,
            displayWidthPx = widthPx,
            displayHeightPx = heightPx,
            refreshRateHz = refreshHz,
            supportsH264 = supportsH264,
            supportsHevc = supportsHevc,
            adbEnabled = adbEnabled,
            usbChargingOrConnected = usbPlugged,
            appVersion = BuildConfig.VERSION_NAME,
        )
    }

    private fun readDisplayMetrics(): Triple<Int, Int, Int> {
        val dm = context.getSystemService(Context.DISPLAY_SERVICE) as? DisplayManager
        val display = dm?.getDisplay(Display.DEFAULT_DISPLAY)
        val refreshHz = display?.refreshRate?.roundToInt() ?: 60

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            val wm = context.getSystemService(Context.WINDOW_SERVICE) as? WindowManager
            val bounds = wm?.maximumWindowMetrics?.bounds
            if (bounds != null) {
                return Triple(bounds.width(), bounds.height(), refreshHz)
            }
        }

        val metrics = DisplayMetrics()
        @Suppress("DEPRECATION")
        display?.getRealMetrics(metrics)
        return Triple(metrics.widthPixels, metrics.heightPixels, refreshHz)
    }

    private fun readEncoderSupport(): Pair<Boolean, Boolean> {
        return runCatching {
            val codecs = MediaCodecList(MediaCodecList.REGULAR_CODECS).codecInfos
            var h264 = false
            var hevc = false
            for (info in codecs) {
                if (!info.isEncoder) continue
                for (type in info.supportedTypes) {
                    if (type.equals("video/avc", ignoreCase = true)) h264 = true
                    if (type.equals("video/hevc", ignoreCase = true)) hevc = true
                }
            }
            h264 to hevc
        }.getOrDefault(true to false)
    }
}
