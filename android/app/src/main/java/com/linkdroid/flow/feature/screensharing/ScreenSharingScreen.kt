package com.linkdroid.flow.feature.screensharing

import android.content.res.Configuration
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.unit.dp
import com.linkdroid.flow.LinkDroidUiState
import com.linkdroid.flow.core.designsystem.KeyValueRow
import com.linkdroid.flow.core.designsystem.LinkDroidCard
import com.linkdroid.flow.core.designsystem.LocalLinkDroidColors
import com.linkdroid.flow.core.designsystem.StatusPill

@Composable
fun ScreenSharingScreen(
    uiState: LinkDroidUiState,
    onStartSession: () -> Unit,
    onStopSession: () -> Unit,
) {
    val ext = LocalLinkDroidColors.current
    val info = uiState.deviceInfo
    val orientation = LocalConfiguration.current.orientation
    val orientationLabel = if (orientation == Configuration.ORIENTATION_LANDSCAPE) {
        "Landscape"
    } else {
        "Portrait"
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        Text("Screen Sharing", style = MaterialTheme.typography.headlineSmall)
        Text(
            text = "Architecture A: USB mirroring is driven by LinkDroid Desktop via ADB & scrcpy.",
            style = MaterialTheme.typography.bodySmall,
            color = ext.textSecondary,
        )

        LinkDroidCard {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
            ) {
                Text("Companion Session", style = MaterialTheme.typography.titleMedium)
                StatusPill(
                    label = if (uiState.sessionActive) "Active" else "Idle",
                    color = if (uiState.sessionActive) ext.success else ext.textSecondary,
                )
            }
            Text(
                text = "Start the companion service to keep a visible session indicator on your phone and expose hardware capabilities over USB to LinkDroid Desktop.",
                style = MaterialTheme.typography.bodySmall,
                color = ext.textSecondary,
            )
            if (uiState.sessionActive) {
                Button(onClick = onStopSession, modifier = Modifier.fillMaxWidth()) {
                    Text("Stop Companion Session")
                }
            } else {
                Button(onClick = onStartSession, modifier = Modifier.fillMaxWidth()) {
                    Text("Start Companion Session")
                }
            }
        }

        LinkDroidCard {
            Text("Display & Capture Capabilities", style = MaterialTheme.typography.titleMedium)
            KeyValueRow("Current Orientation", orientationLabel)
            KeyValueRow(
                "Native Resolution",
                if (info != null) "${info.displayWidthPx} x ${info.displayHeightPx}" else "Unknown",
            )
            KeyValueRow("Refresh Rate", "${info?.refreshRateHz ?: 60} Hz")
            KeyValueRow("H.264 Hardware Encoder", if (info?.supportsH264 == true) "Supported" else "Unavailable")
            KeyValueRow("HEVC (H.265) Encoder", if (info?.supportsHevc == true) "Supported" else "Unavailable")
            KeyValueRow(
                "Audio Forwarding",
                if ((info?.sdkInt ?: 0) >= 30) "Android 11+ supported (via scrcpy)" else "Requires Android 11+",
            )
        }
    }
}
