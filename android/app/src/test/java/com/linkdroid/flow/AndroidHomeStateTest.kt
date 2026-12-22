package com.linkdroid.flow

import com.linkdroid.flow.feature.home.AndroidHomeSignals
import com.linkdroid.flow.feature.home.AndroidHomeState
import com.linkdroid.flow.feature.home.checklistFor
import com.linkdroid.flow.feature.home.deriveAndroidHomeState
import com.linkdroid.flow.feature.home.formatElapsedMmSs
import com.linkdroid.flow.ui.components.ChecklistStatus
import org.junit.Assert.assertEquals
import org.junit.Test

class AndroidHomeStateTest {

    @Test
    fun derivesAllFiveStatesAccurately() {
        assertEquals(
            AndroidHomeState.NeedsDebugging,
            deriveAndroidHomeState(
                AndroidHomeSignals(
                    adbEnabled = false,
                    usbConnected = true,
                    companionConnected = false,
                    serviceRunning = false,
                ),
            ),
        )
        assertEquals(
            AndroidHomeState.NoCable,
            deriveAndroidHomeState(
                AndroidHomeSignals(
                    adbEnabled = true,
                    usbConnected = false,
                    companionConnected = false,
                    serviceRunning = false,
                ),
            ),
        )
        assertEquals(
            AndroidHomeState.Waiting,
            deriveAndroidHomeState(
                AndroidHomeSignals(
                    adbEnabled = true,
                    usbConnected = true,
                    companionConnected = false,
                    serviceRunning = false,
                ),
            ),
        )
        assertEquals(
            AndroidHomeState.Ready,
            deriveAndroidHomeState(
                AndroidHomeSignals(
                    adbEnabled = true,
                    usbConnected = true,
                    companionConnected = true,
                    serviceRunning = false,
                ),
            ),
        )
        assertEquals(
            AndroidHomeState.Sharing,
            deriveAndroidHomeState(
                AndroidHomeSignals(
                    adbEnabled = true,
                    usbConnected = true,
                    companionConnected = true,
                    serviceRunning = true,
                ),
            ),
        )
    }

    @Test
    fun sharingAlwaysTakesPrecedence() {
        assertEquals(
            AndroidHomeState.Sharing,
            deriveAndroidHomeState(
                AndroidHomeSignals(
                    adbEnabled = false,
                    usbConnected = false,
                    companionConnected = false,
                    serviceRunning = true,
                ),
            ),
        )
    }

    @Test
    fun checklistReflectsEachState() {
        assertEquals(
            listOf(ChecklistStatus.PENDING, ChecklistStatus.ACTIVE, ChecklistStatus.PENDING),
            checklistFor(AndroidHomeState.NeedsDebugging).map { it.status },
        )
        assertEquals(
            listOf(ChecklistStatus.ACTIVE, ChecklistStatus.DONE, ChecklistStatus.PENDING),
            checklistFor(AndroidHomeState.NoCable).map { it.status },
        )
        assertEquals(
            listOf(ChecklistStatus.DONE, ChecklistStatus.DONE, ChecklistStatus.ACTIVE),
            checklistFor(AndroidHomeState.Waiting).map { it.status },
        )
        assertEquals(
            listOf(ChecklistStatus.DONE, ChecklistStatus.DONE, ChecklistStatus.DONE),
            checklistFor(AndroidHomeState.Ready).map { it.status },
        )
        assertEquals(
            listOf(ChecklistStatus.DONE, ChecklistStatus.DONE, ChecklistStatus.DONE),
            checklistFor(AndroidHomeState.Sharing).map { it.status },
        )
    }

    @Test
    fun formatsElapsedTimerWithLeadingZeroes() {
        assertEquals("00:00", formatElapsedMmSs(0))
        assertEquals("02:14", formatElapsedMmSs(134))
        assertEquals("00:00", formatElapsedMmSs(-5))
    }
}
