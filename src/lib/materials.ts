import * as THREE from "three";
import {
  hullTexture,
  mineralTexture,
  rockTexture,
  sedimentTexture,
  sulphurTexture,
} from "./textures";

export interface SceneMaterials {
  titanium: THREE.MeshStandardMaterial;
  brushed: THREE.MeshStandardMaterial;
  polymer: THREE.MeshStandardMaterial;
  glass: THREE.MeshPhysicalMaterial;
  cyanGlow: THREE.MeshStandardMaterial;
  amberGlow: THREE.MeshStandardMaterial;
  violetGlow: THREE.MeshStandardMaterial;
  cyanDim: THREE.MeshStandardMaterial;
  rock: THREE.MeshStandardMaterial;
  mineral: THREE.MeshStandardMaterial;
  sediment: THREE.MeshStandardMaterial;
  sulphur: THREE.MeshStandardMaterial;
  wormTube: THREE.MeshStandardMaterial;
  wormCrown: THREE.MeshStandardMaterial;
  crab: THREE.MeshStandardMaterial;
  fish: THREE.MeshStandardMaterial;
  fishBelly: THREE.MeshStandardMaterial;
  shrimp: THREE.MeshPhysicalMaterial;
}

let cached: SceneMaterials | null = null;

export function getMaterials(): SceneMaterials {
  if (cached) return cached;

  const rockMap = rockTexture();
  const mineralMap = mineralTexture();
  const sedimentMap = sedimentTexture();
  const hullMap = hullTexture();
  const sulphurMap = sulphurTexture();

  cached = {
    titanium: new THREE.MeshStandardMaterial({
      color: "#b9c6cd",
      metalness: 0.88,
      roughness: 0.34,
      map: hullMap,
      envMapIntensity: 1.1,
    }),
    brushed: new THREE.MeshStandardMaterial({
      color: "#c2ccd2",
      metalness: 0.86,
      roughness: 0.42,
      map: hullMap,
      envMapIntensity: 1,
    }),
    polymer: new THREE.MeshStandardMaterial({
      color: "#101c26",
      metalness: 0.18,
      roughness: 0.78,
    }),
    glass: new THREE.MeshPhysicalMaterial({
      color: "#8fd5e6",
      metalness: 0,
      roughness: 0.09,
      transmission: 0.9,
      thickness: 0.7,
      ior: 1.33,
      transparent: true,
      opacity: 0.92,
      envMapIntensity: 1.4,
    }),
    cyanGlow: new THREE.MeshStandardMaterial({
      color: "#1a5f6d",
      emissive: "#4fe3ff",
      emissiveIntensity: 2.4,
      roughness: 0.3,
      metalness: 0.1,
    }),
    amberGlow: new THREE.MeshStandardMaterial({
      color: "#6b2f12",
      emissive: "#ff8a32",
      emissiveIntensity: 2.2,
      roughness: 0.5,
    }),
    violetGlow: new THREE.MeshStandardMaterial({
      color: "#3a2a6b",
      emissive: "#9a7bff",
      emissiveIntensity: 1.6,
      roughness: 0.4,
    }),
    cyanDim: new THREE.MeshStandardMaterial({
      color: "#153846",
      emissive: "#2c7f95",
      emissiveIntensity: 0.9,
      roughness: 0.6,
    }),
    rock: new THREE.MeshStandardMaterial({
      color: "#3c4d59",
      roughness: 0.95,
      metalness: 0.04,
      map: rockMap,
      flatShading: false,
    }),
    mineral: new THREE.MeshStandardMaterial({
      color: "#4b3b33",
      roughness: 0.86,
      metalness: 0.18,
      map: mineralMap,
    }),
    sediment: new THREE.MeshStandardMaterial({
      color: "#41515d",
      roughness: 1,
      metalness: 0,
      map: sedimentMap,
    }),
    sulphur: new THREE.MeshStandardMaterial({
      color: "#b99235",
      roughness: 0.72,
      metalness: 0.06,
      map: sulphurMap,
    }),
    wormTube: new THREE.MeshStandardMaterial({
      color: "#d8cfae",
      roughness: 0.8,
      metalness: 0,
    }),
    wormCrown: new THREE.MeshStandardMaterial({
      color: "#b1242c",
      emissive: "#5a0c12",
      emissiveIntensity: 0.35,
      roughness: 0.72,
      side: THREE.DoubleSide,
    }),
    crab: new THREE.MeshStandardMaterial({
      color: "#c9bda1",
      roughness: 0.7,
      metalness: 0.05,
    }),
    fish: new THREE.MeshStandardMaterial({
      color: "#4d6a7d",
      roughness: 0.62,
      metalness: 0.12,
    }),
    fishBelly: new THREE.MeshStandardMaterial({
      color: "#8fa6b3",
      roughness: 0.68,
    }),
    shrimp: new THREE.MeshPhysicalMaterial({
      color: "#7fb4bd",
      roughness: 0.4,
      transmission: 0.4,
      thickness: 0.15,
      transparent: true,
      opacity: 0.5,
    }),
  };

  return cached;
}
