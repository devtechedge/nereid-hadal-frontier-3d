import * as THREE from "three";
import { fbm2, fbm3, mulberry32 } from "./noise";

export function createChimneyGeometry(
  seed: number,
  height = 8,
  radius = 1.05,
): THREE.BufferGeometry {
  const geometry = new THREE.CylinderGeometry(
    radius * 0.46,
    radius,
    height,
    18,
    24,
    false,
  );
  const position = geometry.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i);
    const y = position.getY(i);
    const z = position.getZ(i);
    const h = (y + height / 2) / height;
    const angle = Math.atan2(z, x);
    const n = fbm2(
      Math.cos(angle) * 2.4 + h * 3.4,
      Math.sin(angle) * 2.4 + h * 2.6,
      seed,
      4,
    );
    const bulge = 1 + (n - 0.5) * 0.72 + Math.sin(h * 12 + seed) * 0.05;
    const taper = 1 - h * 0.32;
    const nx = x * bulge * taper + Math.sin(h * 4.1 + seed * 0.7) * h * 0.42;
    const nz = z * bulge * taper + Math.cos(h * 3.3 + seed * 0.9) * h * 0.3;
    const ny = y + (fbm2(nx * 1.3, nz * 1.3, seed + 9, 2) - 0.5) * 0.16;
    position.setXYZ(i, nx, ny, nz);
  }
  position.needsUpdate = true;
  geometry.computeVertexNormals();
  return geometry;
}

export function createRockGeometry(
  seed: number,
  radius = 1,
  detail = 2,
): THREE.BufferGeometry {
  const geometry = new THREE.IcosahedronGeometry(radius, detail);
  const position = geometry.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i) / radius;
    const y = position.getY(i) / radius;
    const z = position.getZ(i) / radius;
    const n = fbm3(x * 1.9 + seed, y * 1.9, z * 1.9, seed, 4);
    const scale = 0.68 + n * 0.66;
    position.setXYZ(
      i,
      x * radius * scale,
      y * radius * scale * 0.6,
      z * radius * scale,
    );
  }
  position.needsUpdate = true;
  geometry.computeVertexNormals();
  return geometry;
}

export function createWormTubeGeometry(
  seed: number,
  height = 1,
): THREE.BufferGeometry {
  const points: THREE.Vector2[] = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    const wobble = fbm2(i * 0.62, seed * 0.37, seed, 2);
    const radius = Math.max(0.028, 0.105 * (1 - 0.42 * t) + wobble * 0.028);
    points.push(new THREE.Vector2(radius, t * height));
  }
  const geometry = new THREE.LatheGeometry(points, 9);
  const position = geometry.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < position.count; i++) {
    const y = position.getY(i);
    const bend = (y / height) * 0.14;
    position.setX(i, position.getX(i) + Math.sin(y * 1.3 + seed) * bend);
    position.setZ(i, position.getZ(i) + Math.cos(y * 1.1 + seed) * bend);
  }
  position.needsUpdate = true;
  geometry.computeVertexNormals();
  return geometry;
}

export function createFinGeometry(span = 0.5, height = 0.35): THREE.BufferGeometry {
  const geometry = new THREE.BufferGeometry();
  const vertices = new Float32Array([
    -span * 0.5, 0, 0,
    span * 0.5, 0, 0,
    0, height, 0,
    -span * 0.5, 0, 0,
    0, height, 0,
    span * 0.22, height * 0.42, 0,
  ]);
  geometry.setAttribute("position", new THREE.BufferAttribute(vertices, 3));
  geometry.computeVertexNormals();
  return geometry;
}

export function createCrownGeometry(): THREE.BufferGeometry {
  const vertices: number[] = [];
  const blades = 7;
  for (let i = 0; i < blades; i++) {
    const angle = (i / blades) * Math.PI * 2;
    const dx = Math.cos(angle);
    const dz = Math.sin(angle);
    const tx = -dz * 0.038;
    const tz = dx * 0.038;
    const tipX = dx * 0.2;
    const tipZ = dz * 0.2;
    vertices.push(-tx, 0, -tz, tx, 0, tz, tipX, 0.27, tipZ);
    vertices.push(-tx, 0, -tz, tipX, 0.27, tipZ, dx * 0.04, 0.12, dz * 0.04);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
  geometry.computeVertexNormals();
  return geometry;
}

export function scatterPoints(
  count: number,
  seed: number,
  minRadius: number,
  maxRadius: number,
): THREE.Vector3[] {
  const rand = mulberry32(seed);
  const points: THREE.Vector3[] = [];
  for (let i = 0; i < count; i++) {
    const angle = rand() * Math.PI * 2;
    const radius = minRadius + rand() * (maxRadius - minRadius);
    points.push(
      new THREE.Vector3(
        Math.cos(angle) * radius,
        0,
        Math.sin(angle) * radius,
      ),
    );
  }
  return points;
}
