# Prescriptions

- Keep the app small and dependency-free. Serve only `docs/`. Use relative asset paths for subdirectory hosting.
- Keep prescriptions on the device. Use examples for testing. Preserve entered names and dosages and the Thai Buy text. Avoid medical advice and calculations.
- Run `node --test` and use `node serve.mjs` for browser checks. Verify mobile layouts, Cancel, selection persistence and offline reloads when changing those flows.
- Update the cache version in `docs/sw.js` for changes to served assets. Keep its precache list complete.
- Keep Git local unless the owner approves a remote or deployment.
