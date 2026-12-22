package com.linkdroid.flow.ui.components

import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Check
import androidx.compose.material.icons.rounded.RadioButtonUnchecked
import androidx.compose.material3.Icon
import androidx.compose.material3.LocalContentColor
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.scale
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.linkdroid.flow.ui.theme.LdRadius
import com.linkdroid.flow.ui.theme.LdSpace
import com.linkdroid.flow.ui.theme.LocalLdColors
import com.linkdroid.flow.ui.theme.ldGlass

@Composable
fun PrimaryButton(
    text: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    containerColor: Color? = null,
    contentColor: Color? = null,
) {
    val c = LocalLdColors.current
    val haptic = LocalHapticFeedback.current
    val interactionSource = remember { MutableInteractionSource() }
    val pressed by interactionSource.collectIsPressedAsState()
    val scale by animateFloatAsState(
        targetValue = if (pressed && enabled) 0.98f else 1f,
        animationSpec = spring(
            dampingRatio = Spring.DampingRatioMediumBouncy,
            stiffness = Spring.StiffnessMedium,
        ),
        label = "primaryButtonScale",
    )

    val bg = containerColor ?: c.accent
    val fg = contentColor ?: c.onAccent
    val shape = RoundedCornerShape(LdRadius.button)

    Box(
        modifier = modifier
            .fillMaxWidth()
            .height(52.dp)
            .scale(scale)
            .alpha(if (enabled) 1f else 0.5f)
            .clip(shape)
            .background(bg)
            .clickable(
                enabled = enabled,
                role = Role.Button,
                interactionSource = interactionSource,
                indication = null,
                onClick = {
                    haptic.performHapticFeedback(HapticFeedbackType.TextHandleMove)
                    onClick()
                },
            )
            .padding(horizontal = LdSpace.s6),
        contentAlignment = Alignment.Center,
    ) {
        Text(
            text = text,
            style = MaterialTheme.typography.titleMedium,
            fontWeight = FontWeight.SemiBold,
            color = fg,
        )
    }
}

@Composable
fun TonalButton(
    text: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    tint: Color? = null,
) {
    val c = LocalLdColors.current
    val interactionSource = remember { MutableInteractionSource() }
    val pressed by interactionSource.collectIsPressedAsState()
    val scale by animateFloatAsState(
        targetValue = if (pressed && enabled) 0.98f else 1f,
        animationSpec = spring(
            dampingRatio = Spring.DampingRatioMediumBouncy,
            stiffness = Spring.StiffnessMedium,
        ),
        label = "tonalButtonScale",
    )

    val accent = tint ?: c.accent
    val shape = RoundedCornerShape(LdRadius.button)

    Box(
        modifier = modifier
            .height(48.dp)
            .scale(scale)
            .alpha(if (enabled) 1f else 0.5f)
            .clip(shape)
            .background(accent.copy(alpha = 0.12f))
            .clickable(
                enabled = enabled,
                role = Role.Button,
                interactionSource = interactionSource,
                indication = null,
                onClick = onClick,
            )
            .padding(horizontal = LdSpace.s4),
        contentAlignment = Alignment.Center,
    ) {
        Text(
            text = text,
            style = MaterialTheme.typography.bodyMedium,
            fontWeight = FontWeight.SemiBold,
            color = accent,
        )
    }
}

