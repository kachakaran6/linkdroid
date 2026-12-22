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
import com.linkdroid.flow.ui.theme.LdDark
import com.linkdroid.flow.ui.theme.LdLight
import com.linkdroid.flow.ui.theme.LinkDroidTheme as TokenLinkDroidTheme
import com.linkdroid.flow.ui.theme.LocalLdColors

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
    primary = LdDark.accent,
    onPrimary = LdDark.onAccent,
    background = LdDark.bg,
    onBackground = LdDark.text,
    surface = LdDark.surface,
    onSurface = LdDark.text,
    surfaceVariant = LdDark.elevated,
    onSurfaceVariant = LdDark.textMuted,
    outline = LdDark.border,
    error = LdDark.danger,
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

    TokenLinkDroidTheme(darkTheme = darkTheme) {
        val c = LocalLdColors.current
        val extended = LinkDroidExtendedColors(
            border = c.border,
            elevatedSurface = c.elevated,
            textSecondary = c.textMuted,
            success = c.success,
            warning = c.warning,
            danger = c.danger,
        )

        CompositionLocalProvider(LocalLinkDroidColors provides extended) {
            MaterialTheme(
                colorScheme = MaterialTheme.colorScheme,
                typography = LinkDroidTypography,
                shapes = MaterialTheme.shapes,
                content = content,
            )
        }
    }
}
