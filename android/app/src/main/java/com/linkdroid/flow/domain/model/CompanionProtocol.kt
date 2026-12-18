package com.linkdroid.flow.domain.model

import kotlinx.serialization.Serializable

@Serializable
data class CompanionRequest(
    val type: String,
    val protocolVersion: Int = 1,
    val desktopVersion: String? = null,
)

@Serializable
data class CompanionStatusResponse(
    val type: String = "status",
    val protocolVersion: Int = 1,
    val packageId: String = "com.linkdroid.flow",
    val appVersion: String,
    val manufacturer: String,
    val model: String,
    val androidVersion: String,
    val sdkInt: Int,
    val adbEnabled: Boolean,
    val sessionActive: Boolean,
    val displayWidth: Int,
    val displayHeight: Int,
    val refreshRateHz: Int,
    val supportsH264: Boolean,
    val supportsHevc: Boolean,
)
