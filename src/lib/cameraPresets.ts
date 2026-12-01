export interface CameraPreset {
  id: string;
  label: string;
  caption: string;
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
}

export const CAMERA_PRESETS: CameraPreset[] = [
  {
    id: "overview",
    label: "Mission Overview",
    caption: "Full vent field and surrounding trench",
    position: [24, 15, 30],
    target: [0, 3.2, -1],
    fov: 48,
  },
  {
    id: "rov",
    label: "ROV Inspection",
    caption: "Close study of the research vehicle",
    position: [3.0, 7.8, 6.0],
    target: [7.2, 5.1, 7.4],
    fov: 45,
  },
  {
    id: "smoker",
    label: "Black Smoker",
    caption: "The primary hydrothermal chimney",
    position: [6.8, 7.4, 12.2],
    target: [0, 5.2, 0],
    fov: 44,
  },
  {
    id: "life",
    label: "Life Around the Vents",
    caption: "Tube worms, crabs and vent fauna",
    position: [-1.4, 3.4, 9.6],
    target: [1.6, 1.6, 2.2],
    fov: 46,
  },
  {
    id: "canyon",
    label: "Abyssal Canyon",
    caption: "Trench walls and distant terrain",
    position: [2, 11, 34],
    target: [0, 6, -16],
    fov: 52,
  },
];

export const DEFAULT_PRESET = CAMERA_PRESETS[0];
