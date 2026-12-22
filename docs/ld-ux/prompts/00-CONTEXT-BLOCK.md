# Paste this at the top of every UI prompt

```
PROJECT: LinkDroid. Desktop = Tauri 2 + Rust + React 19 + TS + Vite 7 + Tailwind v4 + Zustand (com.samyukt.linkdroid).
Android = Kotlin 2.1.20 + Jetpack Compose + Material 3 (com.linkdroid.flow). First-party streaming over ADB; there is no scrcpy.
Repo: D:\linkdroid. Local-first: no cloud, no telemetry.

READ FIRST: UI-UX-MASTER-SPEC.md, COPY-DECK.md, design-tokens/tokens.json (+ tokens.css or android/LinkDroidTheme.kt).

HARD RULES
1. Visual/UX work only. Do NOT change streaming, ADB, MediaProjection, input, or recording logic unless the task says so.
2. Colors come ONLY from tokens. Zero hex values in components.
3. Every user-facing string comes from COPY-DECK.md.
4. No new dependencies. If you think one is needed, stop and propose it with the official link.
5. One task per prompt. Targeted diffs, not whole-file rewrites.
6. Existing tests must keep passing. Add tests for new state logic.
7. Never invent APIs or file paths: inspect the repo first and tell me what you found.
8. Finish with: files changed, commands to run, screenshots needed (light + dark), and any risk.
```