@Composable
fun StatusPill(
    label: String,
    color: Color,
    modifier: Modifier = Modifier,
) {
    Row(
        modifier = modifier
            .clip(CircleShape)
            .background(color.copy(alpha = 0.14f))
            .padding(horizontal = 10.dp, vertical = 4.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Box(
            modifier = Modifier
                .size(6.dp)
                .clip(CircleShape)
                .background(color),
        )
        Spacer(modifier = Modifier.width(6.dp))
        Text(
            text = label,
            style = MaterialTheme.typography.labelMedium,
            fontWeight = FontWeight.Medium,
            color = color,
        )
    }
}

@Composable
fun GlassCard(
    modifier: Modifier = Modifier,
    strong: Boolean = false,
    content: @Composable ColumnScope.() -> Unit,
) {
    val c = LocalLdColors.current
    val shape = RoundedCornerShape(LdRadius.card)
    CompositionLocalProvider(LocalContentColor provides c.text) {
        Column(
            modifier = modifier
                .fillMaxWidth()
                .ldGlass(shape = shape, strong = strong)
                .padding(LdSpace.s4),
            verticalArrangement = Arrangement.spacedBy(LdSpace.s2),
            content = content,
        )
    }
}

enum class ChecklistStatus { DONE, ACTIVE, PENDING }

@Composable
fun ChecklistRow(
    label: String,
    status: ChecklistStatus,
    modifier: Modifier = Modifier,
    hint: String? = null,
) {
    val c = LocalLdColors.current
    Row(
        modifier = modifier
            .fillMaxWidth()
            .heightIn(min = 48.dp)
            .padding(horizontal = LdSpace.s2, vertical = LdSpace.s1),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween,
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(LdSpace.s3),
        ) {
            when (status) {
                ChecklistStatus.DONE -> {
                    Box(
                        modifier = Modifier
                            .size(22.dp)
                            .clip(CircleShape)
                            .background(c.success.copy(alpha = 0.16f)),
                        contentAlignment = Alignment.Center,
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.Check,
                            contentDescription = "Done",
                            tint = c.success,
                            modifier = Modifier.size(14.dp),
                        )
                    }
                }
                ChecklistStatus.ACTIVE -> {
                    Box(
                        modifier = Modifier.size(22.dp),
                        contentAlignment = Alignment.Center,
                    ) {
                        Box(
                            modifier = Modifier
                                .size(10.dp)
                                .clip(CircleShape)
                                .background(c.accent),
                        )
                    }
                }
                ChecklistStatus.PENDING -> {
                    Icon(
                        imageVector = Icons.Rounded.RadioButtonUnchecked,
                        contentDescription = "Pending",
                        tint = c.textMuted.copy(alpha = 0.55f),
                        modifier = Modifier.size(22.dp),
                    )
                }
            }

            Text(
                text = label,
                style = MaterialTheme.typography.bodyMedium,
                fontWeight = if (status == ChecklistStatus.ACTIVE) FontWeight.SemiBold else FontWeight.Normal,
                color = if (status == ChecklistStatus.PENDING) c.textMuted else c.text,
            )
        }

        if (hint != null) {
            Text(
                text = hint,
                style = MaterialTheme.typography.labelMedium,
                color = c.textMuted,
            )
        }
    }
}

enum class StatusRingState { IDLE, WAITING, READY, SHARING }

@Composable
fun StatusRing(
    state: StatusRingState,
    modifier: Modifier = Modifier,
    content: @Composable () -> Unit,
) {
    val c = LocalLdColors.current
    val pulseTransition = rememberInfiniteTransition(label = "statusRingPulse")
    val pulseAlpha by pulseTransition.animateFloat(
        initialValue = 1f,
        targetValue = 0.55f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 1200),
            repeatMode = RepeatMode.Reverse,
        ),
        label = "statusRingAlpha",
    )

    val outerAlpha = if (state == StatusRingState.WAITING) pulseAlpha else 1f
    val innerTint = when (state) {
        StatusRingState.READY -> c.accent.copy(alpha = 0.22f)
        StatusRingState.SHARING -> c.danger.copy(alpha = 0.22f)
        else -> c.text.copy(alpha = 0.06f)
    }

    Box(
        modifier = modifier
            .size(160.dp)
            .alpha(outerAlpha)
            .ldGlass(shape = CircleShape),
        contentAlignment = Alignment.Center,
    ) {
        Box(
            modifier = Modifier
                .size(96.dp)
                .clip(CircleShape)
                .background(innerTint),
            contentAlignment = Alignment.Center,
        ) {
            content()
        }
    }
}

@Composable
fun Sheet(
    modifier: Modifier = Modifier,
    content: @Composable ColumnScope.() -> Unit,
) {
    val c = LocalLdColors.current
    val shape = RoundedCornerShape(topStart = LdRadius.sheet, topEnd = LdRadius.sheet)
    Column(
        modifier = modifier
            .fillMaxWidth()
            .ldGlass(shape = shape, strong = true)
            .padding(horizontal = LdSpace.s5, vertical = LdSpace.s3),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Box(
            modifier = Modifier
                .width(36.dp)
                .height(4.dp)
                .clip(CircleShape)
                .background(c.textMuted.copy(alpha = 0.35f)),
        )
        Spacer(modifier = Modifier.height(LdSpace.s4))
        Column(
            modifier = Modifier.fillMaxWidth(),
            verticalArrangement = Arrangement.spacedBy(LdSpace.s3),
            content = content,
        )
    }
}
