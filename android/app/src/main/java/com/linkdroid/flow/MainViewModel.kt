package com.linkdroid.flow

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.linkdroid.flow.core.permissions.PermissionHelper
import com.linkdroid.flow.domain.model.AppPreferences
import com.linkdroid.flow.domain.model.DeviceHardwareInfo
import com.linkdroid.flow.domain.model.PermissionStatusItem
import com.linkdroid.flow.domain.model.SessionRecord
import com.linkdroid.flow.domain.model.ThemePreference
import com.linkdroid.flow.service.CompanionSessionService
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import java.util.UUID

data class LinkDroidUiState(
    val preferences: AppPreferences = AppPreferences(),
    val deviceInfo: DeviceHardwareInfo? = null,
    val sessionActive: Boolean = false,
    val sessionStartedAtMillis: Long? = null,
    val sessionHistory: List<SessionRecord> = emptyList(),
    val permissions: List<PermissionStatusItem> = emptyList(),
)

class MainViewModel(application: Application) : AndroidViewModel(application) {
    private val app = application as LinkDroidApplication
    private val prefsRepo = app.preferencesRepository
    private val inspector = app.deviceInspector

    private val _deviceInfo = MutableStateFlow(inspector.inspect())
    private val _permissions = MutableStateFlow(
        PermissionHelper.buildPermissionList(app, CompanionSessionService.isRunning.value),
    )

    val uiState: StateFlow<LinkDroidUiState> = combine(
        prefsRepo.preferences,
        _deviceInfo,
        CompanionSessionService.isRunning,
        CompanionSessionService.startedAtMillis,
        prefsRepo.sessionHistory,
    ) { prefs, info, active, startedAt, history ->
        LinkDroidUiState(
            preferences = prefs,
            deviceInfo = info,
            sessionActive = active,
            sessionStartedAtMillis = startedAt,
            sessionHistory = history,
            permissions = PermissionHelper.buildPermissionList(app, active),
        )
    }.stateIn(
        scope = viewModelScope,
        started = SharingStarted.WhileSubscribed(5_000),
        initialValue = LinkDroidUiState(
            deviceInfo = _deviceInfo.value,
            permissions = _permissions.value,
        ),
    )

    fun refreshDeviceAndPermissions() {
        _deviceInfo.value = inspector.inspect()
        _permissions.value = PermissionHelper.buildPermissionList(
            app,
            CompanionSessionService.isRunning.value,
        )
    }

    fun completeOnboarding() {
        viewModelScope.launch {
            prefsRepo.updatePreferences { it.copy(onboardingCompleted = true) }
        }
    }

    fun setTheme(theme: ThemePreference) {
        viewModelScope.launch {
            prefsRepo.updatePreferences { it.copy(theme = theme) }
        }
    }

    fun setSessionNotifications(enabled: Boolean) {
        viewModelScope.launch {
            prefsRepo.updatePreferences { it.copy(sessionNotificationsEnabled = enabled) }
        }
    }

    fun setKeepScreenAwake(enabled: Boolean) {
        viewModelScope.launch {
            prefsRepo.updatePreferences { it.copy(keepScreenAwakeDuringSession = enabled) }
        }
    }

    fun startCompanionSession() {
        CompanionSessionService.start(app)
        val now = System.currentTimeMillis()
        viewModelScope.launch {
            prefsRepo.recordSession(
                SessionRecord(
                    id = UUID.randomUUID().toString().take(8),
                    startedAtMillis = now,
                    transport = "USB (ADB / scrcpy)",
                    desktopName = "Windows Desktop",
                    status = "Active",
                ),
            )
        }
    }

    fun stopCompanionSession() {
        CompanionSessionService.stop(app)
    }

    fun clearSessionHistory() {
        viewModelScope.launch {
            prefsRepo.clearSessionHistory()
        }
    }
}
