import { create } from "zustand";
import { DEFAULT_PRESET } from "./cameraPresets";
import { TARGET_IDS, WORLD, type TargetId, type Vec3Like } from "./sceneConfig";

export type PilotMode = "orbit" | "pilot";

interface ExplorationState {
  mode: PilotMode;
  presetId: string;
  transitionNonce: number;
  spotlightsOn: boolean;
  spotlightIntensity: number;
  sonarNonce: number;
  selectedTarget: TargetId | null;
  scanned: Record<TargetId, boolean>;
  panelOpen: boolean;
  depth: number;
  heading: number;
  power: number;
  status: string;
  setMode: (mode: PilotMode) => void;
  setPreset: (presetId: string) => void;
  toggleSpotlights: () => void;
  setSpotlightIntensity: (value: number) => void;
  triggerSonar: () => void;
  selectTarget: (id: TargetId | null) => void;
  scanTarget: (id: TargetId) => void;
  setPanelOpen: (open: boolean) => void;
  setStatus: (status: string) => void;
  updateTelemetry: (depth: number, heading: number, power: number) => void;
  reset: () => void;
}

const emptyScans = (): Record<TargetId, boolean> =>
  TARGET_IDS.reduce(
    (acc, id) => ({ ...acc, [id]: false }),
    {} as Record<TargetId, boolean>,
  );

export const useExploration = create<ExplorationState>((set) => ({
  mode: "orbit",
  presetId: DEFAULT_PRESET.id,
  transitionNonce: 0,
  spotlightsOn: true,
  spotlightIntensity: 1,
  sonarNonce: 0,
  selectedTarget: null,
  scanned: emptyScans(),
  panelOpen: false,
  depth: WORLD.baseDepth,
  heading: 0,
  power: 87,
  status: "SYSTEMS NOMINAL",
  setMode: (mode) => set({ mode, status: mode === "pilot" ? "PILOT CONTROL" : "SYSTEMS NOMINAL" }),
  setPreset: (presetId) =>
    set((s) => ({
      presetId,
      mode: "orbit",
      transitionNonce: s.transitionNonce + 1,
      status: "CAMERA TRANSIT",
    })),
  toggleSpotlights: () => set((s) => ({ spotlightsOn: !s.spotlightsOn })),
  setSpotlightIntensity: (spotlightIntensity) => set({ spotlightIntensity }),
  triggerSonar: () => set((s) => ({ sonarNonce: s.sonarNonce + 1 })),
  selectTarget: (selectedTarget) => set({ selectedTarget, panelOpen: selectedTarget !== null }),
  scanTarget: (id) =>
    set((s) => ({
      scanned: { ...s.scanned, [id]: true },
      selectedTarget: id,
      panelOpen: true,
    })),
  setPanelOpen: (panelOpen) => set({ panelOpen }),
  setStatus: (status) => set({ status }),
  updateTelemetry: (depth, heading, power) => set({ depth, heading, power }),
  reset: () =>
    set((s) => ({
      mode: "orbit",
      presetId: DEFAULT_PRESET.id,
      transitionNonce: s.transitionNonce + 1,
      spotlightsOn: true,
      spotlightIntensity: 1,
      selectedTarget: null,
      scanned: emptyScans(),
      panelOpen: false,
      status: "SYSTEMS NOMINAL",
    })),
}));

// Mutable live vehicle state. Animation reads/writes this object directly so the
// render loop never triggers React state updates. HUD telemetry is throttled into
// the Zustand store by the submersible component.
export const vehicle = {
  position: { ...WORLD.vehicleStart } as Vec3Like,
  velocity: { x: 0, y: 0, z: 0 } as Vec3Like,
  heading: 0,
  roll: 0,
  tetherAnchor: { ...WORLD.tetherAnchor } as Vec3Like,
};

export const sonarState = {
  startedAt: -1000,
};

// Shared manual-input state, written by keyboard and touch controls, read by the
// submersible animation loop. Kept outside React so input never re-renders the scene.
export const input = {
  forward: 0,
  strafe: 0,
  vertical: 0,
};

export function clearInput(): void {
  input.forward = 0;
  input.strafe = 0;
  input.vertical = 0;
}

export const motion = {
  reduced: false,
};
