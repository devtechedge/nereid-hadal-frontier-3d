import * as THREE from "three";
import { fbm2, noise2 } from "./noise";

type Pixel = [number, number, number];
type Painter = (u: number, v: number) => Pixel;

const cache = new Map<string, THREE.Texture | null>();

function make(key: string, size: number, paint: Painter): THREE.Texture | null {
  if (cache.has(key)) return cache.get(key) ?? null;
  if (typeof document === "undefined") {
    cache.set(key, null);
    return null;
  }
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    cache.set(key, null);
    return null;
  }
  const image = ctx.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const [r, g, b] = paint(x / size, y / size);
      const i = (y * size + x) * 4;
      image.data[i] = Math.max(0, Math.min(255, r));
      image.data[i + 1] = Math.max(0, Math.min(255, g));
      image.data[i + 2] = Math.max(0, Math.min(255, b));
      image.data[i + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  cache.set(key, texture);
  return texture;
}

export function rockTexture(): THREE.Texture | null {
  return make("rock", 256, (u, v) => {
    const n = fbm2(u * 7, v * 7, 11, 4);
    const veins = Math.pow(Math.abs(noise2(u * 14, v * 9, 31) - 0.5) * 2, 6);
    const c = 26 + n * 48 + veins * 16;
    return [c * 0.78, c * 0.95, c * 1.12];
  });
}

export function mineralTexture(): THREE.Texture | null {
  return make("mineral", 256, (u, v) => {
    const n = fbm2(u * 9, v * 9, 47, 5);
    const band = Math.sin(v * 34 + n * 6) * 0.5 + 0.5;
    const rust = Math.pow(n, 3) * (0.4 + band * 0.6);
    const base = 20 + n * 34 + band * 12;
    return [base + rust * 92, base * 0.82 + rust * 38, base * 0.72 + rust * 12];
  });
}

export function sedimentTexture(): THREE.Texture | null {
  return make("sediment", 256, (u, v) => {
    const n = fbm2(u * 12, v * 12, 73, 3);
    const speck = noise2(u * 60, v * 60, 19) > 0.92 ? 34 : 0;
    const c = 24 + n * 30 + speck;
    return [c * 0.95, c * 1.02, c * 1.08];
  });
}

export function hullTexture(): THREE.Texture | null {
  return make("hull", 256, (u, v) => {
    const brush = Math.sin(v * 220) * 3.5 + noise2(u * 20, v * 90, 5) * 10;
    const c = 96 + brush;
    return [c * 0.92, c * 0.98, c * 1.05];
  });
}

export function sulphurTexture(): THREE.Texture | null {
  return make("sulphur", 128, (u, v) => {
    const n = fbm2(u * 10, v * 10, 91, 3);
    return [150 + n * 70, 118 + n * 62, 38 + n * 44];
  });
}
