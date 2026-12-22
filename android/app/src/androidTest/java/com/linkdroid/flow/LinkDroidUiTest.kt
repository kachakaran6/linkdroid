package com.linkdroid.flow

import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithText
import com.linkdroid.flow.core.designsystem.LinkDroidTheme
import com.linkdroid.flow.domain.model.DeviceHardwareInfo
import com.linkdroid.flow.feature.home.LinkDroidHomeScreen
import com.linkdroid.flow.feature.settings.SettingsScreen
import org.junit.Rule
import org.junit.Test

class LinkDroidUiTest {

    @get:Rule
    val composeRule = createComposeRule()

    private fun sampleInfo() = DeviceHardwareInfo(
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
        appVersion = "0.2.0",
    )

    @Test
    fun homeShowsReadyChecklistAndStartButton() {
        val state = LinkDroidUiState(
            deviceInfo = sampleInfo(),
            sessionActive = false,
        )
        composeRule.setContent {
            LinkDroidTheme {
                LinkDroidHomeScreen(
                    uiState = state,
                    onOpenSettings = {},
                    onStartScreenProjection = { _, _ -> },
                    onStopSession = {},
                    onRefresh = {},
                )
            }
        }
        composeRule.onNodeWithText("Ready to share").assertIsDisplayed()
        composeRule.onNodeWithText("Cable").assertIsDisplayed()
        composeRule.onNodeWithText("USB debugging").assertIsDisplayed()
        composeRule.onNodeWithText("Computer allowed").assertIsDisplayed()
        composeRule.onNodeWithText("Start sharing").assertIsDisplayed()
    }

    @Test
    fun settingsShowsGroupedGlassSections() {
        val state = LinkDroidUiState(deviceInfo = sampleInfo())
        composeRule.setContent {
            LinkDroidTheme {
                SettingsScreen(
                    uiState = state,
                    onSetTheme = {},
                    onBack = {},
                )
            }
        }
        composeRule.onNodeWithText("General").assertIsDisplayed()
        composeRule.onNodeWithText("Privacy").assertIsDisplayed()
        composeRule.onNodeWithText("Only your screen, only over the cable.").assertIsDisplayed()
        composeRule.onNodeWithText("Device").assertIsDisplayed()
        composeRule.onNodeWithText("History").assertIsDisplayed()
        composeRule.onNodeWithText("About").assertIsDisplayed()
    }
}
