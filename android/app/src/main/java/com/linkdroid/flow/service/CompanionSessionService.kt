package com.linkdroid.flow.service

import android.app.Activity
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.media.projection.MediaProjectionManager
import android.os.Build
import android.os.IBinder
import androidx.core.app.NotificationCompat
import com.linkdroid.flow.MainActivity
import com.linkdroid.flow.R
import com.linkdroid.flow.data.device.DeviceInspector
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

class CompanionSessionService : Service() {

    private val serviceScope = CoroutineScope(SupervisorJob() + Dispatchers.Main.immediate)
    private var socketServer: CompanionSocketServer? = null
    private var screenStreamer: ScreenCaptureStreamer? = null

    override fun onCreate() {
        super.onCreate()
        ensureNotificationChannel(this)
        socketServer = CompanionSocketServer(
            deviceInspector = DeviceInspector(applicationContext),
            isSessionActive = { _isRunning.value },
        )
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        when (intent?.action) {
            ACTION_STOP -> {
                stopSelfCleanly()
                return START_NOT_STICKY
            }
            ACTION_START_PROJECTION -> {
                val resultCode = intent.getIntExtra(EXTRA_RESULT_CODE, Activity.RESULT_CANCELED)
                @Suppress("DEPRECATION")
                val dataIntent: Intent? = intent.getParcelableExtra(EXTRA_RESULT_DATA)
                startForegroundWithTypes(includeMediaProjection = dataIntent != null)
                _isRunning.value = true
                _startedAtMillis.value = _startedAtMillis.value ?: System.currentTimeMillis()
                socketServer?.start(serviceScope)

                if (resultCode == Activity.RESULT_OK && dataIntent != null) {
                    val mpm = getSystemService(Context.MEDIA_PROJECTION_SERVICE) as MediaProjectionManager
                    val projection = mpm.getMediaProjection(resultCode, dataIntent)
                    screenStreamer?.stop()
                    screenStreamer = ScreenCaptureStreamer(
                        context = applicationContext,
                        mediaProjection = projection,
                        onStopRequested = { _isStreamingScreen.value = false },
                    ).also {
                        it.start(serviceScope)
                        _isStreamingScreen.value = true
                    }
                }
                return START_STICKY
            }
            else -> {
                startForegroundWithTypes(includeMediaProjection = false)
                _isRunning.value = true
                _startedAtMillis.value = _startedAtMillis.value ?: System.currentTimeMillis()
                socketServer?.start(serviceScope)
                return START_STICKY
            }
        }
    }

    private fun startForegroundWithTypes(includeMediaProjection: Boolean) {
        val notification = buildNotification()
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
            val types = if (includeMediaProjection) {
                ServiceInfo.FOREGROUND_SERVICE_TYPE_CONNECTED_DEVICE or
                    ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PROJECTION
            } else {
                ServiceInfo.FOREGROUND_SERVICE_TYPE_CONNECTED_DEVICE
            }
            startForeground(NOTIFICATION_ID, notification, types)
        } else {
            startForeground(NOTIFICATION_ID, notification)
        }
    }

    private fun stopSelfCleanly() {
        _isStreamingScreen.value = false
        _isRunning.value = false
        _startedAtMillis.value = null
        screenStreamer?.stop()
        screenStreamer = null
        socketServer?.stop()
        stopForeground(STOP_FOREGROUND_REMOVE)
        stopSelf()
    }

    override fun onDestroy() {
        _isStreamingScreen.value = false
        _isRunning.value = false
        _startedAtMillis.value = null
        screenStreamer?.stop()
        screenStreamer = null
        socketServer?.stop()
        serviceScope.cancel()
        super.onDestroy()
    }

    override fun onBind(intent: Intent?): IBinder? = null

    private fun buildNotification(): Notification {
        val openAppIntent = PendingIntent.getActivity(
            this,
            0,
            Intent(this, MainActivity::class.java),
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT,
        )

        val stopIntent = PendingIntent.getService(
            this,
            1,
            Intent(this, CompanionSessionService::class.java).apply { action = ACTION_STOP },
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT,
        )

        val contentText = if (_isStreamingScreen.value) {
            "First-party USB screen streaming is active."
        } else {
            "USB desktop companion bridge is ready for LinkDroid Desktop."
        }

        return NotificationCompat.Builder(this, CHANNEL_ID)
            .setSmallIcon(android.R.drawable.stat_sys_data_bluetooth)
            .setContentTitle("LinkDroid Active")
            .setContentText(contentText)
            .setOngoing(true)
            .setContentIntent(openAppIntent)
            .addAction(0, "Stop", stopIntent)
            .build()
    }

    companion object {
        const val CHANNEL_ID = "linkdroid_companion_session"
        const val NOTIFICATION_ID = 1001
        const val ACTION_STOP = "com.linkdroid.flow.action.STOP_SESSION"
        const val ACTION_START_PROJECTION = "com.linkdroid.flow.action.START_PROJECTION"
        const val EXTRA_RESULT_CODE = "result_code"
        const val EXTRA_RESULT_DATA = "result_data"

        private val _isRunning = MutableStateFlow(false)
        val isRunning: StateFlow<Boolean> = _isRunning.asStateFlow()

        private val _isStreamingScreen = MutableStateFlow(false)
        val isStreamingScreen: StateFlow<Boolean> = _isStreamingScreen.asStateFlow()

        private val _startedAtMillis = MutableStateFlow<Long?>(null)
        val startedAtMillis: StateFlow<Long?> = _startedAtMillis.asStateFlow()

        fun start(context: Context) {
            val intent = Intent(context, CompanionSessionService::class.java)
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                context.startForegroundService(intent)
            } else {
                context.startService(intent)
            }
        }

        fun startWithProjection(context: Context, resultCode: Int, data: Intent) {
            val intent = Intent(context, CompanionSessionService::class.java).apply {
                action = ACTION_START_PROJECTION
                putExtra(EXTRA_RESULT_CODE, resultCode)
                putExtra(EXTRA_RESULT_DATA, data)
            }
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                context.startForegroundService(intent)
            } else {
                context.startService(intent)
            }
        }

        fun stop(context: Context) {
            val intent = Intent(context, CompanionSessionService::class.java).apply {
                action = ACTION_STOP
            }
            context.startService(intent)
        }

        fun ensureNotificationChannel(context: Context) {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                val nm = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
                val channel = NotificationChannel(
                    CHANNEL_ID,
                    context.getString(R.string.session_notification_channel_name),
                    NotificationManager.IMPORTANCE_LOW,
                ).apply {
                    description = context.getString(R.string.session_notification_channel_desc)
                }
                nm.createNotificationChannel(channel)
            }
        }
    }
}
