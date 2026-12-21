# LinkDroid Mobile Audit — Defect Log (Phase A Baseline)

**Target audited:** `https://linkdroid.samyukt.pro/` (Chromium Pixel touch profile + WebKit iPhone touch profile, 8 viewports, Light & Dark, plus `prefers-reduced-motion: reduce`).  
**Total audit runs:** 108 (`website/qa/out/before/audit-report.json`)  
**Summary counts:** 76 runs with horizontal overflow, 72 runs with content leaks, 36 runs with text `< 12px`, 72 runs with tap targets `< 44x44px`, 0 runs with CLS > 0.1, 108 runs with blocked Cloudflare Web Analytics CSP console error.

## Baseline Lighthouse Mobile (Throttled)

| Route | Performance | Accessibility | Best Practices | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|
| `/` | 91 | 100 | 92 | 100 | 1.7 s | 0 | 360 ms |
| `/download` | 97 | 100 | 92 | 100 | 1.7 s | 0 | 170 ms |
| `/guides/mirror-android-to-pc-usb` | 93 | 100 | 92 | 100 | 1.7 s | 0 | 290 ms |

---

## Defect Table

| ID | Page | Section | Viewport | What is wrong | Screenshot | Severity | Planned Fix |
|---|---|---|---|---|---|---|---|
| MOB-01 | `/`, `/guides/mirror-android-to-pc-usb` | How it works, Guide step 6 | All (`320`–`844`) | Unfilled template token `{{SETUP_TIME}}` is visible to visitors | `chromium-home-320x568-light.png` | S1 | Remove unfilled token; render `After the first setup, it is plug in and tap Start now.` unless measured value is set; enforce with `check-no-leaks.mjs` |
| MOB-02 | `/` | FAQ #1 | All (`320`–`844`) | Unfilled template token `{{PRICING}}` ships inside FAQ #1 | `chromium-home-390x844-light.png` | S1 | Omit pricing FAQ & pricing schema until owner-approved pricing text is configured |
| MOB-03 | `/` | Hero, Step 3, Features (6 cards), Meetings | All (`320`–`844`) | 9 debug placeholders (`Real capture pending` / `REPLACE WITH REAL CAPTURE: ...`) render in production | `chromium-home-320x568-light.png`, `webkit-home-390x844-light.png` | S1 | Gate debug placeholder behind `import.meta.env.DEV`; render calm text-first UI cards with Lucide icons in production; emit `qa/MISSING-ASSETS.md` |
| MOB-04 | `/`, `/download`, `/guides/*` | Navbar | `320x568`, `360x740` | Header right actions (`theme-toggle` + `Download` + `mobile-menu-open`) overflow right edge (`right: 369`) | `chromium-home-320x568-light.png` | S1 | Move theme toggle inside mobile drawer on `< 768px`, use 56px + safe-area bar height, keep only logo + compact Download + Menu button |
| MOB-05 | `/`, `/download` | Download section | `320x568`, `360x740` | PowerShell `<pre><code>` (`right: 534`) and grid children lack `min-width: 0`, stretching download cards to `379px` | `chromium-download-360x740-dark.png`, `chromium-home-320x568-light.png` | S1 | Add `min-w-0` on flex/grid containers, `overflow-x: auto; max-width: 100%` on `<pre>`, `overflow-wrap: anywhere` on hashes/filenames, plus Copy buttons |
| MOB-06 | `/` | How it works | `320x568` | `div.relative.flex` timeline container overflows to `348px` at `320px` width | `chromium-home-320x568-light.png` | S1 | Add `min-w-0` and 20px mobile gutters; replace pinned timeline with clean stacked cards |
| MOB-07 | `/`, `/download`, `/guides/*` | Global `<head>` & CSS | All mobile | Viewport meta missing `viewport-fit=cover`; `body` hides overflow via `overflow-x: clip`; no safe-area insets | `webkit-home-390x844-light.png` | S1 | Add `viewport-fit=cover`, `env(safe-area-inset-*)` on nav/drawer/footer/sheets, remove `overflow-x: clip` after fixing root causes |
| MOB-08 | `/`, `/download` | Hero CTA, Download top | All touch devices | Phone visitors see `Download for Windows` as primary CTA instead of a mobile-appropriate PC-link flow | `webkit-home-390x844-light.png` | S1 | On `@media (hover: none) and (pointer: coarse)` show `Send the PC link to myself` + bottom sheet (Share / Email / Copy) and secondary `Get the Android app` |
| MOB-09 | `/` | Hero | `320x568`–`430x932` | Hero eyebrow missing; H1/buttons/version/scene spacing does not guarantee H1 + copy + primary button above fold at `360x740` | `chromium-home-360x740-light.png` | S2 | Add eyebrow, tighten mobile H1 (`40–46px`, <=4 lines at `360px`), 52px stacked buttons, ensure above-the-fold fit at `360x740` & `390x844` |
| MOB-10 | `/` | Privacy SVG diagram | `320x568`–`430x932` | `Android 8+` / `USB only` / `Windows` SVG labels render at `11px` and horizontal diagram squeezes on narrow phones | `chromium-home-320x568-light.png` | S2 | Add portrait vertical SVG diagram (`>= 12px` labels, Phone -> Cable -> PC stacked vertically with "no route" cloud branching beside) |
| MOB-11 | `/` | Meetings & Hero device mockups | `320x568`–`430x932` | Device scene labels shrink below 11–12px on narrow viewports and hero laptop/phone lack unified container scaling | `chromium-home-320x568-light.png` | S2 | Drive Hero device scene from container query units (`cqw`), drop non-essential small labels on phones, stack Meetings grid cleanly |
| MOB-12 | `/download`, `/guides/*` | Inline prose links & breadcrumb | `320x568`–`430x932` | Inline links (`GitHub Releases`, `Home`, `USB mirroring setup guide`) measure `18–38px` tall (`< 44px` tap target) | `chromium-download-360x740-dark.png` | S2 | Style standalone action links & breadcrumb items with >= 44px touch boxes and >= 8px spacing; pad prose links cleanly where standalone |
| MOB-13 | `/`, `/download`, `/guides/*` | Footer | `768x1024` | `support@linkdroid.example` overflows `768px` footer 4-col grid by `1px` (`right: 769`); wordmark needs tight width cap at `320px` | `chromium-home-768x1024-light.png` | S2 | Switch footer grid to `md:grid-cols-2 lg:grid-cols-4`, add `min-w-0` + `break-all`, cap wordmark with `clamp()` & `max-w-full` |
| MOB-14 | `/download` | Xiaomi & Oppo cards | `360x740` | Missing spaces around `<strong>Install via USB</strong>(Xiaomi...)` and `<strong>Install via USB</strong>confirmation` | `chromium-download-360x740-dark.png` | S2 | Fix missing spaces in `download.astro` |
| MOB-15 | `/` | Hero Live placeholder description | All | Alt/description text says `"Windows 11"` instead of `"Windows"` | `chromium-home-320x568-light.png` | S3 | Change `"Windows 11"` to `"Windows"` |
| MOB-16 | `/` | Motion & Touch | Touch devices | Lenis smooth scroll and hover listeners run unnecessarily on touch devices; grain layer & `backdrop-filter` need touch optimization | Lighthouse TBT `360ms` | S2 | Disable Lenis and hover parallax/tilt/magnetic under touch (`(hover: none)` / `(pointer: coarse)`), soften grain on `<768px`, limit `backdrop-filter` to nav & bottom sheet |
| MOB-17 | `/`, `/download`, `/guides/*` | Network / CSP | All | Cloudflare injected `static.cloudflareinsights.com/beacon.min.js` logs CSP error in console (`BP: 92`) | Console logs (`audit-report.json`) | S3 | Document Cloudflare Web Analytics interaction (edge proxy injects script unless disabled in Cloudflare Speed/Web Analytics dashboard) |
