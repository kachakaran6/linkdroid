# UX-01 · Install shared tokens on desktop + Android

```
[paste 00-CONTEXT-BLOCK]

TASK UX-01. Make both apps read the same design tokens.

Desktop:
- Inspect how colors/themes are currently defined (Tailwind v4 config, CSS, useAppStore.ts).
- Add design-tokens/tokens.css as src/styles/tokens.css and import it once at the app root.
- Map tokens into Tailwind via @theme inline (check Tailwind v4 docs; tell me what you verified).
- Theme switch (Light/Dark/System) sets data-theme on <html>; System removes the attribute.
- Replace hard-coded colors in existing components with token classes/variables. List every replacement.

Android:
- Inspect the existing Theme/Color files.
- Add android/LinkDroidTheme.kt into com.linkdroid.flow.ui.theme and wire LinkDroidTheme at the app root.
- Remove the old color definitions only after nothing references them.

Acceptance:
- grep for hex colors outside token files returns nothing (both repos' UI code).
- Screenshots of the existing Home screen, light and dark, on both platforms look palette-identical.
- lint, typecheck, tests, builds pass.
```
