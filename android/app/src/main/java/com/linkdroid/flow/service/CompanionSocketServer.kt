package com.linkdroid.flow.service

import android.net.LocalServerSocket
import android.net.LocalSocket
import com.linkdroid.flow.data.device.DeviceInspector
import com.linkdroid.flow.domain.model.CompanionRequest
import com.linkdroid.flow.domain.model.CompanionStatusResponse
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json
import java.io.BufferedReader
import java.io.InputStreamReader
import java.io.OutputStreamWriter

/**
 * Local-only UNIX abstract socket (`linkdroid_companion`) accessible strictly over USB
 * via `adb forward tcp:<port> localabstract:linkdroid_companion`.
 */
class CompanionSocketServer(
    private val deviceInspector: DeviceInspector,
    private val isSessionActive: () -> Boolean,
) {
    private val json = Json { ignoreUnknownKeys = true }
    private var serverSocket: LocalServerSocket? = null
    private var acceptJob: Job? = null

    fun start(scope: CoroutineScope) {
        if (acceptJob?.isActive == true) return
        acceptJob = scope.launch(Dispatchers.IO) {
            runCatching {
                val server = LocalServerSocket(SOCKET_NAME)
                serverSocket = server
                while (isActive) {
                    val client = server.accept()
                    launch { handleClient(client) }
                }
            }
        }
    }

    private fun handleClient(client: LocalSocket) {
        client.use { socket ->
            val reader = BufferedReader(InputStreamReader(socket.inputStream))
            val writer = OutputStreamWriter(socket.outputStream)
            val line = reader.readLine() ?: return
            val request = runCatching { json.decodeFromString<CompanionRequest>(line) }.getOrNull()
            if (request?.type == "ping" || request?.type == "status") {
                val info = deviceInspector.inspect()
                val response = CompanionStatusResponse(
                    appVersion = info.appVersion,
                    manufacturer = info.manufacturer,
                    model = info.model,
                    androidVersion = info.androidVersion,
                    sdkInt = info.sdkInt,
                    adbEnabled = info.adbEnabled,
                    sessionActive = isSessionActive(),
                    displayWidth = info.displayWidthPx,
                    displayHeight = info.displayHeightPx,
                    refreshRateHz = info.refreshRateHz,
                    supportsH264 = info.supportsH264,
                    supportsHevc = info.supportsHevc,
                )
                writer.write(json.encodeToString(response))
                writer.write("\n")
                writer.flush()
            }
        }
    }

    fun stop() {
        acceptJob?.cancel()
        acceptJob = null
        runCatching { serverSocket?.close() }
        serverSocket = null
    }

    companion object {
        const val SOCKET_NAME = "linkdroid_companion"
    }
}
