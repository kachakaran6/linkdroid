package com.linkdroid.flow

import android.app.Activity
import android.content.Context
import android.content.Intent
import android.media.projection.MediaProjectionManager
import android.os.Bundle
import android.view.WindowManager
import androidx.activity.ComponentActivity
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController
import com.linkdroid.flow.core.designsystem.LinkDroidTheme
import com.linkdroid.flow.core.navigation.LinkDroidRoutes
import com.linkdroid.flow.feature.home.AndroidHomeState
import com.linkdroid.flow.feature.home.LinkDroidHomeScreen
import com.linkdroid.flow.feature.settings.SettingsScreen
import com.linkdroid.flow.ui.theme.LdBackdrop
import com.linkdroid.flow.ui.theme.LocalLdColors
import androidx.compose.material3.LocalContentColor

class MainActivity : ComponentActivity() {
    private var autoRequestCapture by mutableStateOf(false)
    private var debugHomeState by mutableStateOf<AndroidHomeState?>(null)
    private var debugStartRoute by mutableStateOf<String?>(null)

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        applyIntentExtras(intent)
        enableEdgeToEdge()
        setContent {
            val vm: MainViewModel = viewModel()
            val uiState by vm.uiState.collectAsStateWithLifecycle()
            val context = LocalContext.current

            val projectionLauncher = rememberLauncherForActivityResult(
                contract = ActivityResultContracts.StartActivityForResult(),
            ) { result ->
                val data = result.data
                if (result.resultCode == Activity.RESULT_OK && data != null) {
                    vm.startScreenSharingWithProjection(result.resultCode, data)
                }
            }

            LaunchedEffect(autoRequestCapture) {
                if (autoRequestCapture) {
                    autoRequestCapture = false
                    val manager = context.getSystemService(Context.MEDIA_PROJECTION_SERVICE) as MediaProjectionManager
                    projectionLauncher.launch(manager.createScreenCaptureIntent())
                }
            }

            DisposableEffect(uiState.preferences.keepScreenAwakeDuringSession) {
                if (uiState.preferences.keepScreenAwakeDuringSession) {
                    window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
                } else {
                    window.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
                }
                onDispose {
                    window.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
                }
            }

            LinkDroidTheme(themePreference = uiState.preferences.theme) {
                LinkDroidAppShell(
                    vm = vm,
                    uiState = uiState,
                    debugHomeState = debugHomeState,
                    startRoute = debugStartRoute ?: LinkDroidRoutes.HOME,
                )
            }
        }
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        applyIntentExtras(intent)
    }

    private fun applyIntentExtras(intent: Intent?) {
        if (intent == null) return
        if (intent.getBooleanExtra(EXTRA_AUTO_REQUEST_CAPTURE, false)) {
            autoRequestCapture = true
        }
        if (BuildConfig.DEBUG) {
            intent.getStringExtra(EXTRA_DEBUG_HOME_STATE)?.let { raw ->
                debugHomeState = runCatching { AndroidHomeState.valueOf(raw) }.getOrNull()
            }
            intent.getStringExtra(EXTRA_DEBUG_ROUTE)?.let { route ->
                debugStartRoute = route
            }
        }
    }

    companion object {
        const val EXTRA_AUTO_REQUEST_CAPTURE = "com.linkdroid.flow.extra.AUTO_REQUEST_CAPTURE"
        private const val EXTRA_DEBUG_HOME_STATE = "debug_home_state"
        private const val EXTRA_DEBUG_ROUTE = "debug_route"
    }
}

@Composable
fun LinkDroidAppShell(
    vm: MainViewModel,
    uiState: LinkDroidUiState,
    debugHomeState: AndroidHomeState? = null,
    startRoute: String = LinkDroidRoutes.HOME,
) {
    val navController = rememberNavController()

    LdBackdrop {
        CompositionLocalProvider(LocalContentColor provides LocalLdColors.current.text) {
            Box(modifier = Modifier.safeDrawingPadding()) {
                NavHost(
                    navController = navController,
                    startDestination = startRoute,
                ) {
                    composable(LinkDroidRoutes.HOME) {
                        LinkDroidHomeScreen(
                            uiState = uiState,
                            onOpenSettings = {
                                navController.navigate(LinkDroidRoutes.SETTINGS) {
                                    launchSingleTop = true
                                }
                            },
                            onStartScreenProjection = vm::startScreenSharingWithProjection,
                            onStopSession = vm::stopCompanionSession,
                            onRefresh = vm::refreshDeviceAndPermissions,
                            debugStateOverride = debugHomeState,
                        )
                    }
                    composable(LinkDroidRoutes.SETTINGS) {
                        SettingsScreen(
                            uiState = uiState,
                            onSetTheme = vm::setTheme,
                            onBack = { navController.popBackStack() },
                        )
                    }
                }
            }
        }
    }
}
