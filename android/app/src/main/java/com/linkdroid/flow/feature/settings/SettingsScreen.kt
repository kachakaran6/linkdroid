package com.linkdroid.flow.feature.settings

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.FilterChip
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.linkdroid.flow.BuildConfig
import com.linkdroid.flow.LinkDroidUiState
import com.linkdroid.flow.core.designsystem.KeyValueRow
import com.linkdroid.flow.core.designsystem.LinkDroidCard
import com.linkdroid.flow.core.designsystem.LocalLinkDroidColors
import com.linkdroid.flow.core.navigation.LinkDroidRoutes
import com.linkdroid.flow.domain.model.ThemePreference

@Composable
fun SettingsScreen(
    uiState: LinkDroidUiState,
    onSetTheme: (ThemePreference) -> Unit,
    onToggleNotifications: (Boolean) -> Unit,
    onToggleKeepAwake: (Boolean) -> Unit,
    onNavigate: (String) -> Unit,
) {
    val ext = LocalLinkDroidColors.current
    val prefs = uiState.preferences

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        Text("Settings", style = MaterialTheme.typography.headlineSmall)

        LinkDroidCard {
            Text("Appearance", style = MaterialTheme.typography.titleMedium)
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                ThemePreference.entries.forEach { option ->
                    FilterChip(
                        selected = prefs.theme == option,
                        onClick = { onSetTheme(option) },
                        label = {
                            Text(option.name.lowercase().replaceFirstChar { it.uppercase() })
                        },
                    )
                }
            }
        }

        LinkDroidCard {
            Text("Session & Notifications", style = MaterialTheme.typography.titleMedium)
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text("Session Notifications", style = MaterialTheme.typography.bodyMedium)
                    Text(
                        "Show persistent companion indicator when active",
                        style = MaterialTheme.typography.bodySmall,
                        color = ext.textSecondary,
                    )
                }
                Switch(
                    checked = prefs.sessionNotificationsEnabled,
                    onCheckedChange = onToggleNotifications,
                )
            }

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text("Keep Screen Awake", style = MaterialTheme.typography.bodyMedium)
                    Text(
                        "Prevent screen timeout while LinkDroid is open",
                        style = MaterialTheme.typography.bodySmall,
                        color = ext.textSecondary,
                    )
                }
                Switch(
                    checked = prefs.keepScreenAwakeDuringSession,
                    onCheckedChange = onToggleKeepAwake,
                )
            }
        }

        LinkDroidCard {
            Text("Tools & Diagnostics", style = MaterialTheme.typography.titleMedium)
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                OutlinedButton(
                    onClick = { onNavigate(LinkDroidRoutes.DEVICE_INFO) },
                    modifier = Modifier.weight(1f),
                ) {
                    Text("Device Info")
                }
                OutlinedButton(
                    onClick = { onNavigate(LinkDroidRoutes.PRIVACY) },
                    modifier = Modifier.weight(1f),
                ) {
                    Text("Privacy")
                }
            }
        }

        LinkDroidCard {
            Text("About LinkDroid Mobile", style = MaterialTheme.typography.titleMedium)
            KeyValueRow("Package ID", "com.linkdroid.flow")
            KeyValueRow("Version", BuildConfig.VERSION_NAME)
            KeyValueRow("Companion Protocol", "v1 (USB-forwarded)")
        }
    }
}
