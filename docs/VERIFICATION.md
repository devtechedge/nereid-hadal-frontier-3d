# Verification

## Automated

- `npm run lint`: ESLint with the Next.js flat config, clean.
- `npm run typecheck`: TypeScript strict, clean.
- `npm test`: Vitest unit tests for the depth and pressure model, vehicle constraints, camera presets and target identifiers.
- `npm run build`: static Next.js production build succeeds.
- `npm run verify`: runs all of the above in order.

## Manual browser checks

Performed against the production build in Chromium through the in-app browser:

- Mission Overview renders with zero console errors.
- All five camera presets move the camera and frame their intended subjects.
- Spotlight toggle changes the label and the rendered illumination.
- Sonar pulse creates the sweep overlay and expanding highlights.
- All three discovery scans update the log to 3 / 3 and open field notes.
- Pilot mode responds to keyboard input; depth changed from 3,800 m to 3,790 m while ascending.

Screenshots from the final production build are in `docs/screenshots/`: overview, ROV inspection, black smoker and marine life.

## Limits

Screenshots were captured from the running application but pixel content was reviewed by the author of this document only through the captured images, not through an automated visual regression suite. No physical mobile device test, no numeric performance benchmark and no Lighthouse run were performed. These are not claimed as passing checks.
