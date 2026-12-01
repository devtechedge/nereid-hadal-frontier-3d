# Controls

## Camera

Drag to orbit, right-drag to pan, scroll or pinch to zoom. Distance is limited to 3 to 95 units and the camera cannot pass below the horizon. The reset expedition button restores camera, lights and discovery state.

Five presets are available from the bottom bar:

1. Mission Overview: the full vent field and trench.
2. ROV Inspection: the research vehicle from its front-left quarter.
3. Black Smoker: the main chimney.
4. Life Around the Vents: the tube-worm colonies and nearby fauna.
5. Abyssal Canyon: the trench walls and distant terrain.

Selecting a preset smoothly moves the camera and its orbit target. Controls are suspended while the transition runs.

## Pilot mode

Switch to Pilot in the Vehicle Controls panel. The camera follows the vehicle from a fixed chase offset.

- W / S: forward and reverse along the vehicle heading.
- A / D: lateral movement.
- Q / E: descend and ascend.
- On touch devices, use the six-button pad above the preset bar.

Movement accelerates and damps rather than snapping. The vehicle is clamped inside the exploration volume and pushed out of the major chimney volumes when it flies low enough to hit them. Depth increases as the vehicle descends; pressure is computed from the displayed depth with the simplified model `P = 1 + 0.1013 x depth` bar.

## Equipment

- Lights On / Off toggles both forward spotlights and their visible beams. The slider changes intensity and the illumination on nearby geometry.
- Sonar Pulse starts an expanding sweep and briefly marks nearby survey targets. The interface also shows a short-lived sweep readout.
- Scan in the Discovery Log records the black smoker, the tube-worm colony or the vent crab. A successful scan reveals the target's name and opens its field notes. The panel counter and progress bar reflect the discovery state.

Clicking a target in the 3D scene also opens its field notes.
