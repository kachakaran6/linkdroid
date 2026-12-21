# LinkDroid Launch & Off-Page SEO Plan

Do not publish or post anything automatically. This checklist is for the project owner after choosing a final domain and capturing real screenshots.

---

## 0. Name Conflict & Trademark Check (Do First)

Before purchasing a domain or spending money on branding:
1. Search results show an existing open-source Android app named **LinkDroid** (a Linkwarden companion app on GitHub and F-Droid).
2. The suffix **Droid** also overlaps with registered marks associated with Motorola/Lucasfilm in software and mobile categories.
3. Have a trademark search done for your target regions and software classes, and confirm your final domain and brand strategy before launch.

---

## 1. Domain & Technical Pre-Flight

1. Set `SITE_URL` in your hosting environment (and update `website/public/robots.txt` `Sitemap:` line) to your real HTTPS domain.
2. Replace `support@linkdroid.example`, `{{PRICING}}`, and `{{SETUP_TIME}}` (after completing the 5-user timed setup test in `docs/ld-ux/UX-CHECKLIST.md`).
3. Replace all `REPLACE WITH REAL CAPTURE` frames using the shot list in the website README.
4. Rebuild and verify `/sitemap-index.xml`, `/robots.txt`, `/og-image.png`, and JSON-LD output.

---

## 2. Search Console & Bing Webmaster Setup

1. Add and verify your domain property in **Google Search Console** via DNS TXT record.
2. Submit `https://<your-domain>/sitemap-index.xml`.
3. Inspect `/` and `/download` in URL Inspection to confirm indexing and mobile usability.
4. Import or verify the site in **Bing Webmaster Tools** (which feeds Bing, DuckDuckGo, and Windows search integrations) and submit the same sitemap URL.

---

## 3. GitHub Repository Signals

1. Update the repository description on `https://github.com/kachakaran6/linkdroid` with a clear one-sentence summary and set the **Website** field to your live URL.
2. Add GitHub repository topics: `android`, `windows`, `screen-mirroring`, `usb`, `tauri`, `kotlin`, `jetpack-compose`, `local-first`.
3. Link the live website near the top of the root `README.md` alongside the Download link.

---

## 4. 60 to 90 Second Real Demo Video (YouTube)

Record a crisp, unhurried walkthrough (1080p, clear voiceover, real phone + Windows PC):
- **Suggested title:** `Mirror and Control Android on Windows Over USB (No Account, No Cloud) - LinkDroid`
- **Chapters:**
  - `0:00` Plugging in the USB cable and USB debugging
  - `0:20` Automatic phone setup and tapping Start now
  - `0:35` Mouse/keyboard control and floating window
  - `0:50` Meeting mode, drawing tools, and Ctrl+H privacy hide
  - `1:05` Local screenshots, MP4 recording, and download link
- Put the website `/download` link and `/guides/mirror-android-to-pc-usb` in the first two lines of the YouTube description.
- Once hosted, you may add `VideoObject` JSON-LD on the home or guide page.

---

## 5. Directories & Honest Community Launch

Only submit where the product genuinely fits, and state known limits clearly (Windows-only, Android 8+, USB-only, no phone audio yet, unsigned early build):
- **Directories:** Submit to AlternativeTo (under Android Screen Mirroring / scrcpy alternatives), describing the exact differences honestly.
- **Communities:** Share a short walkthrough post in relevant Android, productivity, or Windows subreddits and XDA Developers where self-promotion rules allow. Answer every technical question directly, including USB debugging requirements and why `scrcpy` may fit better for high-FPS gaming or macOS/Linux.

---

## 6. Launch-Day Post Draft (Plain Voice)

> **Show and control your Android screen on Windows over USB (no account, no cloud)**
>
> I built LinkDroid for presenting mobile apps in Zoom, Meet, or Teams without joining the call from your phone or sending screen data through a server.
>
> It uses a first-party Android capture app (`com.linkdroid.flow`) and a Tauri/Rust Windows desktop app (`com.samyukt.linkdroid`) over a USB cable. You plug in, turn on USB debugging once, tap Allow, and tap Start now. Desktop includes a floating always-on-top window, pen/highlighter/laser annotations, touch ripples, `Ctrl+H` privacy hide, and local PNG/MP4 capture.
>
> Current limits: Windows 10/11 and Android 8+ only, up to 960 px at ~25 fps (built for demos, not gaming), no phone audio yet, and early installers are unsigned (SHA-256 checksums are published with each release).
>
> Site & downloads: `<your-url>` | Source & issues: `https://github.com/kachakaran6/linkdroid`

---

## 7. Gathering Genuine Feedback & Links

- Ask 5 early testers (including from the timed setup test) to report where they got stuck, which phone brand they used, and whether any OEM USB install step tripped them up.
- Turn common OEM quirks (Xiaomi, Oppo, Vivo, Samsung) into updates on `/guides/enable-usb-debugging`.
- Ask users who write about remote-meeting setups or Android testing workflows to link to the specific guide that helped them rather than asking for generic home-page links.
