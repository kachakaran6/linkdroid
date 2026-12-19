package com.linkdroid.flow.feature.home

import android.Manifest
import android.app.Activity
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.media.projection.MediaProjectionManager
import android.os.Build
import android.provider.Settings
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.PhoneAndroid
import androidx.compose.material.icons.rounded.Settings
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.content.ContextCompat
import com.linkdroid.flow.LinkDroidUiState
import com.linkdroid.flow.R
import com.linkdroid.flow.ui.components.ChecklistRow
import com.linkdroid.flow.ui.components.GlassCard
import com.linkdroid.flow.ui.components.PrimaryButton
import com.linkdroid.flow.ui.components.StatusRing
import com.linkdroid.flow.ui.components.StatusRingState
import com.linkdroid.flow.ui.theme.LdSpace
import com.linkdroid.flow.ui.theme.LocalLdColors
import kotlinx.coroutines.delay

@Composable
fun LinkDroidHomeScreen(
    uiState: LinkDroidUiState,
    onOpenSettings: () -> Unit,
    onStartScreenProjection: (Int, Intent) -> Unit,
    onStopSession: () -> Unit,
    onRefresh: () -> Unit,
    debugStateOverride: AndroidHomeState? = null,
) {
    val c = LocalLdColors.current
    val context = LocalContext.current
    val info = uiState.deviceInfo

    val derivedState = deriveAndroidHomeState(
        AndroidHomeSignals(
            adbEnabled = info?.adbEnabled == true,
            usbConnected = info?.usbChargingOrConnected == true,
            companionConnected = info?.usbChargingOrConnected == true && info.adbEnabled,
            serviceRunning = uiState.sessionActive || uiState.screenStreamingActive,
        ),
    )
    val state = debugStateOverride ?: derivedState

    var showNotifRationale by remember { mutableStateOf(false) }
    var elapsedSeconds by remember { mutableLongStateOf(0L) }

    LaunchedEffect(state, uiState.sessionStartedAtMillis) {
        if (state == AndroidHomeState.Sharing) {
            if (debugStateOverride == AndroidHomeState.Sharing) {
                elapsedSeconds = 134L
            } else {
                while (true) {
                    val startedAt = uiState.sessionStartedAtMillis ?: System.currentTimeMillis()
                    elapsedSeconds = ((System.currentTimeMillis() - startedAt) / 1000L).coerceAtLeast(0L)
                    delay(1000L)
                }
            }
        } else {
            elapsedSeconds = 0L
        }
    }

    val projectionLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.StartActivityForResult(),
    ) { result ->
        val data = result.data
        if (result.resultCode == Activity.RESULT_OK && data != null) {
            onStartScreenProjection(result.resultCode, data)
        }
    }

    val launchCaptureConsent = {
        val manager = context.getSystemService(Context.MEDIA_PROJECTION_SERVICE) as MediaProjectionManager
        projectionLauncher.launch(manager.createScreenCaptureIntent())
    }

    val notificationLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.RequestPermission(),
    ) {
        showNotifRationale = false
        launchCaptureConsent()
    }

    val onStartSharingClick = {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            val granted = ContextCompat.checkSelfPermission(
                context,
                Manifest.permission.POST_NOTIFICATIONS,
            ) == PackageManager.PERMISSION_GRANTED
            if (!granted) {
                showNotifRationale = true
            } else {
                launchCaptureConsent()
            }
        } else {
            launchCaptureConsent()
        }
    }

    val ringState = when (state) {
        AndroidHomeState.NeedsDebugging,
        AndroidHomeState.NoCable,
        AndroidHomeState.Waiting,
        -> StatusRingState.WAITING
        AndroidHomeState.Ready -> StatusRingState.READY
        AndroidHomeState.Sharing -> StatusRingState.SHARING
    }

    val headline = when (state) {
        AndroidHomeState.NeedsDebugging -> stringResource(R.string.title_debug)
        AndroidHomeState.NoCable -> stringResource(R.string.title_nocable)
        AndroidHomeState.Waiting -> stringResource(R.string.title_waiting)
        AndroidHomeState.Ready -> stringResource(R.string.title_ready)
        AndroidHomeState.Sharing -> stringResource(R.string.title_sharing, formatElapsedMmSs(elapsedSeconds))
    }

    val subtitle = when (state) {
        AndroidHomeState.NeedsDebugging -> stringResource(R.string.body_debug)
        AndroidHomeState.NoCable -> stringResource(R.string.body_nocable)
        AndroidHomeState.Waiting -> stringResource(R.string.body_waiting)
        AndroidHomeState.Ready -> stringResource(R.string.body_ready)
        AndroidHomeState.Sharing -> stringResource(R.string.settings_privacy_body)
    }

    val checklistItems = checklistFor(state)

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(horizontal = LdSpace.s5, vertical = LdSpace.s4),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        // Top title row with Settings gear
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween,
        ) {
            Text(
                text = stringResource(R.string.app_name),
                style = MaterialTheme.typography.titleLarge.copy(
                    fontSize = 20.sp,
                    fontWeight = FontWeight.SemiBold,
                ),
                color = c.text,
            )
            IconButton(
                onClick = onOpenSettings,
                modifier = Modifier.size(48.dp),
            ) {
                Icon(
                    imageVector = Icons.Rounded.Settings,
                    contentDescription = "Settings",
                    tint = c.textMuted,
                )
            }
        }

        Spacer(modifier = Modifier.weight(1f))

        // Hero glass StatusRing
        StatusRing(state = ringState) {
            Icon(
                imageVector = Icons.Rounded.PhoneAndroid,
                contentDescription = null,
                tint = when (state) {
                    AndroidHomeState.Ready -> c.accent
                    AndroidHomeState.Sharing -> c.danger
                    else -> c.textMuted
                },
                modifier = Modifier.size(44.dp),
            )
        }

        Spacer(modifier = Modifier.height(LdSpace.s6))

        // Display headline & one-line subtitle
        Text(
            text = headline,
            style = MaterialTheme.typography.headlineMedium.copy(
                fontSize = 28.sp,
                lineHeight = 34.sp,
                fontWeight = FontWeight.SemiBold,
                fontFeatureSettings = "tnum",
            ),
            color = c.text,
            textAlign = TextAlign.Center,
        )
        Spacer(modifier = Modifier.height(LdSpace.s2))
        Text(
            text = subtitle,
            style = MaterialTheme.typography.bodyMedium,
            color = c.textMuted,
            textAlign = TextAlign.Center,
        )

        Spacer(modifier = Modifier.height(LdSpace.s6))

        // Glass checklist card (3 rows)
        GlassCard {
            checklistItems.forEach { item ->
                val label = when (item.id) {
                    "cable" -> stringResource(R.string.row_cable)
                    "debug" -> stringResource(R.string.row_debug)
                    else -> stringResource(R.string.row_allowed)
                }
                ChecklistRow(label = label, status = item.status)
            }
        }

        Spacer(modifier = Modifier.weight(1f))

        // Single bottom primary action slot (fixed height to prevent layout jump)
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(56.dp),
            contentAlignment = Alignment.Center,
        ) {
            when (state) {
                AndroidHomeState.NeedsDebugging -> {
                    PrimaryButton(
                        text = stringResource(R.string.btn_debug),
                        onClick = {
                            openDeveloperOptionsOrAbout(context)
                            onRefresh()
                        },
                    )
                }
                AndroidHomeState.Ready -> {
                    PrimaryButton(
                        text = stringResource(R.string.btn_start),
                        onClick = onStartSharingClick,
                    )
                }
                AndroidHomeState.Sharing -> {
                    PrimaryButton(
                        text = stringResource(R.string.btn_stop),
                        onClick = onStopSession,
                        containerColor = c.danger.copy(alpha = 0.14f),
                        contentColor = c.danger,
                    )
                }
                AndroidHomeState.NoCable,
                AndroidHomeState.Waiting,
                -> {
                    // No primary button in waiting states
                }
            }
        }
    }

    // Just-in-time notification permission rationale sheet (API 33+)
    if (showNotifRationale && Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
        androidx.compose.material3.AlertDialog(
            onDismissRequest = { showNotifRationale = false },
            title = { Text(stringResource(R.string.notif_title)) },
            text = { Text(stringResource(R.string.perm_notif_why)) },
            confirmButton = {
                PrimaryButton(
                    text = stringResource(R.string.btn_start),
                    onClick = {
                        notificationLauncher.launch(Manifest.permission.POST_NOTIFICATIONS)
                    },
                )
            },
        )
    }
}

private fun openDeveloperOptionsOrAbout(context: Context) {
    val devIntent = Intent(Settings.ACTION_APPLICATION_DEVELOPMENT_SETTINGS).apply {
        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
    }
    val aboutIntent = Intent(Settings.ACTION_DEVICE_INFO_SETTINGS).apply {
        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
    }
    runCatching {
        context.startActivity(devIntent)
    }.onFailure {
        runCatching { context.startActivity(aboutIntent) }
    }
}
