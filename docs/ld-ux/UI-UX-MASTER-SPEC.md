# LinkDroid — UI/UX Master Spec (Premium, Simple, Glass)

**Applies to:** Desktop `com.samyukt.linkdroid` (Tauri + React) and Android `com.linkdroid.flow` (Compose)
**Tagline:** Your Android. Your Desktop. Connected.
**Goal:** A first-time user is mirroring in **about 90 seconds (hard cap: 2 minutes)**. A returning user is mirroring in **about 10 seconds**.

---

## 1. North star

> One screen, one job, one button. The app notices what is happening and tells you the single next thing to do.

| Metric | Target |
|---|---|
| First-time setup (cable in → live screen) | ≤ 2:00 median, 90 s typical |
| Repeat connection | ≤ 10 s |
| Taps on the phone, first time | ≤ 6 (excluding the Settings toggles) |
| Primary buttons per screen | exactly 1 |
| Screens a normal user must see | Desktop 3, Android 2 |
| Words on a setup screen | ≤ 30 |

## 2. Seven principles
1. **One screen, one job.** If a screen explains and decides and configures, split it.
2. **One primary button.** Everything else is quiet (tonal/text).
3. **Detect, don't ask.** The app reads the state (cable, USB debugging, approval) and advances by itself. No "Next" buttons for things the app can see.
4. **Say what to do, not what is wrong.** "Tap Allow on your phone", not "Authorization failed".
5. **Hide the advanced.** Shortcuts, diagnostics, codecs, bitrate live behind Settings → Advanced.
6. **Content first.** Glass frames the phone screen; it never competes with it.
7. **Identical on both devices.** Same tokens, same words, same step names, same status colors.

## 3. Simplification map (what changes)

### Desktop: 14 views → 3 destinations + 1 toolbar
| Destination | Contains |
|---|---|
| **Home** | Welcome, first-time setup, device status, connect. One screen with changing states. |
| **Live** | Phone stage + floating toolbar. Meeting Mode, Float window, Privacy, Pen/Laser, Screenshot, Record are toolbar actions (not pages). |
| **Library** | Screenshots + Recordings in one grid with a filter chip. |
| **Settings** (gear, not a tab) | General · Controls & Shortcuts · Privacy · Advanced (Diagnostics) · About |

Meeting-share guide (Zoom/Meet/Teams) becomes a small sheet opened from the Meeting button, shown once.

### Android: 9 screens → 2 screens + 1 sheet
| Destination | Contains |
|---|---|
| **Home** | Onboarding (as first-run state), connect guidance, permissions, **Start/Stop sharing**, live timer. |
| **Settings** (gear → sheet or page) | Privacy & Security · Device info · Session history · About |
| **System dialogs** | Screen-capture consent and notification permission, requested *just in time* only. |

Permissions are never a screen. They are asked at the moment they matter, with one sentence of why.

## 4. The 90-second setup (the heart of this spec)

The desktop app **drives** setup. The phone needs no prior installation and no hunting through menus.

| # | Step | Who acts | How the app knows | Time |
|---|---|---|---|---|
| 1 | Plug in a USB cable | User | Desktop sees a device (or "unauthorized") | 10 s |
| 2 | Turn on **USB debugging** *(first time only)* | User, guided | Device appears in the ADB list | ≈45 s |
| 3 | Tap **Allow** on the phone | User | State changes unauthorized → ready | 5 s |
| 4 | Install and open LinkDroid on the phone | **Desktop, automatic** | `adb install` then launch intent | 15 s |
| 5 | Tap **Start now** in the system dialog | User | Frame stream connects | 5 s |

**Step 2 trick (brand-agnostic):** don't show menu paths that differ per phone brand. Say:
> Open **Settings** and search **"Build number"**. Tap it 7 times. Then search **"USB debugging"** and switch it on.

Show this as a 3-frame looping illustration on the desktop. If the phone app is already installed, its Home screen offers a button that opens Developer options directly.

