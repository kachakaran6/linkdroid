# LinkDroid UI/UX Polish Pack

Goal: Apple-grade simplicity, glass UI, one shared look on desktop and Android, and a setup anyone finishes in about 90 seconds (cap: 2 minutes).

| File | What it is |
|---|---|
| `UI-UX-MASTER-SPEC.md` | The full spec: principles, 90-second flow, screens, glass recipe, components, motion, errors, task list |
| `COPY-DECK.md` | Every word for both apps, in one place |
| `design-tokens/tokens.json` | Single source of truth (your existing palette + glass + radii + type + motion) |
| `design-tokens/tokens.css` | Desktop tokens, glass utilities, buttons, ring |
| `design-tokens/android/LinkDroidTheme.kt` | Compose theme, glass modifier, backdrop |
| `preview/home-preview.html` | Open in a browser: desktop and Android Home side by side, light/dark toggle |
| `prompts/` | Ready-to-paste prompts, one atomic task each (UX-01 → UX-08, plus a review prompt) |
| `UX-CHECKLIST.md` | Timed setup test, simplicity, parity, polish, accessibility |

## How to use
1. Copy this folder into `D:\linkdroid\docs\ux\` (or the repo root).
2. Open `preview/home-preview.html` and confirm the direction.
3. Run prompts in order: `01` tokens → `02` desktop Home → `03` live toolbar → `04` Android → `05` auto install/launch.
4. After each task, run `UX-CHECKLIST.md` and commit.
5. Finish with the 5-person timed test.

## Three honest notes
- Setup cannot go below "enable USB debugging + Allow + Start now". Android requires them. The pack minimizes everything else.
- Android has no cheap true backdrop blur. The spec uses translucent layers + highlight + hairline over a soft backdrop, which looks very close.
- Auto-install of the phone app needs the bundled APK; sign the release APK before public distribution.
