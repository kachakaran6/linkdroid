# PULL REQUEST REVIEW PROMPT

Review the current branch diff against the base branch. Do not modify files.

Read `CONSTRAINTS.md`, `ARCHITECTURE.md`, `DECISIONS.md`, and `CHECKLIST.md`.

Look for:
1. Functional defects and regressions.
2. Security/privacy issues.
3. Unapproved dependencies or invented APIs.
4. Architecture boundary violations.
5. Missing error/loading/unauthorized/disconnected states.
6. Accessibility and design-token violations.
7. Missing or weak tests.
8. Claims not supported by actual command output.

Return findings ordered by severity, with file and line references. If no issues are found, say what was inspected and what could not be verified. Do not claim runtime correctness without running the application on supported hardware.
