# Architecture

## Loading boundary

`src/app/page.tsx` renders a small client wrapper (`ClientExperience.tsx`) that dynamically imports `Experience.tsx` with `ssr: false`. WebGL setup, canvas creation and all Three.js code therefore stay out of the server render. The wrapper shows `LoadingScreen.tsx` until the scene chunk arrives.

`Experience.tsx` checks for WebGL before mounting the canvas. If no context is available it renders `WebGLFallback.tsx`. It also mirrors `prefers-reduced-motion` into a mutable `motion` flag read by animation loops.

## Scene layer

`NereidScene.tsx` composes the independent scene systems:

- `SceneEnvironment` installs a PMREM environment generated locally from `RoomEnvironment`, plus exponential fog and the background colour.
- `UnderwaterLighting` supplies ambient, hemisphere, directional key light, slow fill variation and an observer lamp that follows the camera.
- `TrenchTerrain` builds the displaced seabed, canyon walls, boulders, distant silhouettes and dark crevices.
- `HydrothermalVents` builds four irregular chimneys, terraces, sulphur spires, glowing mouths and their plumes.
- `TubeWormColony`, `VentCrabs`, `AbyssalFish` and `MicroLife` provide the ecosystem.
- `WaterParticles` and `HydrothermalPlumes` use custom point shaders for suspended matter and rising vent fluid.
- `ResearchSubmersible` owns vehicle geometry, movement, the tether, the spotlights and the visible beams.
- `SonarEffects` renders the sweep and target highlights.
- `CameraController` owns orbit controls, preset transitions and the pilot chase camera.

## State layer

`src/lib/explorationState.ts` combines a Zustand store for UI-facing state with two mutable objects for per-frame data: `vehicle` (position, velocity, heading, tether anchor) and `input` (movement axes). Animation loops read and write those objects without triggering renders. The submersible pushes depth, heading and power into the store four times per second.

`sonarState` holds the pulse start time; `motion.reduced` holds the accessibility preference.

## Geometry and materials

`src/lib/geometry.ts` deforms cylinders and icosahedra with deterministic value noise to make chimneys, rocks and worm tubes. `src/lib/textures.ts` paints small canvas textures for rock, mineral, sediment, hull and sulphur. `src/lib/materials.ts` creates the shared PBR material set once. `src/lib/noise.ts` provides seeded randomness so the scene is reproducible.

## Why this split

Each system owns its own animation and disposal. Adding a new organism or equipment module does not require editing the scene root beyond one import. Pure rules (depth, pressure, collision, preset definitions) live in `src/lib` where they can be unit tested without a WebGL context.
