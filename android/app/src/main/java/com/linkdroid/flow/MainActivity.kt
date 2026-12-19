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
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.ArrowBack
import androidx.compose.material.icons.outlined.Devices
import androidx.compose.material.icons.outlined.History
import androidx.compose.material.icons.outlined.Home
import androidx.compose.material.icons.outlined.Settings
import androidx.compose.material.icons.outlined.Usb
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LocalContentColor
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.runtime.Composable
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
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import com.linkdroid.flow.core.designsystem.LinkDroidTheme
import com.linkdroid.flow.ui.theme.LdBackdrop
import com.linkdroid.flow.ui.theme.LocalLdColors
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.graphics.Color
import com.linkdroid.flow.core.navigation.LinkDroidRoutes
import com.linkdroid.flow.feature.connection.ConnectWindowsScreen
import com.linkdroid.flow.feature.deviceinfo.DeviceInfoScreen
import com.linkdroid.flow.feature.home.HomeDashboardScreen
import com.linkdroid.flow.feature.onboarding.OnboardingScreen
import com.linkdroid.flow.feature.permissions.PermissionsScreen
import com.linkdroid.flow.feature.privacy.PrivacyScreen
import com.linkdroid.flow.feature.screensharing.ScreenSharingScreen
import com.linkdroid.flow.feature.sessions.SessionsScreen
import com.linkdroid.flow.feature.settings.SettingsScreen

