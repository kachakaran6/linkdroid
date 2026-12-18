package com.linkdroid.flow.feature.privacy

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
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import com.linkdroid.flow.LinkDroidUiState
import com.linkdroid.flow.core.designsystem.KeyValueRow
import com.linkdroid.flow.core.designsystem.LinkDroidCard
import com.linkdroid.flow.core.designsystem.LocalLinkDroidColors
import com.linkdroid.flow.core.permissions.PermissionHelper

@Composable
fun PrivacyScreen(
    uiState: LinkDroidUiState,
    onClearHistory: () -> Unit,
) {
    val context = LocalContext.current
    val ext = LocalLinkDroidColors.current

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        Text("Privacy & Security", style = MaterialTheme.typography.headlineSmall)

        LinkDroidCard {
            Text("What Is Shared With Desktop", style = MaterialTheme.typography.titleMedium)
            Text(
                text = "When connected over USB, LinkDroid Mobile shares only hardware/display metadata (model, Android version, resolution, codec support) over the local USB-forwarded socket. Screen video is mirrored directly via ADB/scrcpy only while your USB cable is connected and authorized.",
                style = MaterialTheme.typography.bodySmall,
                color = ext.textSecondary,
            )
            KeyValueRow("Network / Internet Access", "None (Offline USB only)")
            KeyValueRow("Active Companion Indicator", if (uiState.sessionActive) "Visible" else "Inactive")
        }

        LinkDroidCard {
            Text("Protected Screens & Recording", style = MaterialTheme.typography.titleMedium)
            Text(
                text = "Android apps marked FLAG_SECURE (banking, password managers, DRM video) automatically block capture and render blank. LinkDroid never bypasses secure-screen protections. Recordings on Windows require explicit confirmation and a visible recording bar.",
                style = MaterialTheme.typography.bodySmall,
                color = ext.textSecondary,
            )
        }

        LinkDroidCard {
            Text("Local Data & Revocation", style = MaterialTheme.typography.titleMedium)
            OutlinedButton(
                onClick = onClearHistory,
                modifier = Modifier.fillMaxWidth(),
            ) {
                Text("Clear Local Session History")
            }
            OutlinedButton(
                onClick = { PermissionHelper.openDeveloperOptions(context) },
                modifier = Modifier.fillMaxWidth(),
            ) {
                Text("Revoke USB Debugging Authorizations")
            }
            OutlinedButton(
                onClick = { PermissionHelper.openAppSettings(context) },
                modifier = Modifier.fillMaxWidth(),
            ) {
                Text("Manage App Permissions")
            }
        }
    }
}
