# CHECKLIST — Definition of Done and Verification

A task is not complete because the code looks plausible. It is complete only after the relevant checks pass.

## Before coding
- [ ] Read required project instructions.
- [ ] Confirm current branch and clean/known Git status.
- [ ] Inspect relevant source and tests.
- [ ] Select one atomic roadmap task.
- [ ] List expected files and acceptance criteria.
- [ ] Confirm no constraint or dependency violation.

## Every code change
- [ ] TypeScript/Rust types are explicit and correct.
- [ ] Error states are handled and visible.
- [ ] No secrets, screen content, or private device data are logged.
- [ ] No unrelated files changed.
- [ ] No unapproved dependency added.
- [ ] Accessibility: keyboard focus, labels, contrast and tooltips.
- [ ] Tests added or updated for changed behavior.
- [ ] Documentation updated if behavior or interfaces changed.

## Frontend checks (when applicable)
- [ ] Install using the repository's existing package manager and lockfile.
- [ ] Lint passes.
- [ ] Type-check passes.
- [ ] Unit tests pass.
- [ ] Production build passes.
- [ ] UI manually checked at common Windows scaling levels.

## Native / device checks (when applicable)
- [ ] Rust/native formatting and lint checks pass.
- [ ] Unit tests pass.
- [ ] ADB missing state handled.
- [ ] No-device state handled.
- [ ] Unauthorized-device state handled.
- [ ] Device disconnect during stream handled.
- [ ] Device rotation handled.
- [ ] Reconnect handled.
- [ ] Long-session stability checked.
- [ ] Real Android device and Windows version recorded.

## Release acceptance gates
- [ ] Installer installs and uninstalls cleanly.
- [ ] App launches on a clean Windows test machine.
- [ ] USB debugging setup instructions are accurate.
- [ ] Live mirroring works on the supported device matrix.
- [ ] Window controls work: resize, minimize, maximize, restore, always-on-top.
- [ ] Mouse and keyboard controls work if advertised.
- [ ] Meeting-mode share workflow tested with target conferencing apps.
- [ ] Recording and screenshots save to the expected local location.
- [ ] Recording state is visible and user-initiated.
- [ ] Privacy limitations are disclosed.
- [ ] Dependency licenses and notices are included.
- [ ] Release notes list tested devices, limitations and known issues.

## Evidence required in PR
- [ ] Commands run, with actual pass/fail result.
- [ ] Screenshots or short capture for UI changes.
- [ ] Device/OS details for device-specific changes.
- [ ] Known limitations.
- [ ] Rollback instructions.

Never tick a box based on assumption. Mark it `Not run` if it was not run.
