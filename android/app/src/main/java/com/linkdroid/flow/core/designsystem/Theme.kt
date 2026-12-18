package com.linkdroid.flow.core.designsystem

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp
import com.linkdroid.flow.domain.model.ThemePreference

data class LinkDroidExtendedColors(
    val border: Color,
    val elevatedSurface: Color,
    val textSecondary: Color,
    val success: Color,
    val warning: Color,
    val danger: Color,
)

val LocalLinkDroidColors = staticCompositionLocalOf {
    LinkDroidExtendedColors(
        border = LinkDroidColors.LightBorder,
        elevatedSurface = LinkDroidColors.LightElevated,
        textSecondary = LinkDroidColors.LightTextSecondary,
        success = LinkDroidColors.Success,
        warning = LinkDroidColors.Warning,
        danger = LinkDroidColors.Danger,
    )
}

private val LightColorScheme = lightColorScheme(
    primary = LinkDroidColors.LightAccent,
    onPrimary = Color.White,
    background = LinkDroidColors.LightBackground,
    onBackground = LinkDroidColors.LightTextPrimary,
    surface = LinkDroidColors.LightSurface,
    onSurface = LinkDroidColors.LightTextPrimary,
    surfaceVariant = LinkDroidColors.LightBackground,
    onSurfaceVariant = LinkDroidColors.LightTextSecondary,
    outline = LinkDroidColors.LightBorder,
    error = LinkDroidColors.Danger,
    onError = Color.White,
)

private val DarkColorScheme = darkColorScheme(
    primary = LinkDroidColors.DarkAccent,
    onPrimary = Color(0xFF0B1220),
    background = LinkDroidColors.DarkBackground,
    onBackground = LinkDroidColors.DarkTextPrimary,
    surface = LinkDroidColors.DarkSurface,
    onSurface = LinkDroidColors.DarkTextPrimary,
    surfaceVariant = LinkDroidColors.DarkElevated,
    onSurfaceVariant = LinkDroidColors.DarkTextSecondary,
    outline = LinkDroidColors.DarkBorder,
    error = LinkDroidColors.Danger,
    onError = Color.White,
)

private val LinkDroidTypography = Typography(
    headlineSmall = TextStyle(
        fontSize = 20.sp,
        lineHeight = 28.sp,
        fontWeight = FontWeight.SemiBold,
        letterSpacing = (-0.3).sp,
    ),
    titleMedium = TextStyle(
        fontSize = 15.sp,
        lineHeight = 22.sp,
        fontWeight = FontWeight.SemiBold,
    ),
    bodyMedium = TextStyle(
        fontSize = 14.sp,
        lineHeight = 20.sp,
        fontWeight = FontWeight.Normal,
    ),
    bodySmall = TextStyle(
        fontSize = 12.5.sp,
        lineHeight = 18.sp,
        fontWeight = FontWeight.Normal,
    ),
    labelMedium = TextStyle(
        fontSize = 12.sp,
        lineHeight = 16.sp,
        fontWeight = FontWeight.Medium,
    ),
)

@Composable
fun LinkDroidTheme(
    themePreference: ThemePreference = ThemePreference.SYSTEM,
    content: @Composable () -> Unit,
) {
    val darkTheme = when (themePreference) {
        ThemePreference.LIGHT -> false
        ThemePreference.DARK -> true
        ThemePreference.SYSTEM -> isSystemInDarkTheme()
    }

    val colorScheme = if (darkTheme) DarkColorScheme else LightColorScheme
    val extended = if (darkTheme) {
        LinkDroidExtendedColors(
            border = LinkDroidColors.DarkBorder,
            elevatedSurface = LinkDroidColors.DarkElevated,
            textSecondary = LinkDroidColors.DarkTextSecondary,
            success = LinkDroidColors.Success,
            warning = LinkDroidColors.Warning,
            danger = LinkDroidColors.Danger,
        )
    } else {
        LinkDroidExtendedColors(
            border = LinkDroidColors.LightBorder,
            elevatedSurface = LinkDroidColors.LightElevated,
            textSecondary = LinkDroidColors.LightTextSecondary,
            success = LinkDroidColors.Success,
            warning = LinkDroidColors.Warning,
            danger = LinkDroidColors.Danger,
        )
    }

    CompositionLocalProvider(LocalLinkDroidColors provides extended) {
        MaterialTheme(
            colorScheme = colorScheme,
            typography = LinkDroidTypography,
            content = content,
        )
    }
}
