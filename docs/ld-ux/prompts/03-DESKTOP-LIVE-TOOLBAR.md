# UX-04 · Desktop Live view with floating glass toolbar

```
[paste 00-CONTEXT-BLOCK]

TASK UX-04. Rebuild the toolbar around the existing PhoneStage (spec §5.2).

- One floating glass pill, bottom-center, groups separated by hairlines: Navigate (Back, Home, Recents) · Draw (Pen, Highlighter, Laser) · Capture (Screenshot, Record) · View (Float window, Meeting mode) · Privacy · More (⋯ menu holds Vol+, Vol-, Text input, Clipboard push, Clear drawings, Settings).
- Max 9 visible controls. Lucide icons only, 20px, tooltip + aria-label on each.
- Auto-hide after 3 s of no pointer movement; mouse move or Ctrl+Shift+H brings it back. Never hide while a menu is open or while drawing.
- Recording: confirmation modal first (COPY-DECK), then a red pill with timer that is always visible.
- Meeting mode = a toolbar toggle: hides chrome, shows the share guide sheet once.
- Glass must never sit over the phone stage content except the toolbar pill itself.

Keep all existing behaviors and shortcuts working. No Rust changes.
Acceptance: UX-CHECKLIST B, C, D. Verify resize/maximize with glass enabled stays smooth; report the observation.
```