**Honest limits (put these in Help, not in the main flow):**
- USB debugging cannot be skipped; Android requires it for this connection type.
- Android requires a fresh screen-capture consent each sharing session. We reduce it to one tap; we cannot remove it.
- Protected apps (banking, DRM) may show black. That is Android protecting them.
- Auto-install needs the signed release APK bundled with the desktop installer (ROADMAP: signing).

**Repeat connection (≈10 s):** plug in → desktop auto-detects → auto-launches the phone app → user taps **Start now** → live. Setting **Connect automatically** is ON after the first success.

## 5. Screen specs

### 5.1 Desktop · Home (all states on one screen)

```
┌──────────────────────────────────────────────────────────┐
│  LinkDroid                                        ⚙︎      │
│                                                          │
│     ┌───────────────┐      Connect your phone            │
│     │  (glass ring  │      Plug in a USB cable.          │
│     │   + phone     │                                    │
│     │   glyph)      │   ◉ Cable            waiting…      │
│     └───────────────┘   ○ USB debugging                  │
│                         ○ Allow on phone                 │
│                         ○ Start sharing                  │
│                                                          │
│                         [ Show me how ]  (only if stuck) │
│          About 90 seconds · Android only · No account    │
└──────────────────────────────────────────────────────────┘
```
Rows tick themselves. The active row is highlighted; finished rows collapse to a single line with a check.

| State | Headline | Primary button |
|---|---|---|
| No phone | Connect your phone | *(none; auto-detecting)* + "Show me how" text link after 20 s |
| Needs USB debugging | Turn on USB debugging | *(none)* illustrated steps inline |
| Waiting for Allow | Tap Allow on your phone | *(none)* |
| Installing | Setting up your phone… | *(none)* progress bar |
| Ready | {Device name} is ready | **Connect** (auto when enabled) |
| Live | {Device name} · Live | **Stop** moved to toolbar; Home shows **Open live view** |
| Error | Something interrupted the connection | **Try again** |

### 5.2 Desktop · Live
```
┌─────────────── LinkDroid · Pixel 7 · ● Live ─────────────┐
│                                                          │
│                    ┌─────────────┐                       │
│                    │             │                       │
│                    │ phone stage │                       │
│                    │             │                       │
│                    └─────────────┘                       │
│   ╭────────────────────────────────────────────────╮     │
│   │ ◀ ○ ▢ │ ✎ ▮ ◉ │ 📷 ⏺ │ ⧉ ▭ │ 🛡  ⋯           │     │  floating glass toolbar
│   ╰────────────────────────────────────────────────╯     │  (icons are Lucide, not emoji)
└──────────────────────────────────────────────────────────┘
```
Groups (max 9 visible, rest in **⋯**): Navigate (Back, Home, Recents) · Draw (Pen, Highlighter, Laser) · Capture (Screenshot, Record) · View (Float, Meeting) · Privacy.
Toolbar auto-hides after 3 s of no pointer movement and returns on mouse move or `Ctrl+Shift+H`. Recording always shows a red pill with timer.

### 5.3 Android · Home (one screen, five states)
```
┌────────────────────────┐
│ LinkDroid          ⚙︎   │
│                        │
│        ╭───────╮       │
│        │  ◯◯◯  │       │   glass ring; pulses softly when waiting,
│        │ phone │       │   solid accent when ready, red when sharing
│        ╰───────╯       │
│                        │
│    Ready to share      │   Display / 28
│  Plug into your        │   Body / muted
│  computer to begin.    │
│                        │
│ ╭────────────────────╮ │
│ │ ✓ Cable            │ │   glass card, max 3 rows
│ │ ✓ USB debugging    │ │
│ │ ● Computer allowed │ │
│ ╰────────────────────╯ │
│                        │
│ [     Start sharing   ]│   the ONLY primary button
└────────────────────────┘
```
| State | Hero text | Primary button |
|---|---|---|
| USB debugging off | Turn on USB debugging | **Open settings** (deep link) |
| No cable | Plug into your computer | *(none)* |
| Waiting for computer | Waiting for your computer… | *(none)* |
| Ready | Ready to share | **Start sharing** |
| Sharing | Sharing · 02:14 | **Stop** (danger tonal) |

