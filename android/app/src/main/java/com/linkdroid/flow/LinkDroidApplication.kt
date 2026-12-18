package com.linkdroid.flow

import android.app.Application
import com.linkdroid.flow.data.device.DeviceInspector
import com.linkdroid.flow.data.local.PreferencesRepository
import com.linkdroid.flow.service.CompanionSessionService

class LinkDroidApplication : Application() {
    lateinit var preferencesRepository: PreferencesRepository
        private set
    lateinit var deviceInspector: DeviceInspector
        private set

    override fun onCreate() {
        super.onCreate()
        preferencesRepository = PreferencesRepository(this)
        deviceInspector = DeviceInspector(this)
        CompanionSessionService.ensureNotificationChannel(this)
    }
}
