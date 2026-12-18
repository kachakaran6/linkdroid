# BUGS — Defect and Regression Ledger

Use this file as a factual ledger. Do not enter speculative defects as confirmed bugs.

| ID | Date | Area | Description | Reproduction | Expected | Actual | Status | Fix / commit |
|---|---|---|---|---|---|---|---|---|
| DF-000 | 2026-12-18 | Template | No confirmed implementation defects recorded yet | N/A | Track verified issues here | N/A | Informational | N/A |
| BUG-001 | 2026-12-18 | Native Build / Environment | Rust `cargo test` failed to link on local Windows machine due to missing `kernel32.lib` | Run `cargo test --manifest-path src-tauri/Cargo.toml` with VS 2022 `vcvars64.bat` | Compiles and runs Rust unit tests | `LINK : fatal error LNK1181: cannot open input file 'kernel32.lib'` (only Windows Kits 8.1 present) | Resolved | Switched `D:\linkdroid` toolchain override to `stable-x86_64-pc-windows-gnu` + 64-bit WinLibs MinGW-w64 and removed `cdylib` from `Cargo.toml` |