Sharing state shows a persistent notification (required by Android) with a single **Stop** action.

### 5.4 Android · Settings
Single scrolling page of grouped glass cards: **Privacy** (what is shared, nothing leaves the cable), **Device** (model, resolution, codecs, in small text), **History** (last sessions), **About**. No switches the user must touch to succeed.

## 6. Visual system

### 6.1 Shared tokens
Source of truth: `design-tokens/tokens.json` → mirrored in `tokens.css` (desktop) and `android/LinkDroidTheme.kt`. **Never hard-code a color.** Colors are exactly the existing palette:

| Token | Light | Dark |
|---|---|---|
| bg | #F6F7F9 | #111318 |
| surface | #FFFFFF | #1A1D24 |
| elevated | #FFFFFF | #222630 |
| text | #171A21 | #F3F4F6 |
| text-muted | #687080 | #A1A8B5 |
| border | #E4E7EC | #303642 |
| accent | #356AE6 | #7C9EFF |
| success / warning / danger | #16845B / #A96B12 / #C43D4B | #43B987 / #E7B45B / #F0717C |

Status colors are for status only. One accent per screen.

### 6.2 The glass recipe
Glass only works when there is something behind it. Every screen therefore has a **backdrop**: the flat `bg` plus two very soft accent-tinted radial glows (≈8–14 % opacity). Glass cards sit on top.

| Layer | Desktop (WebView2/Chromium) | Android (Compose) |
|---|---|---|
| Backdrop | `.ld-backdrop` radial gradients | `LdBackdrop()` composable |
| Fill | `rgba` white 66 % (light) / `#222630` 62 % (dark) | same alpha via `glassFill` token |
| Blur | `backdrop-filter: blur(24px) saturate(160%)` | **No true backdrop blur** on most devices. Use layered translucent fill + top highlight gradient + hairline border. |
| Edge | 1 px inner highlight + 1 px outer hairline | `glassStroke` 1 dp border + `glassHighlight` top gradient |
| Fallback | If `backdrop-filter` unsupported → solid `surface` | always solid-ish by design |

**Be honest with yourself about Android:** `Modifier.blur` blurs a composable's *own* content (API 31+), not what is behind it. Do not chase true backdrop blur unless a vetted library is approved (evaluate before adding; see DEPENDENCIES.md rules). The translucent-layer look is very close when the backdrop has soft glows.

**Rules:** glass for cards, toolbars, sheets, status ring only. Never glass on large text blocks, never glass over the phone stage, never nest glass in glass, max 2 glass layers per screen.

### 6.3 Shape, depth, type
- Radii: **8** control · **12** button/input · **16** card · **24** sheet/hero · pill = full. (Apple-like continuous feel; same dp/px on both platforms.)
- Shadows: soft and low (see tokens). No colored glows.
- Type scale (both): Display 28/34 · Title 20/26 · Headline 16/22 (semibold) · Body 14/20 · Caption 12/16. Inter (desktop; Segoe UI fallback). Android: bundle Inter (SIL OFL) in `res/font` or keep the system font; do not add a font *library* without approval. Tabular numerals for timers and FPS.
- Icons: Lucide (desktop) and Material Rounded (Android), 1.5–2 px stroke feel, 20 px default, 24 px in toolbars. No emoji as UI.
- Spacing: 4 px scale; screen padding 20; card padding 16; row height 48 min touch 44.

### 6.4 Motion
| Use | Duration | Curve |
|---|---|---|
| Press feedback (scale .98) | 120 ms | ease-out |
| State change / checklist tick | 200 ms | `cubic-bezier(.22,1,.36,1)` |
| Sheet / window entrance | 320 ms | same |
| Waiting pulse on ring | 2.4 s loop, opacity only | ease-in-out |
Respect reduced motion (desktop `prefers-reduced-motion`, Android animator scale 0): replace with instant state change. Haptics (Android): light tick on primary press, success on connect.

