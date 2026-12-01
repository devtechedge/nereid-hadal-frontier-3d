# NEREID - THE HADAL FRONTIER

An expedition into the darkness beneath the ocean.

NEREID is a cinematic, interactive deep-ocean exploration experience. You remotely operate a tethered research submersible above a hydrothermal vent field roughly 3,800 metres below the surface, surveying black smokers, mineral terrain and the organisms that live around them.

Everything in the scene is generated procedurally in the browser. There are no downloaded 3D models, no remote textures, no backend, no database and no required environment variables.

![Mission Overview](docs/screenshots/01-overview.jpg)

| ROV inspection | Black smoker | Life around the vents |
| --- | --- | --- |
| ![ROV](docs/screenshots/02-rov-inspection.jpg) | ![Smoker](docs/screenshots/03-black-smoker.jpg) | ![Fauna](docs/screenshots/04-marine-life.jpg) |

## Main visual concept

The composition has three deliberate layers. In the foreground, a titanium-hulled research vehicle with an observation dome, protective frame, six ducted thrusters, spotlights, navigation lights, side pods, a manipulator arm, camera and sonar gear, and a flexible umbilical cable. In the midground, a cluster of irregular sulphide chimneys with terraced mineral deposits, warm vent mouths and rising hydrothermal plumes. In the background, layered basalt canyon walls and distant silhouettes fading into fog.

Giant tube worms, vent crabs, abyssal fish, translucent shrimp and marine snow animate quietly throughout. Cold cyan vehicle illumination is set against the amber heat of the vents.

This is a fictional environment. It does not reconstruct any real trench or expedition.

## Interactive features

- Five camera viewpoints with smooth transitions: Mission Overview, ROV Inspection, Black Smoker, Life Around the Vents and Abyssal Canyon.
- Orbit, pan and zoom controls with sensible distance and polar-angle limits, plus a reset.
- Pilot mode with keyboard or on-screen movement of the submersible inside a bounded area, with simplified collision against the major chimneys.
- Toggleable forward spotlights with adjustable intensity and visible water beams.
- A sonar pulse with expanding sweep rings and temporary target highlights.
- A discovery scanner for three targets: the primary black smoker, the tube-worm colony and a vent crab. Successful scans open field notes and fill the discovery log.
- Live depth, simplified pressure, heading and power readouts.
- Reduced-motion support and a WebGL fallback screen.

## Controls

| Input | Action |
| --- | --- |
| Drag | Orbit the camera |
| Right drag | Pan the camera |
| Scroll / pinch | Zoom |
| W / S | Pilot forward / reverse |
| A / D | Pilot lateral |
| Q / E | Pilot descend / ascend |
| On-screen D-pad | Same movement on touch devices |

Switch between Orbit and Pilot in the Vehicle Controls panel. Select a viewpoint from the bar at the bottom of the screen.

## Technology stack

- Next.js 16 App Router, React 19, TypeScript strict
- Three.js r187, React Three Fiber 9, Drei 10
- Zustand for expedition state
- Plain CSS for the HUD
- Vitest for pure-logic tests
- Static deployment on Vercel

## Architecture

The 3D scene is loaded client-side with a dynamic import and server-side rendering disabled. Scene components live in `src/components/scene`, interface components in `src/components/interface`, and shared configuration, materials, procedural geometry, noise, collision and state in `src/lib`.

See `docs/ARCHITECTURE.md`, `docs/CONTROLS.md`, `docs/PERFORMANCE.md` and `docs/VERIFICATION.md` for detail.

## Local development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

Checks:

```bash
npm run verify        # lint, typecheck, unit tests and production build
npm run lint
npm run typecheck
npm test
```

## Vercel deployment

The repository is ready to import into Vercel as a standard Next.js project. The build command is `npm run build` and the output directory is `.next`. No environment variables are needed.

With the Vercel CLI authenticated:

```bash
vercel link
vercel --prod
```

Every push to `main` produces a production deployment.

## Performance considerations

Repeated meshes use instancing. Geometries and materials are created once and reused. The animation loop mutates Three.js objects directly and never calls React state setters per frame; HUD telemetry is throttled to four updates per second. Device pixel ratio is capped at 1.75, shadow map resolution is 1024, transparent overdraw is kept low, and reduced-motion preferences slow rather than stop ambient movement.

## Licence

MIT. See `LICENSE`.
