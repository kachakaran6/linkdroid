package com.linkdroid.flow.feature.screensharing

import android.app.Activity
import android.content.Context
import android.content.res.Configuration
import android.media.projection.MediaProjectionManager
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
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
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import com.linkdroid.flow.LinkDroidUiState
import com.linkdroid.flow.core.designsystem.KeyValueRow
import com.linkdroid.flow.core.designsystem.LinkDroidCard
import com.linkdroid.flow.core.designsystem.LocalLinkDroidColors
import com.linkdroid.flow.core.designsystem.StatusPill

@Composable
fun ScreenSharingScreen(
    uiState: LinkDroidUiState,
    onStartScreenProjection: (Int, android.content.Intent) -> Unit,
    onStopSession: () -> Unit,
) {
    val context = LocalContext.current
    val ext = LocalLinkDroidColors.current
    val info = uiState.deviceInfo
    val orientation = LocalConfiguration.current.orientation
    val orientationLabel = if (orientation == Configuration.ORIENTATION_LANDSCAPE) {
        "Landscape"
    } else {
        "Portrait"
    }

    val projectionLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.StartActivityForResult(),
    ) { result ->
        val data = result.data
        if (result.resultCode == Activity.RESULT_OK && data != null) {
            onStartScreenProjection(result.resultCode, data)
        }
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
            text = "First-party LinkDroid USB streaming via Android MediaProjection. Zero third-party mirroring apps required.",
            style = MaterialTheme.typography.bodySmall,
            color = ext.textSecondary,
        )

        LinkDroidCard {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
            ) {
                Text("Live USB Stream", style = MaterialTheme.typography.titleMedium)
                StatusPill(
                    label = if (uiState.screenStreamingActive) "Streaming" else if (uiState.sessionActive) "Ready" else "Idle",
                    color = if (uiState.screenStreamingActive) ext.success else ext.textSecondary,
                )
            }
            Text(
                text = "Tap Start Screen Sharing to grant Android screen-capture consent and stream frames directly over USB to LinkDroid Desktop.",
                style = MaterialTheme.typography.bodySmall,
                color = ext.textSecondary,
            )
            if (uiState.screenStreamingActive) {
                OutlinedButton(onClick = onStopSession, modifier = Modifier.fillMaxWidth()) {
                    Text("Stop Screen Sharing")
                }
            } else {
                Button(
                    onClick = {
                        val mpm = context.getSystemService(Context.MEDIA_PROJECTION_SERVICE) as MediaProjectionManager
                        projectionLauncher.launch(mpm.createScreenCaptureIntent())
                    },
                    modifier = Modifier.fillMaxWidth(),
                ) {
                    Text("Start Screen Sharing")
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
            KeyValueRow("USB Socket", "localabstract:linkdroid_stream")
        }
    }
}