### 6.5 Accessibility
Contrast AA minimum (check glass text on both backdrops in light and dark); 44 px / 48 dp touch targets; visible focus rings (accent, 2 px); every icon-only button labeled; state never shown by color alone (icon + text).

## 7. Components (build once, reuse)
| Component | Spec |
|---|---|
| PrimaryButton | accent fill, `on-accent` text, 12 radius, height 44 (mobile 52), press scale .98 |
| TonalButton | accent at 12 % fill, accent text |
| TextLink | accent text, no underline until hover/focus |
| StatusPill | dot + label; success/warning/danger/neutral |
| GlassCard | glass recipe, 16 radius, 16 padding |
| ChecklistRow | icon (✓ / spinner / empty) + label + optional hint; auto-advance |
| StatusRing | 160 px hero ring; states: idle, waiting (pulse), ready, sharing |
| FloatingToolbar | glass pill, groups divided by hairlines, auto-hide |
| Sheet | 24 radius top, glass strong fill, drag handle (mobile) |
| Toast | glass pill, 3 s, bottom center, one line |

## 8. Error handling (plain language)
| Situation | Title | Body | Action |
|---|---|---|---|
| Cable unplugged | Cable disconnected | Plug it back in. We'll continue automatically. | none |
| Charge-only cable | Phone not detected | This cable may only charge. Try a different cable. | Show me how |
| Not allowed | Tap Allow on your phone | Check "Always allow" so you only do this once. | none |
| Consent declined | Sharing didn't start | Tap Start now when your phone asks. | Try again |
| Protected screen | Black screen | This app blocks screen capture. That's expected. | Dismiss |
| Unknown | Something interrupted the connection | We're ready when you are. | Try again |
All errors offer **Copy details** under "More", never raw logs on the surface.

## 9. Implementation guidance
**Desktop:** put tokens in `src/styles/tokens.css`; map into Tailwind v4 with `@theme inline` so classes like `bg-ld-surface` resolve to the CSS variables (confirm syntax against the Tailwind v4 docs you already use). Optional: Windows 11 Mica/Acrylic window effects via Tauri 2 window effects config — treat as a spike, keep the CSS glass as the baseline. Keep one theme store (`useAppStore`) and set `data-theme` on `<html>`.
**Android:** replace the existing theme with `LinkDroidTheme` (maps tokens into Material 3 `ColorScheme` so existing M3 components inherit the palette), then build the five custom components above on top. Override M3 default shapes and ripple-heavy styling; use press-scale instead.
**Never:** add a dependency without the project's approval process; touch scrcpy (there is none); change streaming/ADB logic as part of a visual task.

## 10. Task breakdown (atomic, one prompt each)
| ID | Task |
|---|---|
| UX-01 | Install shared tokens on both platforms; verify light/dark parity with screenshots |
| UX-02 | Desktop Home: single adaptive screen + checklist (auto-advance) |
| UX-03 | Desktop: navigation consolidation (14 → Home/Live/Library + Settings) |
| UX-04 | Desktop Live: floating glass toolbar, auto-hide, grouped actions |
| UX-05 | Android theme + backdrop + glass components |
| UX-06 | Android Home: single adaptive screen, five states |
| UX-07 | Android Settings consolidation; permissions just-in-time |
| UX-08 | Desktop-driven setup: bundle APK, `adb install`, auto-launch phone app, auto-connect |
| UX-09 | Copy pass: replace every string from COPY-DECK.md |
| UX-10 | Timed setup test with 5 first-time users; fix the slowest step |

## 11. Acceptance
See `UX-CHECKLIST.md`. A task is not done until its screenshots (light + dark, both platforms) are attached and the timed test passes.
