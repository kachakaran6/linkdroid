package com.linkdroid.flow.feature.sessions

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
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.linkdroid.flow.LinkDroidUiState
import com.linkdroid.flow.core.designsystem.KeyValueRow
import com.linkdroid.flow.core.designsystem.LinkDroidCard
import com.linkdroid.flow.core.designsystem.LocalLinkDroidColors
import com.linkdroid.flow.core.designsystem.StatusPill
import kotlinx.coroutines.delay
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

@Composable
fun SessionsScreen(
    uiState: LinkDroidUiState,
    onStartSession: () -> Unit,
    onStopSession: () -> Unit,
    onClearHistory: () -> Unit,
) {
    val ext = LocalLinkDroidColors.current
    var nowMillis by remember { mutableLongStateOf(System.currentTimeMillis()) }

    LaunchedEffect(uiState.sessionActive) {
        while (uiState.sessionActive) {
            nowMillis = System.currentTimeMillis()
            delay(1_000)
        }
    }

    val durationSecs = if (uiState.sessionActive && uiState.sessionStartedAtMillis != null) {
        ((nowMillis - uiState.sessionStartedAtMillis) / 1000L).coerceAtLeast(0L)
    } else {
        0L
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        Text("Session Management", style = MaterialTheme.typography.headlineSmall)

        LinkDroidCard {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
            ) {
                Text("Current Companion Session", style = MaterialTheme.typography.titleMedium)
                StatusPill(
                    label = if (uiState.sessionActive) "Active" else "Disconnected",
                    color = if (uiState.sessionActive) ext.success else ext.textSecondary,
                )
            }
            KeyValueRow("Transport", "USB (ADB + localabstract:linkdroid_companion)")
            KeyValueRow(
                "Duration",
                String.format(Locale.US, "%02d:%02d", durationSecs / 60, durationSecs % 60),
            )

            if (uiState.sessionActive) {
                Button(onClick = onStopSession, modifier = Modifier.fillMaxWidth()) {
                    Text("Disconnect Companion")
                }
            } else {
                Button(onClick = onStartSession, modifier = Modifier.fillMaxWidth()) {
                    Text("Start Companion Session")
                }
            }
        }

        LinkDroidCard {
            Text("Reconnect Guidance", style = MaterialTheme.typography.titleMedium)
            Text(
                text = "If your USB cable disconnects during a session, re-plug the cable and click Scan USB Devices in LinkDroid Desktop. Keep 'Always allow from this computer' enabled for instant reconnection.",
                style = MaterialTheme.typography.bodySmall,
                color = ext.textSecondary,
            )
        }

        LinkDroidCard {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
            ) {
                Text("Session History", style = MaterialTheme.typography.titleMedium)
                if (uiState.sessionHistory.isNotEmpty()) {
                    OutlinedButton(onClick = onClearHistory) {
                        Text("Clear")
                    }
                }
            }
            if (uiState.sessionHistory.isEmpty()) {
                Text(
                    text = "No past sessions recorded locally.",
                    style = MaterialTheme.typography.bodySmall,
                    color = ext.textSecondary,
                )
            } else {
                val fmt = SimpleDateFormat("MMM d, yyyy · HH:mm", Locale.getDefault())
                uiState.sessionHistory.forEach { record ->
                    KeyValueRow(
                        label = "${record.desktopName} (${record.id})",
                        value = fmt.format(Date(record.startedAtMillis)),
                    )
                }
            }
        }
    }
}
