package com.linkdroid.flow.core.designsystem

import com.linkdroid.flow.ui.theme.LdDark
import com.linkdroid.flow.ui.theme.LdLight

object LinkDroidColors {
    // Light
    val LightBackground = LdLight.bg
    val LightSurface = LdLight.surface
    val LightElevated = LdLight.elevated
    val LightTextPrimary = LdLight.text
    val LightTextSecondary = LdLight.textMuted
    val LightBorder = LdLight.border
    val LightAccent = LdLight.accent

    // Dark
    val DarkBackground = LdDark.bg
    val DarkSurface = LdDark.surface
    val DarkElevated = LdDark.elevated
    val DarkTextPrimary = LdDark.text
    val DarkTextSecondary = LdDark.textMuted
    val DarkBorder = LdDark.border
    val DarkAccent = LdDark.accent

    // Semantic (light defaults; prefer LocalLdColors.current for theme-aware values)
    val Success = LdLight.success
    val Warning = LdLight.warning
    val Danger = LdLight.danger
}
