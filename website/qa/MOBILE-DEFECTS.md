# LinkDroid Mobile Audit — Defect Log & Before/After Verification

**Target audited (Before):** `https://linkdroid.samyukt.pro/` (108 runs across Chromium Pixel touch + WebKit iPhone touch, 8 viewports `320x568` to `844x390` landscape, Light & Dark, plus `prefers-reduced-motion: reduce`).  
**Target audited (After):** Local production build at `http://127.0.0.1:4321/` (`website/qa/out/after/audit-report.json`, 108 identical runs, plus `interactive-checks.json` and real-device Vivo I2011 `vivo-report.json`).

## Summary Counts (Before vs After)

| Metric (108 runs) | Before | After |
|---|---|---|
| Runs with horizontal overflow (`docScrollWidth > vp` or overflowing child) | 76 | 0 |
| Runs with content leaks (`{{`, `}}`, `REPLACE WITH`, `pending`, `TODO`, `lorem`) | 72 | 0 |
| Runs with rendered text `< 12px` (including scaled SVG labels) | 36 | 0 |
| Runs with tap targets `< 44x44px` | 72 | 0 |
| Runs with `CLS > 0.1` | 0 | 0 |
| Runs with console errors | 108 | 0 |

## Lighthouse Mobile (Throttled) — Before vs After

| Route | Metric | Before | After | Target |
|---|---|---|---|---|
| `/` | Performance / A11y / BP / SEO | 91 / 100 / 92 / 100 | 92 / 100 / 100 / 100 | >=90 / >=95 / >=95 / 100 |
| `/` | LCP / CLS / TBT / Max FID | 1.7 s / 0 / 360 ms / — | 0.8 s / 0 / 340 ms / 200 ms | <2.5 s / <0.1 / — / <200 ms |
| `/download` | Performance / A11y / BP / SEO | 97 / 100 / 92 / 100 | 94 / 100 / 100 / 100 | >=90 / >=95 / >=95 / 100 |
| `/download` | LCP / CLS / TBT / Max FID | 1.7 s / 0 / 170 ms / — | 0.9 s / 0 / 280 ms / 160 ms | <2.5 s / <0.1 / — / <200 ms |
| `/guides/mirror-android-to-pc-usb` | Performance / A11y / BP / SEO | 93 / 100 / 92 / 100 | 99 / 100 / 100 / 100 | >=90 / >=95 / >=95 / 100 |
| `/guides/mirror-android-to-pc-usb` | LCP / CLS / TBT / Max FID | 1.7 s / 0 / 290 ms / — | 1.0 s / 0 / 130 ms / 130 ms | <2.5 s / <0.1 / — / <200 ms |

---

## Side-by-Side Defect Table (Before -> After)

