package com.linkdroid.flow.feature.deviceinfo

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.linkdroid.flow.LinkDroidUiState
import com.linkdroid.flow.core.designsystem.KeyValueRow
import com.linkdroid.flow.core.designsystem.LinkDroidCard
import com.linkdroid.flow.core.designsystem.LocalLinkDroidColors

@Composable
fun DeviceInfoScreen(
    uiState: LinkDroidUiState,
    onRefresh: () -> Unit,
) {
    val ext = LocalLinkDroidColors.current
    val info = uiState.deviceInfo

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        Text("Device Information", style = MaterialTheme.typography.headlineSmall)
        Text(
            text = "Hardware and display capabilities reported to LinkDroid Desktop.",
            style = MaterialTheme.typography.bodySmall,
            color = ext.textSecondary,
        )

        if (info != null) {
            LinkDroidCard {
                Text("Hardware & OS", style = MaterialTheme.typography.titleMedium)
                KeyValueRow("Manufacturer", info.manufacturer)
                KeyValueRow("Model", info.model)
                KeyValueRow("Android Version", info.androidVersion)
                KeyValueRow("SDK Level", "API ${info.sdkInt}")
            }

            LinkDroidCard {
                Text("Display & Codecs", style = MaterialTheme.typography.titleMedium)
                KeyValueRow("Resolution", "${info.displayWidthPx} x ${info.displayHeightPx} px")
                KeyValueRow("Refresh Rate", "${info.refreshRateHz} Hz")
                KeyValueRow("H.264 (AVC) Encoder", if (info.supportsH264) "Available" else "Unavailable")
                KeyValueRow("H.265 (HEVC) Encoder", if (info.supportsHevc) "Available" else "Unavailable")
            }

            LinkDroidCard {
                Text("Application", style = MaterialTheme.typography.titleMedium)
                KeyValueRow("Package ID", "com.linkdroid.flow")
                KeyValueRow("App Version", info.appVersion)
                KeyValueRow("USB Debugging", if (info.adbEnabled) "Enabled" else "Disabled")
            }
        }

        OutlinedButton(
            onClick = onRefresh,
            modifier = Modifier.fillMaxWidth(),
        ) {
            Text("Refresh Device Info")
        }
    }
}
