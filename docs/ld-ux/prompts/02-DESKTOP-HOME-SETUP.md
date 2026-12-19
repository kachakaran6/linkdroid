# UX-02 + UX-03 · Desktop Home with auto-advancing setup

```
[paste 00-CONTEXT-BLOCK]

TASK UX-02. Replace the Welcome, First-Time USB Setup, Device Dashboard and Device Connection screens with ONE adaptive Home screen (spec §5.1 and §4).

Requirements
- Layout: left StatusRing (glass), right headline + sub + GlassCard checklist (Cable, USB debugging, Allow on phone, Start sharing). Footer hint line from COPY-DECK.
- States driven by a single derived value from device state: NoPhone | NeedsDebugging | WaitingAllow | Installing | Ready | Live | Error. Put the mapping in a pure, unit-tested function.
- Checklist rows tick automatically from device state polling/events that already exist. No "Next" buttons.
- Exactly one primary button on screen, and only in Ready/Error. In Ready, auto-connect if the "Connect automatically" setting is on (default on after first success).
- "Show me how" appears after 20 s of NoPhone/NeedsDebugging. It expands the 3-step "Build number → USB debugging" guide inline (COPY-DECK body.debug), not a new page.
- Glass only on the ring and checklist card; page uses .ld-backdrop.
- Animations: 200 ms state transitions with the token easing; reduced motion respected.

TASK UX-03 (same PR is fine only if small, otherwise separate)
- Navigation becomes Home / Live / Library + a gear for Settings. Move Shortcuts, Diagnostics, About inside Settings as sections. Move Meeting guide into a sheet opened from the Meeting button.

Do NOT change mirroring.rs, input.rs, or any Rust logic except exposing existing state if truly needed (tell me first).

Acceptance: UX-CHECKLIST sections B, C, D for desktop Home. Provide light+dark screenshots of all 6 states (use a dev state switcher or mocked state).
```
