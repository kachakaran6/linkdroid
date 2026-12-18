# RELEASE — First GitHub Release and Future Releases

## Important release truth

The initial starter pack is documentation and repository setup. Unless working application code and device tests are present, publish the first release as **DroidFlow repository/specification preview**, not as a functional screen-mirroring app.

Recommended version: `v0.1.0-alpha.1`  
GitHub release type: **Pre-release**

## 1. Create repository

Create an empty GitHub repository named `DroidFlow` (or the owner's chosen name). Do not initialize it with a README if this pack already contains one.

## 2. Initialize and commit locally

```bash
git init
git branch -M main
git add .
git status
git commit -m "chore: bootstrap DroidFlow project documentation"
```

Review `git status` and the staged diff before committing.

## 3. Add remote and push

Replace the placeholder with the actual repository URL:

```bash
git remote add origin https://github.com/OWNER/DroidFlow.git
git remote -v
git push -u origin main
```

If `origin` already exists, inspect it instead of adding a second remote.

## 4. Create first tag

```bash
git tag -a v0.1.0-alpha.1 -m "DroidFlow 0.1.0 alpha 1"
git push origin v0.1.0-alpha.1
```

## 5. Publish GitHub Release

On GitHub:
1. Open the repository.
2. Go to **Releases**.
3. Choose **Draft a new release**.
4. Select tag `v0.1.0-alpha.1`.
5. Release title: `DroidFlow v0.1.0-alpha.1 — Project Preview`.
6. Check **Set as a pre-release**.
7. Add the notes below.
8. Publish only after confirming the tag and branch.

## Suggested first-release notes

```markdown
# DroidFlow v0.1.0-alpha.1 — Project Preview

This is the initial DroidFlow project and engineering specification release.

## Included
- Product scope for Android-to-Windows USB screen sharing
- Proposed Tauri 2 + React + TypeScript architecture
- ADB and scrcpy-compatible mirroring strategy
- AI-agent instructions and engineering constraints
- Brand kit and design rules
- Roadmap, verification checklist and release process
- GitHub issue and pull-request templates

## Not included
- A working screen-mirroring binary
- A production installer
- Validated audio forwarding
- Virtual camera output

## Platform scope
- Android phone
- Windows 10/11 laptop
- USB connection

## Next milestone
Build and validate the USB mirroring proof of concept on real Android devices.
```

## 6. Future functional alpha gate

Do not publish a functional alpha until:
- A Windows build launches on a clean test machine.
- ADB detects and authorizes a real Android phone.
- Live screen mirroring works over USB.
- Window controls work.
- Disconnect/reconnect does not crash the app.
- Known limitations are documented.
- Third-party notices and licenses are included.

## 7. Future versioning

Use semantic versioning where practical:
- `0.1.0-alpha.1`: early internal prototype
- `0.1.0-beta.1`: feature-complete testing build
- `0.1.0`: first stable public release
- `0.1.1`: compatible bug-fix release
- `0.2.0`: backward-compatible feature release

Never overwrite a published release asset silently. Publish a corrected version and explain the change.
