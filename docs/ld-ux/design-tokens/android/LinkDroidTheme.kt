package com.linkdroid.flow.ui.theme

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.unit.dp

/** Mirrors design-tokens/tokens.json. Never hard-code colors elsewhere. */
@Immutable
data class LdColors(
    val bg: Color, val surface: Color, val elevated: Color,
    val text: Color, val textMuted: Color, val border: Color,
    val accent: Color, val onAccent: Color,
    val success: Color, val warning: Color, val danger: Color,
    val glassFill: Color, val glassFillStrong: Color,
    val glassStroke: Color, val glassHighlight: Color,
    val isDark: Boolean,
)

val LdLight = LdColors(
    bg = Color(0xFFF6F7F9), surface = Color(0xFFFFFFFF), elevated = Color(0xFFFFFFFF),
    text = Color(0xFF171A21), textMuted = Color(0xFF687080), border = Color(0xFFE4E7EC),
    accent = Color(0xFF356AE6), onAccent = Color(0xFFFFFFFF),
    success = Color(0xFF16845B), warning = Color(0xFFA96B12), danger = Color(0xFFC43D4B),
    glassFill = Color(0xA8FFFFFF), glassFillStrong = Color(0xD1FFFFFF),
    glassStroke = Color(0xB3FFFFFF), glassHighlight = Color(0x8CFFFFFF),
    isDark = false,
)

val LdDark = LdColors(
    bg = Color(0xFF111318), surface = Color(0xFF1A1D24), elevated = Color(0xFF222630),
    text = Color(0xFFF3F4F6), textMuted = Color(0xFFA1A8B5), border = Color(0xFF303642),
    accent = Color(0xFF7C9EFF), onAccent = Color(0xFF0B1020),
    success = Color(0xFF43B987), warning = Color(0xFFE7B45B), danger = Color(0xFFF0717C),
    glassFill = Color(0x9E222630), glassFillStrong = Color(0xCC222630),
    glassStroke = Color(0x1AFFFFFF), glassHighlight = Color(0x14FFFFFF),
    isDark = true,
)

val LocalLdColors = staticCompositionLocalOf { LdLight }

object LdSpace { val s1 = 4.dp; val s2 = 8.dp; val s3 = 12.dp; val s4 = 16.dp; val s5 = 20.dp; val s6 = 24.dp; val s8 = 32.dp }
object LdRadius { val control = 8.dp; val button = 12.dp; val card = 16.dp; val sheet = 24.dp }

@Composable
fun LinkDroidTheme(darkTheme: Boolean = isSystemInDarkTheme(), content: @Composable () -> Unit) {
    val c = if (darkTheme) LdDark else LdLight
    val scheme = if (darkTheme) {
        darkColorScheme(
            primary = c.accent, onPrimary = c.onAccent,
            background = c.bg, onBackground = c.text,
            surface = c.surface, onSurface = c.text,
            surfaceVariant = c.elevated, onSurfaceVariant = c.textMuted,
            outline = c.border, error = c.danger,
        )
    } else {
        lightColorScheme(
            primary = c.accent, onPrimary = c.onAccent,
            background = c.bg, onBackground = c.text,
            surface = c.surface, onSurface = c.text,
            surfaceVariant = c.elevated, onSurfaceVariant = c.textMuted,
            outline = c.border, error = c.danger,
        )
    }
    val shapes = Shapes(
        extraSmall = RoundedCornerShape(LdRadius.control),
        small = RoundedCornerShape(LdRadius.button),
        medium = RoundedCornerShape(LdRadius.card),
        large = RoundedCornerShape(LdRadius.sheet),
    )
    CompositionLocalProvider(LocalLdColors provides c) {
        MaterialTheme(colorScheme = scheme, shapes = shapes, content = content)
    }
}

/**
 * Glass = translucent fill + top highlight + hairline border.
 * This is NOT backdrop blur (Compose can't cheaply blur what is behind a view on most devices).
 * It looks right when the screen uses LdBackdrop() behind it.
 */
@Composable
fun Modifier.ldGlass(shape: Shape = RoundedCornerShape(LdRadius.card), strong: Boolean = false): Modifier {
    val c = LocalLdColors.current
    return this
        .clip(shape)
        .background(if (strong) c.glassFillStrong else c.glassFill)
        .background(Brush.verticalGradient(listOf(c.glassHighlight, Color.Transparent), endY = 120f))
        .border(1.dp, c.glassStroke, shape)
}

/** Soft accent-tinted glows that give glass something to sit on. Put at the root of every screen. */
@Composable
fun LdBackdrop(modifier: Modifier = Modifier, content: @Composable () -> Unit) {
    val c = LocalLdColors.current
    val glowA = c.accent.copy(alpha = if (c.isDark) 0.16f else 0.14f)
    val glowB = c.accent.copy(alpha = if (c.isDark) 0.10f else 0.08f)
    Box(
        modifier
            .fillMaxSize()
            .background(c.bg)
            .background(Brush.radialGradient(listOf(glowA, Color.Transparent), center = Offset(150f, 0f), radius = 900f))
            .background(Brush.radialGradient(listOf(glowB, Color.Transparent), center = Offset(1100f, 400f), radius = 700f)),
    ) { content() }
}
