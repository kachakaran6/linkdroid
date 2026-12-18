package com.linkdroid.flow.feature.permissions

import android.Manifest
import android.os.Build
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
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import com.linkdroid.flow.LinkDroidUiState
import com.linkdroid.flow.core.designsystem.LinkDroidCard
import com.linkdroid.flow.core.designsystem.LocalLinkDroidColors
import com.linkdroid.flow.core.designsystem.StatusPill
import com.linkdroid.flow.core.permissions.PermissionHelper

@Composable
fun PermissionsScreen(
    uiState: LinkDroidUiState,
    onRefresh: () -> Unit,
) {
    val context = LocalContext.current
    val ext = LocalLinkDroidColors.current

    val notifLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.RequestPermission(),
    ) {
        onRefresh()
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Text("Permissions Manager", style = MaterialTheme.typography.headlineSmall)
        Text(
            text = "LinkDroid Mobile requests only minimal permissions required for transparent USB companion sessions.",
            style = MaterialTheme.typography.bodySmall,
            color = ext.textSecondary,
        )

        uiState.permissions.forEach { perm ->
            LinkDroidCard {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Text(perm.title, style = MaterialTheme.typography.titleMedium)
                    StatusPill(
                        label = if (perm.granted) "Granted" else "Needs Action",
                        color = if (perm.granted) ext.success else ext.warning,
                    )
                }
                Text(
                    text = perm.rationale,
                    style = MaterialTheme.typography.bodySmall,
                    color = ext.textSecondary,
                )
                Text(
                    text = "Applies to: ${perm.requiredForApi}",
                    style = MaterialTheme.typography.labelMedium,
                    color = ext.textSecondary,
                )

                if (perm.id == "notifications" && !perm.granted && Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                    Button(
                        onClick = { notifLauncher.launch(Manifest.permission.POST_NOTIFICATIONS) },
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Text("Allow Session Notifications")
                    }
                } else if (perm.id == "adb_usb_debugging" && !perm.granted) {
                    OutlinedButton(
                        onClick = { PermissionHelper.openDeveloperOptions(context) },
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Text("Open Developer Options")
                    }
                }
            }
        }

        OutlinedButton(
            onClick = { PermissionHelper.openAppSettings(context) },
            modifier = Modifier.fillMaxWidth(),
        ) {
            Text("Open Android App Settings")
        }
    }
}
