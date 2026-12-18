package com.linkdroid.flow.feature.connection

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
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import com.linkdroid.flow.LinkDroidUiState
import com.linkdroid.flow.core.designsystem.KeyValueRow
import com.linkdroid.flow.core.designsystem.LinkDroidCard
import com.linkdroid.flow.core.designsystem.LocalLinkDroidColors
import com.linkdroid.flow.core.designsystem.StatusPill
import com.linkdroid.flow.core.permissions.PermissionHelper

@Composable
fun ConnectWindowsScreen(
    uiState: LinkDroidUiState,
    onRefresh: () -> Unit,
) {
    val context = LocalContext.current
    val ext = LocalLinkDroidColors.current
    val info = uiState.deviceInfo

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        Text("Connect to Windows", style = MaterialTheme.typography.headlineSmall)
        Text(
            text = "Prepare your phone for USB screen sharing with LinkDroid Desktop.",
            style = MaterialTheme.typography.bodySmall,
            color = ext.textSecondary,
        )

        LinkDroidCard {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
            ) {
                Text("Diagnostics", style = MaterialTheme.typography.titleMedium)
                StatusPill(
                    label = if (info?.adbEnabled == true) "ADB Ready" else "ADB Off",
                    color = if (info?.adbEnabled == true) ext.success else ext.warning,
                )
            }
            KeyValueRow(
                "USB Power / Data",
                if (info?.usbChargingOrConnected == true) "USB plugged in" else "Unplugged",
            )
            KeyValueRow(
                "USB Debugging",
                if (info?.adbEnabled == true) "Enabled in Developer Options" else "Disabled",
            )
            KeyValueRow(
                "RSA Authorization",
                "Managed by Android OS prompt",
            )

            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(top = 6.dp),
                horizontalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                Button(
                    onClick = { PermissionHelper.openDeveloperOptions(context) },
                    modifier = Modifier.weight(1f),
                ) {
                    Text("Developer Options")
                }
                OutlinedButton(
                    onClick = onRefresh,
                    modifier = Modifier.weight(1f),
                ) {
                    Text("Re-check")
                }
            }
        }

        LinkDroidCard {
            Text("USB Setup Steps", style = MaterialTheme.typography.titleMedium)
            Text(
                "1. Connect your phone to Windows using a USB data cable.\n" +
                    "2. Enable Developer Options -> USB debugging.\n" +
                    "3. Unlock your phone and tap Allow on the 'Allow USB debugging?' dialog.\n" +
                    "4. Open LinkDroid on Windows and click Scan USB Devices.",
                style = MaterialTheme.typography.bodySmall,
                color = ext.textSecondary,
            )
        }

        LinkDroidCard {
            Text("Note on ADB Authorization", style = MaterialTheme.typography.titleMedium)
            Text(
                text = "For security, Android does not allow ordinary apps to read or bypass per-PC RSA debugging authorization. Confirm the authorization prompt directly on your screen when Windows connects.",
                style = MaterialTheme.typography.bodySmall,
                color = ext.textSecondary,
            )
        }
    }
}
