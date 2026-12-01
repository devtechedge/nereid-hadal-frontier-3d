# Verification

## Automated

- `npm run lint`: ESLint with the Next.js flat config, clean.
- `npm run typecheck`: TypeScript strict, clean. Test and e2e files are excluded.
- `npm test`: 10 Vitest unit tests for the depth and pressure model, vehicle constraints, camera presets and target identifiers.
- `npm run test:e2e`: 5 Playwright Chromium smoke tests covering scene load, camera presets, discovery scans, spotlight and sonar controls, and pilot mode entry. Software WebGL is enabled for headless runs.
- `npm run build`: static Next.js production build succeeds.
- `npm run verify`: lint, typecheck, unit tests and production build. CI adds the Playwright step and uploads its report on failure.
- `npm audit --omit=dev`: zero advisories.
- GitHub Actions runs all of the above on Node 22 with `npm ci`. CI status is green on `main`.

## Manual browser checks

Performed against the production build in Chromium through the in-app browser:

- Mission Overview renders with zero console errors.
- All five camera presets move the camera and frame their intended subjects.
- Spotlight toggle changes the label and the rendered illumination.
- Sonar pulse creates the sweep overlay and expanding rings.
- All three discovery scans update the log to 3 / 3 and open field notes.
- Pilot mode responds to keyboard input; depth changed from 3,800 m to 3,790 m while ascending.

Screenshots from the final production build are in `docs/screenshots/`: overview, ROV inspection, black smoker and marine life. A 1280x640 social preview is also included.

## Limits

Screenshots were reviewed manually, not by an automated visual regression suite. The Playwright suite verifies interaction wiring, not pixel correctness, and does not assert pilot displacement because software-rendered frame pacing is unreliable in headless CI. No physical mobile device test, numeric frame-rate benchmark or Lighthouse run was performed. These are not claimed as passing checks.

The social preview PNG is committed but GitHub's social preview upload has no API; it must be applied once from repository Settings by a signed-in account.
