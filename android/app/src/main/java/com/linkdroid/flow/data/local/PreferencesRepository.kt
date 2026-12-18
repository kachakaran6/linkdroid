package com.linkdroid.flow.data.local

import android.content.Context
import androidx.datastore.core.DataStore
import androidx.datastore.preferences.core.Preferences
import androidx.datastore.preferences.core.booleanPreferencesKey
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import com.linkdroid.flow.domain.model.AppPreferences
import com.linkdroid.flow.domain.model.SessionRecord
import com.linkdroid.flow.domain.model.ThemePreference
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json

private val Context.linkDroidDataStore: DataStore<Preferences> by preferencesDataStore(
    name = "linkdroid_preferences",
)

class PreferencesRepository(private val context: Context) {

    private val json = Json { ignoreUnknownKeys = true }

    private object Keys {
        val ONBOARDING_COMPLETED = booleanPreferencesKey("onboarding_completed")
        val THEME = stringPreferencesKey("theme")
        val SESSION_NOTIFICATIONS = booleanPreferencesKey("session_notifications")
        val AUTO_START_USB = booleanPreferencesKey("auto_start_usb")
        val KEEP_AWAKE = booleanPreferencesKey("keep_awake")
        val SESSION_HISTORY = stringPreferencesKey("session_history_json")
    }

    val preferences: Flow<AppPreferences> = context.linkDroidDataStore.data.map { prefs ->
        val themeName = prefs[Keys.THEME] ?: ThemePreference.SYSTEM.name
        val theme = runCatching { ThemePreference.valueOf(themeName) }
            .getOrDefault(ThemePreference.SYSTEM)
        AppPreferences(
            onboardingCompleted = prefs[Keys.ONBOARDING_COMPLETED] ?: false,
            theme = theme,
            sessionNotificationsEnabled = prefs[Keys.SESSION_NOTIFICATIONS] ?: true,
            autoStartCompanionOnUsb = prefs[Keys.AUTO_START_USB] ?: false,
            keepScreenAwakeDuringSession = prefs[Keys.KEEP_AWAKE] ?: false,
        )
    }

    val sessionHistory: Flow<List<SessionRecord>> = context.linkDroidDataStore.data.map { prefs ->
        val raw = prefs[Keys.SESSION_HISTORY] ?: return@map emptyList()
        runCatching { json.decodeFromString<List<SessionRecord>>(raw) }.getOrDefault(emptyList())
    }

    suspend fun updatePreferences(transform: (AppPreferences) -> AppPreferences) {
        context.linkDroidDataStore.edit { prefs ->
            val currentTheme = runCatching {
                ThemePreference.valueOf(prefs[Keys.THEME] ?: ThemePreference.SYSTEM.name)
            }.getOrDefault(ThemePreference.SYSTEM)
            val current = AppPreferences(
                onboardingCompleted = prefs[Keys.ONBOARDING_COMPLETED] ?: false,
                theme = currentTheme,
                sessionNotificationsEnabled = prefs[Keys.SESSION_NOTIFICATIONS] ?: true,
                autoStartCompanionOnUsb = prefs[Keys.AUTO_START_USB] ?: false,
                keepScreenAwakeDuringSession = prefs[Keys.KEEP_AWAKE] ?: false,
            )
            val next = transform(current)
            prefs[Keys.ONBOARDING_COMPLETED] = next.onboardingCompleted
            prefs[Keys.THEME] = next.theme.name
            prefs[Keys.SESSION_NOTIFICATIONS] = next.sessionNotificationsEnabled
            prefs[Keys.AUTO_START_USB] = next.autoStartCompanionOnUsb
            prefs[Keys.KEEP_AWAKE] = next.keepScreenAwakeDuringSession
        }
    }

    suspend fun recordSession(session: SessionRecord) {
        context.linkDroidDataStore.edit { prefs ->
            val existing = prefs[Keys.SESSION_HISTORY]?.let {
                runCatching { json.decodeFromString<List<SessionRecord>>(it) }.getOrDefault(emptyList())
            } ?: emptyList()
            val updated = (listOf(session) + existing.filterNot { it.id == session.id }).take(20)
            prefs[Keys.SESSION_HISTORY] = json.encodeToString(updated)
        }
    }

    suspend fun clearSessionHistory() {
        context.linkDroidDataStore.edit { prefs ->
            prefs.remove(Keys.SESSION_HISTORY)
        }
    }
}
