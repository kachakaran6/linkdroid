# UX-CHECKLIST.md — Prove it is simple and premium

## A. Timed setup test (the real test)
Use a **factory-fresh-feeling** phone (USB debugging off, LinkDroid not installed) and someone who has never seen the app. Don't help. Time with a stopwatch.
- [ ] Person 1 finished in ≤ 2:00
- [ ] Person 2 finished in ≤ 2:00
- [ ] Person 3 finished in ≤ 2:00
- [ ] Person 4 finished in ≤ 2:00
- [ ] Person 5 finished in ≤ 2:00
- [ ] Median ≤ 2:00, nobody asked for help
- [ ] Slowest step identified and fixed; retest
- [ ] Repeat connection (plug → live) ≤ 10 s, measured 3×
Record: device brand, Android version, time per step, where they hesitated.

## B. Simplicity rules (every screen)
- [ ] Exactly one primary button
- [ ] ≤ 30 words in setup screens
- [ ] No jargon (ADB, MediaProjection, serial, codec) outside Settings → Advanced
- [ ] No step that the app could detect itself requires a Next button
- [ ] Every string comes from COPY-DECK.md
- [ ] Back is never needed to recover from an error

## C. Visual parity (desktop vs Android)
- [ ] Both read colors only from tokens (grep for hex values outside token files = 0)
- [ ] Light and dark screenshots of Home on both platforms, side by side, same palette
- [ ] Same radii, same type scale, same status colors
- [ ] Glass used only on cards/toolbar/sheet/ring, max 2 layers per screen
- [ ] Backdrop glows visible and subtle (not neon)
- [ ] Glass fallback tested (desktop: disable backdrop-filter; text still readable)

## D. Polish
- [ ] Press feedback on every button; transitions 120–320 ms; reduced motion honored
- [ ] Empty, loading, error, success states exist for Home on both platforms
- [ ] No layout jump when states change
- [ ] Toolbar auto-hides and reliably returns
- [ ] Window resize/minimize/maximize still smooth with glass enabled (performance check)
- [ ] Android: works on a mid-range device (e.g. the Vivo test phone) without jank

## E. Accessibility
- [ ] AA contrast for text on glass, light + dark
- [ ] 44 px / 48 dp touch targets
- [ ] Visible keyboard focus (desktop)
- [ ] Icon-only buttons labeled; screen reader reads status changes
- [ ] Status never conveyed by color alone

## F. Safety (unchanged)
- [ ] Recording shows consent dialog + indicator
- [ ] Android shows persistent "sharing" notification
- [ ] No network calls; no new dependencies without approval
- [ ] `npm run lint/typecheck/test/build`, `cargo test`, `gradlew testDebugUnitTest` still pass
