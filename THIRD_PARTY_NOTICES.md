# Third-Party Notices

This file lists direct dependencies of LinkDroid (`v0.2.0`) and their verified licenses from `package-lock.json`, `Cargo.lock` / `Cargo.toml`, and `android/gradle/libs.versions.toml`.

## Desktop (npm — verified from `package-lock.json`)
| Package | Version | License |
|---|---|---|
| `@tauri-apps/api` | 2.13.0 | Apache-2.0 OR MIT |
| `@tauri-apps/plugin-dialog` | 2.9.0 | MIT OR Apache-2.0 |
| `@tauri-apps/plugin-opener` | 2.7.3 | MIT OR Apache-2.0 |
| `clsx` | 2.1.1 | MIT |
| `lucide-react` | 0.511.0 | ISC |
| `react` | 19.3.1 | MIT |
| `react-dom` | 19.3.1 | MIT |
| `tailwind-merge` | 3.7.3 | MIT |
| `zustand` | 5.1.0 | MIT |

## Desktop Native (Rust — `src-tauri/Cargo.toml`)
| Crate | Version Spec | License | Status |
|---|---|---|---|
| `tauri` | 2 | Apache-2.0 OR MIT | Known standard license (not machine-read from Cargo registry metadata in this session) |
| `tauri-plugin-dialog` | 2 | Apache-2.0 OR MIT | Known standard license (unverified locally) |
| `tauri-plugin-opener` | 2 | Apache-2.0 OR MIT | Known standard license (unverified locally) |
| `serde` | 1 | MIT OR Apache-2.0 | Known standard license (unverified locally) |
| `serde_json` | 1 | MIT OR Apache-2.0 | Known standard license (unverified locally) |
| `chrono` | 0.4 | MIT OR Apache-2.0 | Known standard license (unverified locally) |

## Android (Gradle — `android/gradle/libs.versions.toml`)
| Library | Version | License | Status |
|---|---|---|---|
| `androidx.core:core-ktx` | 1.16.0 | Apache-2.0 | Unverified offline |
| `androidx.lifecycle:*` | 2.8.7 | Apache-2.0 | Unverified offline |
| `androidx.activity:activity-compose` | 1.10.1 | Apache-2.0 | Unverified offline |
| `androidx.compose:compose-bom` | 2025.04.01 | Apache-2.0 | Unverified offline |
| `androidx.navigation:navigation-compose` | 2.8.9 | Apache-2.0 | Unverified offline |
| `androidx.datastore:datastore-preferences` | 1.1.4 | Apache-2.0 | Unverified offline |
| `org.jetbrains.kotlinx:kotlinx-coroutines-android` | 1.10.1 | Apache-2.0 | Unverified offline |
| `org.jetbrains.kotlinx:kotlinx-serialization-json` | 1.8.0 | Apache-2.0 | Unverified offline |
| `junit:junit` | 4.13.2 | EPL-1.0 | Unverified offline (test only) |

> **Note:** Transitive dependencies across npm, Cargo, and Gradle are not enumerated individually here; run `cargo license` / Gradle license report plugin if a full transitive SBOM is required for distribution.
