# Review a UI change (use a different AI than the one that built it)

```
Act as a skeptical product designer + QA lead. Review this diff/screenshots against UI-UX-MASTER-SPEC.md, COPY-DECK.md and UX-CHECKLIST.md.
Report, in order of severity:
1. Screens with more than one primary button or more than 30 setup words
2. Hard-coded colors, spacing, or strings
3. Steps the app could auto-detect but asks the user to click
4. Glass misuse (text-heavy glass, nested glass, glass over the phone stage, missing backdrop)
5. Light/dark mismatches or desktop-vs-Android inconsistencies
6. Accessibility: contrast on glass, touch targets, labels, color-only status
7. Performance risks (backdrop-filter on large areas, animations that jank)
8. Anything that changed streaming/ADB behavior (should be nothing)
Give exact fixes. Mark anything you cannot verify as UNVERIFIED. Verdict: APPROVE or CHANGES NEEDED.
```
