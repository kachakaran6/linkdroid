package com.linkdroid.flow

import com.linkdroid.flow.domain.model.AppPreferences
import com.linkdroid.flow.domain.model.CompanionRequest
import com.linkdroid.flow.domain.model.CompanionStatusResponse
import com.linkdroid.flow.domain.model.ThemePreference
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class CompanionProtocolTest {

    private val json = Json { ignoreUnknownKeys = true }

    @Test
    fun serializesAndDeserializesPingRequest() {
        val req = CompanionRequest(type = "ping", protocolVersion = 1, desktopVersion = "0.1.0-alpha.1")
        val encoded = json.encodeToString(req)
        val decoded = json.decodeFromString<CompanionRequest>(encoded)
        assertEquals("ping", decoded.type)
        assertEquals(1, decoded.protocolVersion)
        assertEquals("0.1.0-alpha.1", decoded.desktopVersion)
    }

    @Test
    fun serializesCompanionStatusResponse() {
        val resp = CompanionStatusResponse(
            appVersion = "0.1.0-alpha.1",
            manufacturer = "Google",
            model = "Pixel 8",
            androidVersion = "15",
            sdkInt = 35,
            adbEnabled = true,
            sessionActive = true,
            displayWidth = 1080,
            displayHeight = 2400,
            refreshRateHz = 120,
            supportsH264 = true,
            supportsHevc = true,
        )
        val encoded = json.encodeToString(resp)
        val decoded = json.decodeFromString<CompanionStatusResponse>(encoded)
        assertEquals("com.linkdroid.flow", decoded.packageId)
        assertTrue(decoded.adbEnabled)
        assertTrue(decoded.sessionActive)
        assertEquals(120, decoded.refreshRateHz)
    }

    @Test
    fun defaultPreferencesArePrivacySafe() {
        val prefs = AppPreferences()
        assertFalse(prefs.onboardingCompleted)
        assertEquals(ThemePreference.SYSTEM, prefs.theme)
        assertTrue(prefs.sessionNotificationsEnabled)
        assertFalse(prefs.autoStartCompanionOnUsb)
    }
}
