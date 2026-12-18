package com.linkdroid.flow.feature.onboarding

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
import androidx.compose.material.icons.outlined.Devices
import androidx.compose.material.icons.outlined.Security
import androidx.compose.material.icons.outlined.Usb
import androidx.compose.material3.Button
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.linkdroid.flow.core.designsystem.LinkDroidCard
import com.linkdroid.flow.core.designsystem.LocalLinkDroidColors

@Composable
fun OnboardingScreen(onGetStarted: () -> Unit) {
    val ext = LocalLinkDroidColors.current

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(20.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp),
    ) {
        Spacer(modifier = Modifier.height(8.dp))
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Icon(
                imageVector = Icons.Outlined.Devices,
                contentDescription = null,
                tint = MaterialTheme.colorScheme.primary,
                modifier = Modifier.size(36.dp),
            )
            Column {
                Text(
                    text = "Welcome to LinkDroid",
                    style = MaterialTheme.typography.headlineSmall,
                )
                Text(
                    text = "Your Android. Your Desktop. Connected.",
                    style = MaterialTheme.typography.bodySmall,
                    color = ext.textSecondary,
                )
            }
        }

        Text(
            text = "LinkDroid Mobile pairs with LinkDroid on Windows 10/11 over USB to give you clear connection status, hardware capability checks, and transparent session controls.",
            style = MaterialTheme.typography.bodyMedium,
            color = ext.textSecondary,
        )

        LinkDroidCard {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                Icon(Icons.Outlined.Usb, contentDescription = null, tint = MaterialTheme.colorScheme.primary)
                Text("1. USB-First Mirroring", style = MaterialTheme.typography.titleMedium)
            }
            Text(
                text = "Screen mirroring and mouse/keyboard control run over USB via ADB and scrcpy from your Windows PC. No duplicate capture pipeline runs on your phone.",
                style = MaterialTheme.typography.bodySmall,
                color = ext.textSecondary,
            )
        }

        LinkDroidCard {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                Icon(Icons.Outlined.Security, contentDescription = null, tint = ext.success)
                Text("2. Minimal Permissions & Local Privacy", style = MaterialTheme.typography.titleMedium)
            }
            Text(
                text = "LinkDroid Mobile requests only notification permission (Android 13+) for the visible session indicator. Zero network access, zero telemetry, zero silent capture.",
                style = MaterialTheme.typography.bodySmall,
                color = ext.textSecondary,
            )
        }

        Spacer(modifier = Modifier.weight(1f))

        Button(
            onClick = onGetStarted,
            modifier = Modifier
                .fillMaxWidth()
                .height(48.dp),
        ) {
            Text("Get Started", fontWeight = FontWeight.SemiBold)
        }
    }
}
