package com.linkdroid.flow.service

import android.annotation.SuppressLint
import android.content.Context
import android.graphics.Bitmap
import android.graphics.PixelFormat
import android.hardware.display.DisplayManager
import android.hardware.display.VirtualDisplay
import android.media.ImageReader
import android.media.projection.MediaProjection
import android.net.LocalServerSocket
import android.net.LocalSocket
import android.os.Handler
import android.os.HandlerThread
import android.util.DisplayMetrics
import android.view.WindowManager
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch
import java.io.ByteArrayOutputStream
import java.io.DataOutputStream
import java.util.concurrent.CopyOnWriteArrayList
import java.util.concurrent.atomic.AtomicLong

/**
 * First-party LinkDroid screen capture and USB stream server.
 * Streams JPEG-encoded display frames over `localabstract:linkdroid_stream`
 * using `[4-byte length][4-byte width][4-byte height][jpeg bytes]`.
 */
class ScreenCaptureStreamer(
    private val context: Context,
    private val mediaProjection: MediaProjection,
    private val onStopRequested: () -> Unit,
) {
    private var virtualDisplay: VirtualDisplay? = null
    private var imageReader: ImageReader? = null
    private var handlerThread: HandlerThread? = null
    private var serverSocket: LocalServerSocket? = null
    private var acceptJob: Job? = null
    private val clients = CopyOnWriteArrayList<DataOutputStream>()
    private val lastFrameTimeMs = AtomicLong(0L)
    @Volatile
    private var cachedFrame: Triple<Int, Int, ByteArray>? = null

    @SuppressLint("WrongConstant")
    fun start(scope: CoroutineScope) {
        val (width, height, densityDpi) = computeScaledDisplaySize()

        val thread = HandlerThread("LinkDroidCaptureThread").apply { start() }
        handlerThread = thread
        val handler = Handler(thread.looper)

        mediaProjection.registerCallback(
            object : MediaProjection.Callback() {
                override fun onStop() {
                    stop()
                    onStopRequested()
                }
            },
            handler,
        )

        val reader = ImageReader.newInstance(width, height, PixelFormat.RGBA_8888, 2)
        imageReader = reader

        reader.setOnImageAvailableListener({ r ->
            val image = runCatching { r.acquireLatestImage() }.getOrNull() ?: return@setOnImageAvailableListener
            try {
                val now = System.currentTimeMillis()
                // Target ~25 FPS over USB to keep latency low and CPU usage minimal
                if (now - lastFrameTimeMs.get() < 38L || (clients.isEmpty() && cachedFrame != null)) {
                    return@setOnImageAvailableListener
                }
                lastFrameTimeMs.set(now)

                val plane = image.planes[0]
                val buffer = plane.buffer
                val pixelStride = plane.pixelStride
                val rowStride = plane.rowStride
                val rowPadding = rowStride - pixelStride * width

                val rawBitmap = Bitmap.createBitmap(
                    width + rowPadding / pixelStride,
                    height,
                    Bitmap.Config.ARGB_8888,
                )
                rawBitmap.copyPixelsFromBuffer(buffer)
                val cropped = if (rowPadding > 0) {
                    Bitmap.createBitmap(rawBitmap, 0, 0, width, height).also { rawBitmap.recycle() }
                } else {
                    rawBitmap
                }

                val baos = ByteArrayOutputStream(64 * 1024)
                cropped.compress(Bitmap.CompressFormat.JPEG, 72, baos)
                cropped.recycle()
                val jpegBytes = baos.toByteArray()
                cachedFrame = Triple(width, height, jpegBytes)

                broadcastFrame(width, height, jpegBytes)
            } finally {
                image.close()
            }
        }, handler)

        virtualDisplay = mediaProjection.createVirtualDisplay(
            "LinkDroidScreenShare",
            width,
            height,
            densityDpi,
            DisplayManager.VIRTUAL_DISPLAY_FLAG_AUTO_MIRROR,
            reader.surface,
            null,
            handler,
        )

        acceptJob = scope.launch(Dispatchers.IO) {
            runCatching {
                val server = LocalServerSocket(STREAM_SOCKET_NAME)
                serverSocket = server
                while (isActive) {
                    val socket: LocalSocket = server.accept()
                    val dos = DataOutputStream(socket.outputStream)
                    clients.add(dos)
                    cachedFrame?.let { (w, h, bytes) ->
                        runCatching {
                            dos.writeInt(bytes.size)
                            dos.writeInt(w)
                            dos.writeInt(h)
                            dos.write(bytes)
                            dos.flush()
                        }
                    }
                }
            }
        }
    }

    private fun broadcastFrame(width: Int, height: Int, jpeg: ByteArray) {
        for (client in clients) {
            try {
                client.writeInt(jpeg.size)
                client.writeInt(width)
                client.writeInt(height)
                client.write(jpeg)
                client.flush()
            } catch (_: Exception) {
                clients.remove(client)
                runCatching { client.close() }
            }
        }
    }

    private fun computeScaledDisplaySize(): Triple<Int, Int, Int> {
        val wm = context.getSystemService(Context.WINDOW_SERVICE) as WindowManager
        val metrics = DisplayMetrics()
        @Suppress("DEPRECATION")
        wm.defaultDisplay.getRealMetrics(metrics)
        val rawW = metrics.widthPixels.coerceAtLeast(360)
        val rawH = metrics.heightPixels.coerceAtLeast(640)
        val maxDim = 960f
        val scale = (maxDim / maxOf(rawW, rawH)).coerceAtMost(1f)
        val w = ((rawW * scale).toInt() / 2) * 2
        val h = ((rawH * scale).toInt() / 2) * 2
        return Triple(w, h, metrics.densityDpi)
    }

    fun stop() {
        acceptJob?.cancel()
        acceptJob = null
        runCatching { serverSocket?.close() }
        serverSocket = null
        for (c in clients) {
            runCatching { c.close() }
        }
        clients.clear()
        runCatching { virtualDisplay?.release() }
        virtualDisplay = null
        runCatching { imageReader?.close() }
        imageReader = null
        runCatching { mediaProjection.stop() }
        runCatching { handlerThread?.quitSafely() }
        handlerThread = null
    }

    companion object {
        const val STREAM_SOCKET_NAME = "linkdroid_stream"
    }
}