| ID | Page | Section | Viewport | What was wrong | Before Screenshot | After Screenshot | Severity | Status & Fix |
|---|---|---|---|---|---|---|---|---|
| MOB-01 | `/`, `/guides/mirror-android-to-pc-usb` | How it works, Guide step 6 | All (`320`–`844`) | Unfilled template token `{{SETUP_TIME}}` was visible to visitors | `chromium-home-320x568-light.png` | `chromium-home-320x568-light.png` | S1 | Fixed. Renders fallback copy when `measuredSetupTime` is empty; enforced by `scripts/check-no-leaks.mjs`. |
| MOB-02 | `/` | FAQ #1 | All (`320`–`844`) | Unfilled template token `{{PRICING}}` shipped inside FAQ #1 | `chromium-home-390x844-light.png` | `chromium-home-390x844-light.png` | S1 | Fixed. Pricing FAQ & schema omitted until `approvedPricingText` is configured. |
| MOB-03 | `/` | Hero, Step 3, Features (6 cards), Meetings | All (`320`–`844`) | 9 debug placeholders (`Real capture pending` / `REPLACE WITH REAL CAPTURE: ...`) rendered in production | `chromium-home-320x568-light.png` | `chromium-home-320x568-light.png` | S1 | Fixed. Debug placeholder gated behind `import.meta.env.DEV`; calm text-first UI cards with Lucide icons render in production; `qa/MISSING-ASSETS.md` emitted on build. |
| MOB-04 | `/`, `/download`, `/guides/*` | Navbar | `320x568`, `360x740` | Header right actions (`theme-toggle` + `Download` + `mobile-menu-open`) overflowed right edge (`right: 369`) | `chromium-home-320x568-light.png` | `webkit-home-320x568-light.png` | S1 | Fixed. 56px + safe-area mobile bar, logo left, Download + 44px menu right; theme toggle moved into full-screen mobile menu sheet with focus trap, scroll lock, and `Escape` restore. |
| MOB-05 | `/`, `/download` | Download section | `320x568`, `360x740` | PowerShell `<pre><code>` (`right: 534`) and grid children lacked `min-width: 0`, stretching cards to `379px` | `chromium-download-360x740-dark.png` | `chromium-download-360x740-dark.png` | S1 | Fixed. Added `min-w-0`, wrapped SHA-256 (`overflow-wrap: anywhere`, 12px) + 44px Copy button, wrapped filenames, `overflow-x: auto` `<pre>` + Copy button. |
| MOB-06 | `/` | How it works | `320x568` | `div.relative.flex` timeline container overflowed to `348px` at `320px`; steps & visuals separated on mobile | `chromium-home-320x568-light.png` | `webkit-home-320x568-light.png` | S1 | Fixed. Mobile renders 3 stacked cards each with step number, heading, body, and visual below; desktop keeps 2-column grid rail. |
| MOB-07 | `/`, `/download`, `/guides/*` | Global `<head>` & CSS | All mobile | Viewport meta missing `viewport-fit=cover`; `body` used `overflow-x: clip` and `100vh`; no safe-area insets | `webkit-home-390x844-light.png` | `webkit-home-390x844-light.png` | S1 | Fixed. Added `viewport-fit=cover`, `svh`/`dvh` with `vh` fallback, `env(safe-area-inset-*)` on nav/menu/sheet/footer, removed `overflow-x: clip` after fixing all root causes. |
| MOB-08 | `/`, `/download` | Hero CTA, Download top | All touch devices | Phone visitors saw `Download for Windows` as primary CTA instead of a mobile-appropriate PC-link flow | `webkit-home-390x844-light.png` | `chromium-home-360x740-light.png`, `chromium-download-360x740-dark.png` | S1 | Fixed. Under `@media (hover: none) and (pointer: coarse)`, Hero shows `Send the PC link to myself` (opens bottom sheet with Share / Email / Copy) + `Get the Android app`; `/download` puts the same card above Windows (which becomes secondary). |
| MOB-09 | `/` | Hero | `320x568`–`430x932` | Hero eyebrow missing; H1 + copy + first button needed guaranteed above-the-fold fit at `360x740` & `390x844` | `chromium-home-360x740-light.png` | `chromium-home-360x740-light.png`, `vivo-393-hero.png` | S2 | Fixed. Added eyebrow, 40px balanced H1 (3 lines at `360px`, no orphan word), 16px lead, 52px stacked buttons; all fit above fold at `360x740` and `390x844`. |
| MOB-10 | `/` | Privacy SVG diagram | `320x568`–`430x932` | `Android 8+` / `USB only` / `Windows` SVG labels rendered at `11px` and horizontal diagram squeezed on narrow phones | `chromium-home-320x568-light.png` | `chromium-home-360x740-light.png` | S2 | Fixed. Added separate vertical portrait SVG (`viewBox="0 0 260 312"`, Phone -> Cable -> PC with `no route` Cloud branching right, all labels `>= 12px` rendered). |
| MOB-11 | `/` | Hero & Meetings device mockups | `320x568`–`430x932` | Hero scene lacked unified container scaling and vertical portrait cable; draw demo SVG overlapped text-first card | `chromium-home-320x568-light.png` | `chromium-home-360x740-light.png` | S2 | Fixed. Hero scene uses `[container-type:inline-size]` (`76cqw` phone mockup), vertical mobile cable SVG, single non-pinned entrance; draw demo sits in its own `16:10` canvas box. |
| MOB-12 | `/download`, `/guides/*` | Inline prose links & breadcrumb | `320x568`–`430x932` | Inline links (`GitHub Releases`, `Home`, `USB mirroring setup guide`) measured `16–38px` tall (`< 44px` tap target) | `chromium-download-360x740-dark.png` | `chromium-download-360x740-dark.png` | S2 | Fixed. Breadcrumb and standalone action links use `min-h-11` (`44px`); `.ld-prose a` padded vertically (`45px` hit height). |
| MOB-13 | `/`, `/download`, `/guides/*` | Footer | `320x568`, `768x1024` | `support@linkdroid.example` overflowed `768px` 4-col grid by `1px`; wordmark needed container scaling at `320px` | `chromium-home-768x1024-light.png` | `webkit-home-320x568-light.png` | S2 | Fixed. Grid uses `grid-cols-1 md:grid-cols-2 lg:grid-cols-4`, `overflow-wrap: anywhere` on email, wordmark sized with `clamp(2.5rem, 17cqw, 10.5rem)`. |
| MOB-14 | `/download` | Xiaomi & Oppo cards | `360x740` | Missing spaces around `<strong>Install via USB</strong>(Xiaomi...)` and `<strong>Install via USB</strong>confirmation` | `chromium-download-360x740-dark.png` | `chromium-download-360x740-dark.png` | S2 | Fixed. Added missing spaces in `download.astro`. |
| MOB-15 | `/` | Hero Live description | All | Text said `"Windows 11"` instead of `"Windows"` | `chromium-home-320x568-light.png` | `chromium-home-320x740-light.png` | S3 | Fixed in Phase B. |
| MOB-16 | `/` | Motion & Touch | Touch devices | Lenis and ScrollTrigger pins ran on touch; `ld-glass` blur sat on large download cards; `.ld-grain` SVG filter ran on phones | Lighthouse TBT `360ms` | `vivo-report.json` | S2 | Fixed. Lenis, hover effects, and pinning gated to desktop fine-pointer; `.ld-grain` hidden on `<768px`/touch; `backdrop-filter` limited to nav and bottom sheet; `:active` 0.98 press feedback added. |
| MOB-17 | `/`, `/download`, `/guides/*` | Network / CSP | All | Live Cloudflare proxy injects `static.cloudflareinsights.com/beacon.min.js` blocked by CSP on live domain (`BP: 92`) | Live `audit-report.json` | Local `BP: 100` (0 console errors) | S3 | Open at edge (external Cloudflare setting). Local build has 0 console errors and `BP: 100`; disable Cloudflare Web Analytics auto-inject in Cloudflare dashboard or allowlist its beacon if desired. |
