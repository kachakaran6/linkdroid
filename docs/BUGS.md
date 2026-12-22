# BUGS — Defect and Regression Ledger

Use this file as a factual ledger. Do not enter speculative defects as confirmed bugs.

| ID | Date | Area | Description | Reproduction | Expected | Actual | Status | Fix / commit |
|---|---|---|---|---|---|---|---|---|
| DF-000 | 2026-12-18 | Template | No confirmed implementation defects recorded yet | N/A | Track verified issues here | N/A | Informational | N/A |
| BUG-001 | 2026-12-18 | Native Build / Environment | Rust `cargo test` failed to link on local Windows machine due to missing `kernel32.lib` | Run `cargo test --manifest-path src-tauri/Cargo.toml` with VS 2022 `vcvars64.bat` | Compiles and runs Rust unit tests | `LINK : fatal error LNK1181: cannot open input file 'kernel32.lib'` (only Windows Kits 8.1 present) | Resolved | Switched `D:\linkdroid` toolchain override to `stable-x86_64-pc-windows-gnu` + 64-bit WinLibs MinGW-w64 and removed `cdylib` from `Cargo.toml` |
| BUG-002 | 2026-12-19 | Native Build / Environment | `windres` picked up 32-bit `C:\MinGW\bin\windres.exe` when `build.rs` re-ran after `tauri.conf.json` edits | Modify `tauri.conf.json` and run `cargo test` with default PATH | Compiles Windows resource file cleanly | `windres: Can't detect target endianness and architecture.` | Workaround documented | Prepend WinLibs 64-bit `mingw64\bin` to `PATH` before `cargo test` / `npm run tauri build` |
| BUG-003 | 2026-12-19 | Android UI | Dark-mode titles on `LinkDroidCard`/`GlassCard` rendered black after migrating from `Surface` to `Modifier.ldGlass()` | Open Android Home in dark mode | Titles render in `#F3F4F6` (`LdDark.text`) | Black text on dark glass | Resolved | Added `CompositionLocalProvider(LocalContentColor provides c.text)` in `MainActivity.kt`, `LdComponents.kt`, and `Components.kt` (`223ec4e`) |
| BUG-004 | 2026-12-19 | Desktop CSS | Nested `[data-theme="dark"]` on `PhoneStage` did not trigger dark tokens in light mode | Open Live view in light mode | `PhoneStage` stays dark-surfaced | Rendered light-surfaced | Resolved | Added `[data-theme="dark"]` selector alongside `:root[data-theme="dark"]` in `src/styles/tokens.css` (`488f93b`) |
