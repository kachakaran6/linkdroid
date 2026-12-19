package com.linkdroid.flow.feature.home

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
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.linkdroid.flow.LinkDroidUiState
import com.linkdroid.flow.R
import com.linkdroid.flow.core.designsystem.KeyValueRow
import com.linkdroid.flow.core.designsystem.LinkDroidCard
import com.linkdroid.flow.core.designsystem.LocalLinkDroidColors
import com.linkdroid.flow.core.designsystem.StatusPill
import com.linkdroid.flow.core.navigation.LinkDroidRoutes
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

@Composable
fun HomeDashboardScreen(
    uiState: LinkDroidUiState,
    onStartSession: () -> Unit,
    onStopSession: () -> Unit,
    onRefresh: () -> Unit,
    onNavigate: (String) -> Unit,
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
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Column {
                Text("LinkDroid Mobile", style = MaterialTheme.typography.headlineSmall)
                Text(
                    stringResource(R.string.app_tagline),
                    style = MaterialTheme.typography.bodySmall,
                    color = ext.textSecondary,
                )
            }
            StatusPill(
                label = if (uiState.sessionActive) stringResource(R.string.status_sharing) else stringResource(R.string.status_standby),
                color = if (uiState.sessionActive) ext.success else ext.textSecondary,
            )
        }

        // Connection Status Card
        LinkDroidCard {
            Text(stringResource(R.string.section_connection), style = MaterialTheme.typography.titleMedium)
            KeyValueRow(
                label = stringResource(R.string.row_cable),
                value = if (info?.usbChargingOrConnected == true) stringResource(R.string.status_connected) else stringResource(R.string.status_not_detected),
            )
            KeyValueRow(
                label = stringResource(R.string.row_debug),
                value = if (info?.adbEnabled == true) stringResource(R.string.status_on) else stringResource(R.string.status_off),
            )
            KeyValueRow(
                label = stringResource(R.string.label_connection_type),
                value = stringResource(R.string.value_usb_direct),
            )

            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(top = 6.dp),
                horizontalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                if (uiState.sessionActive) {
                    Button(
                        onClick = onStopSession,
                        modifier = Modifier.weight(1f),
                    ) {
                        Text(stringResource(R.string.btn_stop))
                    }
                } else {
                    Button(
                        onClick = onStartSession,
                        modifier = Modifier.weight(1f),
                    ) {
                        Text(stringResource(R.string.btn_start))
                    }
                }
                OutlinedButton(
                    onClick = onRefresh,
                    modifier = Modifier.weight(1f),
                ) {
                    Text(stringResource(R.string.btn_refresh))
                }
            }
        }

        // Device Summary Card
        if (info != null) {
            LinkDroidCard {
                Text("This Device", style = MaterialTheme.typography.titleMedium)
                KeyValueRow("Device", "${info.manufacturer} ${info.model}")
                KeyValueRow("Android Version", "${info.androidVersion} (API ${info.sdkInt})")
                KeyValueRow("Display", "${info.displayWidthPx} x ${info.displayHeightPx} @ ${info.refreshRateHz} Hz")
            }
        }

        // Quick Actions
        LinkDroidCard {
            Text("Quick Actions", style = MaterialTheme.typography.titleMedium)
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                OutlinedButton(
                    onClick = { onNavigate(LinkDroidRoutes.CONNECTION) },
                    modifier = Modifier.weight(1f),
                ) {
                    Text("Connect Guide")
                }
                OutlinedButton(
                    onClick = { onNavigate(LinkDroidRoutes.PERMISSIONS) },
                    modifier = Modifier.weight(1f),
                ) {
                    Text("Permissions")
                }
            }
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                OutlinedButton(
                    onClick = { onNavigate(LinkDroidRoutes.SCREEN_SHARING) },
                    modifier = Modifier.weight(1f),
                ) {
                    Text("Screen Sharing")
                }
                OutlinedButton(
                    onClick = { onNavigate(LinkDroidRoutes.PRIVACY) },
                    modifier = Modifier.weight(1f),
                ) {
                    Text("Privacy")
                }
            }
        }

        // Recent Sessions
        LinkDroidCard {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Text("Recent Sessions", style = MaterialTheme.typography.titleMedium)
                OutlinedButton(onClick = { onNavigate(LinkDroidRoutes.SESSIONS) }) {
                    Text("View All")
                }
            }
            if (uiState.sessionHistory.isEmpty()) {
                Text(
                    text = "No companion sessions recorded yet.",
                    style = MaterialTheme.typography.bodySmall,
                    color = ext.textSecondary,
                )
            } else {
                val fmt = SimpleDateFormat("MMM d, HH:mm", Locale.getDefault())
                uiState.sessionHistory.take(3).forEach { item ->
                    KeyValueRow(
                        label = item.desktopName,
                        value = fmt.format(Date(item.startedAtMillis)),
                    )
                }
            }
        }
    }
}
