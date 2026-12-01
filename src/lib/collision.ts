import { WORLD, type Vec3Like } from "./sceneConfig";

export interface Obstacle {
  x: number;
  z: number;
  radius: number;
  top: number;
}

// Simplified collision volumes for the major chimneys and boulders.
export const OBSTACLES: Obstacle[] = [
  { x: 0, z: 0, radius: 2.3, top: 10 },
  { x: -4.6, z: -3.2, radius: 1.6, top: 6.2 },
  { x: 5.2, z: -4.6, radius: 1.5, top: 5.4 },
  { x: -2.8, z: 4.6, radius: 1.1, top: 3.2 },
  { x: 8.4, z: -1.2, radius: 1.2, top: 3.6 },
];

export function clampToBounds(position: Vec3Like): Vec3Like {
  const b = WORLD.bounds;
  return {
    x: Math.min(b.maxX, Math.max(b.minX, position.x)),
    y: Math.min(b.maxY, Math.max(b.minY, position.y)),
    z: Math.min(b.maxZ, Math.max(b.minZ, position.z)),
  };
}

export function resolveObstacles(position: Vec3Like): Vec3Like {
  const result = { ...position };
  for (const o of OBSTACLES) {
    if (result.y > o.top + 0.8) continue;
    const dx = result.x - o.x;
    const dz = result.z - o.z;
    const dist = Math.hypot(dx, dz);
    const min = o.radius + 0.9;
    if (dist < min) {
      const angle = dist < 0.001 ? 0 : Math.atan2(dz, dx);
      result.x = o.x + Math.cos(angle) * min;
      result.z = o.z + Math.sin(angle) * min;
    }
  }
  return result;
}

export function constrainVehicle(position: Vec3Like): Vec3Like {
  return resolveObstacles(clampToBounds(position));
}
