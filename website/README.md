# LinkDroid Website (`website/`)

Marketing and documentation website for **LinkDroid** (`com.samyukt.linkdroid` / `com.linkdroid.flow`). Built with **Astro 7** (static output), **Tailwind CSS v4**, **GSAP + ScrollTrigger**, **Lenis**, and self-hosted **Geist** / **Geist Mono** fonts.

## Local Development

```bash
cd website
npm install
npm run dev      # http://localhost:4321
```

## Checks & Production Build

```bash
npm run lint          # ESLint
npm run format:check  # Prettier
npm run build         # astro check && astro build -> dist/
npm run preview       # Preview dist/ locally
npx lhci autorun      # Lighthouse CI (uses lighthouserc.cjs)
```

Set `SITE_URL` before building for production so canonical URLs, Open Graph tags, and `sitemap-index.xml` use your real domain:

```bash
SITE_URL=https://your-domain.com npm run build
```

## Deployment

### Coolify (Dockerfile)
1. Create a new **Application** in Coolify pointing to `https://github.com/kachakaran6/linkdroid` on branch `website/landing` (or `main` once merged).
2. Set **Build Pack** to **Dockerfile** and **Base Directory** to `/website` (Port `80`).
3. Add build argument / environment variable `SITE_URL=https://your-domain.com`.
4. `website/Dockerfile` builds the static Astro site and serves `dist/` via `nginx:1.27-alpine` (`website/nginx.conf`) with CSP, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, `/404.html`, and 1-year immutable caching for `/_astro/*` and `/fonts/*`.

### Cloudflare Pages or Vercel
- **Root directory:** `website`
- **Build command:** `npm run build`
- **Output directory:** `dist`
- **Environment variable:** `SITE_URL=https://your-domain.com`
- `website/public/_headers` configures CSP, security headers, and immutable asset caching automatically on Cloudflare Pages.

## Release Asset Naming Note

At build time, `src/lib/releases.ts` reads releases from `https://api.github.com/repos/kachakaran6/linkdroid/releases`.
- Currently, `v0.2.0` is published as a **Pre-release** with versioned filenames: `LinkDroid_0.2.0_x64-setup.exe` and `LinkDroid_0.2.0_android-unsigned.apk` (plus `SHA256SUMS.txt`).
- Because GitHub's `/releases/latest` endpoint skips pre-releases and versioned filenames change every tag, `releases.ts` matches the latest published release dynamically at build time. If you later adopt unversioned release asset names such as `LinkDroid-Setup.exe` and `LinkDroid.apk` on non-prerelease tags, `/releases/latest/download/LinkDroid-Setup.exe` will also stay stable across releases.

## Real Capture Replacement Checklist

Replace every `REPLACE WITH REAL CAPTURE: <name>` frame using a clean demo phone (no personal accounts, contacts, messages, notifications, or location):
1. `desktop-home-ready`: Desktop Home Ready state (dark and light)
2. `desktop-live-toolbar`: Desktop Live view with the floating toolbar visible
3. `meeting-mode-presets`: Meeting mode with a layout preset
4. `drawing-tools-active`: Drawing tools in use (pen stroke and laser)
5. `capture-library`: Library with a screenshot and a recording
6. `android-home`: Android Home (Ready, and Sharing with timer)
7. `android-settings`: Android Settings
8. `android-consent-dialogs`: Real Android "Allow USB debugging?" and "Start now" dialogs
9. Optional: real photograph of a phone cabled to a laptop
10. Recordings (8-12s muted H.264 MP4 + WebM under 1.5 MB each + poster images): `desktop-live-control`, `floating-window-loop`, `privacy-hide-loop`

Also rebuild `public/og-image.png` (1200x630) with the real Desktop Live screenshot once captured.

## Open Placeholders to Fill Before Launch
- Domain name (`SITE_URL` in `astro.config.mjs` / `src/lib/siteConfig.ts` and `public/robots.txt`)
- Pricing status (`{{PRICING}}` in `src/lib/siteConfig.ts`)
- Support email (`support@linkdroid.example` in `src/lib/siteConfig.ts`)
- Median setup time (`{{SETUP_TIME}}` in `src/lib/siteConfig.ts` after completing the 5-user test in `docs/ld-ux/UX-CHECKLIST.md`)
- Analytics origin (`analyticsOrigin` in `src/lib/siteConfig.ts` + CSP `connect-src` / `script-src` in `_headers` and `nginx.conf` if using cookieless analytics)
