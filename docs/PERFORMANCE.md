# Performance

## Instancing

Canyon rocks, boulders, distant silhouettes, crevices, tube worms, worm crowns, shrimp, snails and hull fasteners are instanced. This keeps repeated geometry to a small number of draw calls.

## Reuse

Materials are created once in `materials.ts` and shared. Canvas textures are cached by key. Procedural geometries are memoised in each component. The animation loop uses module-level scratch objects rather than allocating vectors per frame.

## Frame loop

`useFrame` mutates Three.js objects directly. React state is only written by the throttled telemetry update (every 0.25 seconds) and by user actions. Points shaders move particles on the GPU, so particle counts do not cost per-frame JavaScript work.

## Render settings

- Device pixel ratio is capped at 1.75.
- Shadow map is 1024 with PCF filtering; only key objects cast shadows.
- Exponential fog hides distant geometry and reduces the need for far detail.
- Transparent effects disable depth writing and are kept to a small number of layers.
- Bloom and post-processing are deliberately omitted to avoid overdraw and washed-out highlights.
- `prefers-reduced-motion` slows ambient movement to a quarter speed instead of stopping it.

## Honest limits

No numeric frame-rate benchmark has been recorded for this project. Visual review was performed in Chromium at desktop viewport size; mobile layout was checked structurally but not on a physical device.
