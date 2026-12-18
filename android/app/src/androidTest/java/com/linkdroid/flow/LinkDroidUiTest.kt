package com.linkdroid.flow

import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithText
import com.linkdroid.flow.core.designsystem.LinkDroidTheme
import com.linkdroid.flow.domain.model.DeviceHardwareInfo
import com.linkdroid.flow.feature.home.HomeDashboardScreen
import com.linkdroid.flow.feature.onboarding.OnboardingScreen
import org.junit.Rule
import org.junit.Test

class LinkDroidUiTest {

    @get:Rule
    val composeRule = createComposeRule()

    @Test
    fun onboardingDisplaysBrandingAndGetStarted() {
        composeRule.setContent {
            LinkDroidTheme {
                OnboardingScreen(onGetStarted = {})
            }
        }
        composeRule.onNodeWithText("Welcome to LinkDroid").assertIsDisplayed()
        composeRule.onNodeWithText("Get Started").assertIsDisplayed()
    }

    @Test
    fun homeDashboardDisplaysStandbyAndDeviceInfo() {
        val state = LinkDroidUiState(
            deviceInfo = DeviceHardwareInfo(
                manufacturer = "Google",
                model = "Pixel 8",
                androidVersion = "15",
                sdkInt = 35,
                displayWidthPx = 1080,
                displayHeightPx = 2400,
                refreshRateHz = 120,
                supportsH264 = true,
                supportsHevc = true,
                adbEnabled = true,
                usbChargingOrConnected = true,
                appVersion = "0.1.0-alpha.1",
            ),
            sessionActive = false,
        )
        composeRule.setContent {
            LinkDroidTheme {
                HomeDashboardScreen(
                    uiState = state,
                    onStartSession = {},
                    onStopSession = {},
                    onRefresh = {},
                    onNavigate = {},
                )
            }
        }
        composeRule.onNodeWithText("LinkDroid Mobile").assertIsDisplayed()
        composeRule.onNodeWithText("Standby").assertIsDisplayed()
        composeRule.onNodeWithText("Google Pixel 8").assertIsDisplayed()
    }
}
