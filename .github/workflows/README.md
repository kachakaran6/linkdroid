# CI workflow note

Add CI only after the actual app scaffold and package scripts exist. The first workflow should run:
- dependency install using the committed lockfile,
- formatting/lint,
- TypeScript type-check,
- unit tests,
- production build,
- Rust format/lint/tests when native code exists.

Do not add a workflow with guessed commands. Verify each script in `package.json` and Cargo configuration first.