class MainActivity : ComponentActivity() {
    private var autoRequestCapture by mutableStateOf(false)

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        autoRequestCapture = intent?.getBooleanExtra(EXTRA_AUTO_REQUEST_CAPTURE, false) == true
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
                LinkDroidAppShell(vm = vm, uiState = uiState)
            }
        }
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        if (intent.getBooleanExtra(EXTRA_AUTO_REQUEST_CAPTURE, false)) {
            autoRequestCapture = true
        }
    }

    companion object {
        const val EXTRA_AUTO_REQUEST_CAPTURE = "com.linkdroid.flow.extra.AUTO_REQUEST_CAPTURE"
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun LinkDroidAppShell(
    vm: MainViewModel,
    uiState: LinkDroidUiState,
) {
    val navController = rememberNavController()
    val backStack by navController.currentBackStackEntryAsState()
    val currentRoute = backStack?.destination?.route ?: LinkDroidRoutes.HOME

    val startDestination = if (uiState.preferences.onboardingCompleted) {
        LinkDroidRoutes.HOME
    } else {
        LinkDroidRoutes.ONBOARDING
    }

    val topLevelRoutes = setOf(
        LinkDroidRoutes.HOME,
        LinkDroidRoutes.CONNECTION,
        LinkDroidRoutes.SESSIONS,
        LinkDroidRoutes.DEVICE_INFO,
        LinkDroidRoutes.SETTINGS,
    )

    LdBackdrop {
    CompositionLocalProvider(LocalContentColor provides LocalLdColors.current.text) {
    Scaffold(
        containerColor = Color.Transparent,
        contentColor = LocalLdColors.current.text,
        topBar = {
            if (currentRoute != LinkDroidRoutes.ONBOARDING && currentRoute !in topLevelRoutes) {
                TopAppBar(
                    title = { Text("LinkDroid") },
                    navigationIcon = {
                        IconButton(onClick = { navController.popBackStack() }) {
                            Icon(
                                imageVector = Icons.AutoMirrored.Outlined.ArrowBack,
                                contentDescription = "Back",
                            )
                        }
                    },
                )
            }
        },
        bottomBar = {
            if (currentRoute != LinkDroidRoutes.ONBOARDING) {
                NavigationBar {
                    NavigationBarItem(
                        selected = currentRoute == LinkDroidRoutes.HOME,
                        onClick = { navController.navigate(LinkDroidRoutes.HOME) { launchSingleTop = true } },
                        icon = { Icon(Icons.Outlined.Home, contentDescription = "Home") },
                        label = { Text("Home") },
                    )
                    NavigationBarItem(
                        selected = currentRoute == LinkDroidRoutes.CONNECTION,
                        onClick = { navController.navigate(LinkDroidRoutes.CONNECTION) { launchSingleTop = true } },
                        icon = { Icon(Icons.Outlined.Usb, contentDescription = "Connect") },
                        label = { Text("Connect") },
                    )
                    NavigationBarItem(
                        selected = currentRoute == LinkDroidRoutes.SESSIONS,
                        onClick = { navController.navigate(LinkDroidRoutes.SESSIONS) { launchSingleTop = true } },
                        icon = { Icon(Icons.Outlined.History, contentDescription = "Sessions") },
                        label = { Text("Sessions") },
                    )
                    NavigationBarItem(
                        selected = currentRoute == LinkDroidRoutes.DEVICE_INFO,
                        onClick = { navController.navigate(LinkDroidRoutes.DEVICE_INFO) { launchSingleTop = true } },
                        icon = { Icon(Icons.Outlined.Devices, contentDescription = "Device") },
                        label = { Text("Device") },
                    )
                    NavigationBarItem(
                        selected = currentRoute == LinkDroidRoutes.SETTINGS,
                        onClick = { navController.navigate(LinkDroidRoutes.SETTINGS) { launchSingleTop = true } },
                        icon = { Icon(Icons.Outlined.Settings, contentDescription = "Settings") },
                        label = { Text("Settings") },
                    )
                }
            }
        },
    ) { innerPadding ->
        NavHost(
            navController = navController,
            startDestination = startDestination,
            modifier = Modifier.padding(innerPadding),
        ) {
            composable(LinkDroidRoutes.ONBOARDING) {
                OnboardingScreen(
                    onGetStarted = {
                        vm.completeOnboarding()
                        navController.navigate(LinkDroidRoutes.HOME) {
                            popUpTo(LinkDroidRoutes.ONBOARDING) { inclusive = true }
                        }
                    },
                )
            }
            composable(LinkDroidRoutes.HOME) {
                HomeDashboardScreen(
                    uiState = uiState,
                    onStartSession = vm::startCompanionSession,
                    onStopSession = vm::stopCompanionSession,
                    onRefresh = vm::refreshDeviceAndPermissions,
                    onNavigate = { route -> navController.navigate(route) },
                )
            }
            composable(LinkDroidRoutes.CONNECTION) {
                ConnectWindowsScreen(
                    uiState = uiState,
                    onRefresh = vm::refreshDeviceAndPermissions,
                )
            }
            composable(LinkDroidRoutes.SCREEN_SHARING) {
                ScreenSharingScreen(
                    uiState = uiState,
                    onStartScreenProjection = vm::startScreenSharingWithProjection,
                    onStopSession = vm::stopCompanionSession,
                )
            }
            composable(LinkDroidRoutes.PERMISSIONS) {
                PermissionsScreen(
                    uiState = uiState,
                    onRefresh = vm::refreshDeviceAndPermissions,
                )
            }
            composable(LinkDroidRoutes.SESSIONS) {
                SessionsScreen(
                    uiState = uiState,
                    onStartSession = vm::startCompanionSession,
                    onStopSession = vm::stopCompanionSession,
                    onClearHistory = vm::clearSessionHistory,
                )
            }
            composable(LinkDroidRoutes.DEVICE_INFO) {
                DeviceInfoScreen(
                    uiState = uiState,
                    onRefresh = vm::refreshDeviceAndPermissions,
                )
            }
            composable(LinkDroidRoutes.PRIVACY) {
                PrivacyScreen(
                    uiState = uiState,
                    onClearHistory = vm::clearSessionHistory,
                )
            }
            composable(LinkDroidRoutes.SETTINGS) {
                SettingsScreen(
                    uiState = uiState,
                    onSetTheme = vm::setTheme,
                    onToggleNotifications = vm::setSessionNotifications,
                    onToggleKeepAwake = vm::setKeepScreenAwake,
                    onNavigate = { route -> navController.navigate(route) },
                )
            }
        }
    }
    }
    }
}
