package com.linkdroid.flow.feature.settings

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.linkdroid.flow.LinkDroidUiState
import com.linkdroid.flow.R
import com.linkdroid.flow.domain.model.ThemePreference
import com.linkdroid.flow.ui.components.GlassCard
import com.linkdroid.flow.ui.components.TonalButton
import com.linkdroid.flow.ui.theme.LdSpace
import com.linkdroid.flow.ui.theme.LocalLdColors
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

@Composable
fun SettingsScreen(
    uiState: LinkDroidUiState,
    onSetTheme: (ThemePreference) -> Unit,
    onBack: () -> Unit,
) {
    val c = LocalLdColors.current
    val info = uiState.deviceInfo
    val dateFormat = SimpleDateFormat("MMM d, HH:mm", Locale.getDefault())

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(horizontal = LdSpace.s5, vertical = LdSpace.s4),
        verticalArrangement = Arrangement.spacedBy(LdSpace.s4),
    ) {
        // Header with Back button
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            IconButton(
                onClick = onBack,
                modifier = Modifier.size(48.dp),
            ) {
                Icon(
                    imageVector = Icons.AutoMirrored.Rounded.ArrowBack,
                    contentDescription = "Back",
                    tint = c.text,
                )
            }
            Text(
                text = "Settings",
                style = MaterialTheme.typography.titleLarge.copy(
                    fontSize = 20.sp,
                    fontWeight = FontWeight.SemiBold,
                ),
                color = c.text,
            )
        }

        // General: Theme switcher
        GlassCard {
            Text(
                text = "General",
                style = MaterialTheme.typography.titleMedium,
                fontWeight = FontWeight.SemiBold,
                color = c.text,
            )
            Text(
                text = "Theme",
                style = MaterialTheme.typography.bodySmall,
                color = c.textMuted,
            )
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(LdSpace.s2),
            ) {
                ThemePreference.entries.forEach { option ->
                    val selected = uiState.preferences.theme == option
                    val label = when (option) {
                        ThemePreference.SYSTEM -> "System"
                        ThemePreference.LIGHT -> "Light"
                        ThemePreference.DARK -> "Dark"
                    }
                    TonalButton(
                        text = label,
                        onClick = { onSetTheme(option) },
                        modifier = Modifier.weight(1f),
                        tint = if (selected) c.accent else c.textMuted,
                    )
                }
            }
        }

        // Privacy
        GlassCard {
            Text(
                text = stringResource(R.string.settings_privacy),
                style = MaterialTheme.typography.titleMedium,
                fontWeight = FontWeight.SemiBold,
                color = c.text,
            )
            Text(
                text = stringResource(R.string.settings_privacy_body),
                style = MaterialTheme.typography.bodyMedium,
                color = c.textMuted,
            )
        }

        // Device (small muted text)
        GlassCard {
            Text(
                text = stringResource(R.string.settings_device),
                style = MaterialTheme.typography.titleMedium,
                fontWeight = FontWeight.SemiBold,
                color = c.text,
            )
            if (info != null) {
                val codecs = buildList {
                    if (info.supportsH264) add("H.264")
                    if (info.supportsHevc) add("HEVC")
                }.joinToString(", ").ifEmpty { "Standard" }

                Text(
                    text = "${info.manufacturer} ${info.model} · Android ${info.androidVersion}",
                    style = MaterialTheme.typography.bodySmall,
                    color = c.textMuted,
                )
                Text(
                    text = "${info.displayWidthPx} × ${info.displayHeightPx} · ${info.refreshRateHz} Hz · $codecs",
                    style = MaterialTheme.typography.bodySmall.copy(fontFeatureSettings = "tnum"),
                    color = c.textMuted,
                )
            } else {
                Text(
                    text = "Unavailable",
                    style = MaterialTheme.typography.bodySmall,
                    color = c.textMuted,
                )
            }
        }

        // History (recent sessions from DataStore)
        GlassCard {
            Text(
                text = stringResource(R.string.settings_history),
                style = MaterialTheme.typography.titleMedium,
                fontWeight = FontWeight.SemiBold,
                color = c.text,
            )
            if (uiState.sessionHistory.isEmpty()) {
                Text(
                    text = "No recent sessions yet.",
                    style = MaterialTheme.typography.bodySmall,
                    color = c.textMuted,
                )
            } else {
                uiState.sessionHistory.take(5).forEach { record ->
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                    ) {
                        Text(
                            text = record.desktopName,
                            style = MaterialTheme.typography.bodySmall,
                            color = c.text,
                        )
                        Text(
                            text = dateFormat.format(Date(record.startedAtMillis)),
                            style = MaterialTheme.typography.bodySmall.copy(fontFeatureSettings = "tnum"),
                            color = c.textMuted,
                        )
                    }
                }
            }
        }

        // About
        GlassCard {
            Text(
                text = stringResource(R.string.settings_about),
                style = MaterialTheme.typography.titleMedium,
                fontWeight = FontWeight.SemiBold,
                color = c.text,
            )
            Text(
                text = "${stringResource(R.string.app_name)} · ${stringResource(R.string.settings_version)} ${info?.appVersion ?: "0.2.0"}",
                style = MaterialTheme.typography.bodySmall.copy(fontFeatureSettings = "tnum"),
                color = c.textMuted,
            )
        }

        Spacer(modifier = Modifier.height(LdSpace.s4))
    }
}
