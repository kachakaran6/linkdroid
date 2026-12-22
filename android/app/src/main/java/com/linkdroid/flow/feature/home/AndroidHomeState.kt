package com.linkdroid.flow.feature.home

import com.linkdroid.flow.ui.components.ChecklistStatus

enum class AndroidHomeState {
    NeedsDebugging,
    NoCable,
    Waiting,
    Ready,
    Sharing,
}

data class AndroidHomeSignals(
    val adbEnabled: Boolean,
    val usbConnected: Boolean,
    val companionConnected: Boolean,
    val serviceRunning: Boolean,
)

data class AndroidChecklistItem(
    val id: String,
    val status: ChecklistStatus,
)

/**
 * Pure derivation of the single adaptive Android Home screen state.
 * Order: active sharing always wins, then USB debugging, USB cable, companion readiness.
 */
fun deriveAndroidHomeState(signals: AndroidHomeSignals): AndroidHomeState {
    if (signals.serviceRunning) return AndroidHomeState.Sharing
    if (!signals.adbEnabled) return AndroidHomeState.NeedsDebugging
    if (!signals.usbConnected) return AndroidHomeState.NoCable
    if (signals.companionConnected) return AndroidHomeState.Ready
    return AndroidHomeState.Waiting
}

/**
 * Returns the 3 checklist row statuses (cable, debug, allowed) for a given state.
 */
fun checklistFor(state: AndroidHomeState): List<AndroidChecklistItem> {
    return when (state) {
        AndroidHomeState.NeedsDebugging -> listOf(
            AndroidChecklistItem("cable", ChecklistStatus.PENDING),
            AndroidChecklistItem("debug", ChecklistStatus.ACTIVE),
            AndroidChecklistItem("allowed", ChecklistStatus.PENDING),
        )
        AndroidHomeState.NoCable -> listOf(
            AndroidChecklistItem("cable", ChecklistStatus.ACTIVE),
            AndroidChecklistItem("debug", ChecklistStatus.DONE),
            AndroidChecklistItem("allowed", ChecklistStatus.PENDING),
        )
        AndroidHomeState.Waiting -> listOf(
            AndroidChecklistItem("cable", ChecklistStatus.DONE),
            AndroidChecklistItem("debug", ChecklistStatus.DONE),
            AndroidChecklistItem("allowed", ChecklistStatus.ACTIVE),
        )
        AndroidHomeState.Ready, AndroidHomeState.Sharing -> listOf(
            AndroidChecklistItem("cable", ChecklistStatus.DONE),
            AndroidChecklistItem("debug", ChecklistStatus.DONE),
            AndroidChecklistItem("allowed", ChecklistStatus.DONE),
        )
    }
}

fun formatElapsedMmSs(elapsedSeconds: Long): String {
    val safe = elapsedSeconds.coerceAtLeast(0L)
    val mins = safe / 60L
    val secs = safe % 60L
    return "%02d:%02d".format(mins, secs)
}
