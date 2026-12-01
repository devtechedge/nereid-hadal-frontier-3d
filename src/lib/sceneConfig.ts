export interface Vec3Like {
  x: number;
  y: number;
  z: number;
}

export const WORLD = {
  baseDepth: 3800,
  // 1 scene unit of altitude is treated as 4 metres for the depth readout.
  metresPerUnit: 4,
  vehicleStart: { x: 8.2, y: 5.1, z: 7.4 } as Vec3Like,
  tetherAnchor: { x: 13.5, y: 17, z: 15 } as Vec3Like,
  bounds: {
    minX: -22,
    maxX: 22,
    minZ: -28,
    maxZ: 20,
    minY: 1.6,
    maxY: 15,
  },
  fog: {
    near: 12,
    far: 78,
    color: "#03101a",
  },
};

export interface DiscoveryTarget {
  id: string;
  name: string;
  category: string;
  position: Vec3Like;
  summary: string;
  detail: string;
  reading: string;
}

export const TARGETS = {
  smoker: {
    id: "smoker",
    name: "Primary black smoker",
    category: "Hydrothermal formation",
    position: { x: 0, y: 6.4, z: 0 },
    summary:
      "Tall sulphide chimney venting superheated, mineral-rich fluid into near-freezing water.",
    detail:
      "The chimney grows where hot hydrothermal fluid meets cold seawater. Metal sulphides precipitate on contact, building the layered, irregular tower. The amber glow at the mouth is heat and mineral deposition, not flame.",
    reading: "Vent fluid approx. 310 C / ambient 2 C",
  },
  tubeworms: {
    id: "tubeworms",
    name: "Giant tube-worm colony",
    category: "Vent fauna",
    position: { x: 2.6, y: 1.6, z: 2.8 },
    summary:
      "Dense cluster of pale tubes crowned with red plumes, anchored in warm sediment near the vent.",
    detail:
      "These worms have no mouth or gut. Symbiotic bacteria inside their trophosome convert hydrogen sulphide from the vent into energy. The blood-red crowns are rich in haemoglobin adapted to bind both oxygen and sulphide.",
    reading: "Colony approx. 40 individuals / 0.3 to 1.8 m",
  },
  crab: {
    id: "crab",
    name: "Vent crab",
    category: "Vent fauna",
    position: { x: -1.9, y: 0.9, z: 2.2 },
    summary:
      "A pale, segmented crab picking across sulphide rubble at the edge of the vent field.",
    detail:
      "Vent crabs graze on bacteria and organic debris. Their legs and claws are adapted to clamber over unstable mineral crusts in total darkness, guided by chemical and tactile cues rather than sight.",
    reading: "Carapace approx. 12 cm / crawling",
  },
} as const;

export type TargetId = keyof typeof TARGETS;
export const TARGET_IDS = Object.keys(TARGETS) as TargetId[];

export function depthAt(altitude: number): number {
  return WORLD.baseDepth + (WORLD.vehicleStart.y - altitude) * WORLD.metresPerUnit;
}

// Clearly stated simplified hydrostatic model used by the HUD.
export function pressureAt(depth: number): number {
  return 1 + depth * 0.1013;
}
