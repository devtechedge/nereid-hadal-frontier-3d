"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { createCrownGeometry, createWormTubeGeometry } from "@/lib/geometry";
import { getMaterials } from "@/lib/materials";
import { motion, useExploration } from "@/lib/explorationState";

const dummy = new THREE.Object3D();

interface Colony {
  x: number;
  z: number;
  count: number;
  spread: number;
  seed: number;
}

const COLONIES: Colony[] = [
  { x: 2.6, z: 2.8, count: 52, spread: 2.6, seed: 12 },
  { x: -3.6, z: 2.4, count: 34, spread: 1.9, seed: 27 },
  { x: 4.6, z: 1.2, count: 28, spread: 1.7, seed: 41 },
];

interface Worm {
  x: number;
  z: number;
  height: number;
  width: number;
  phase: number;
  rotation: number;
}

function makeWorms(colony: Colony): Worm[] {
  const golden = 2.399963;
  return Array.from({ length: colony.count }, (_, i) => {
    const radius = colony.spread * Math.sqrt((i + 0.5) / colony.count);
    const angle = i * golden + colony.seed;
    const jitter = Math.sin(i * 17.13 + colony.seed) * 0.18;
    return {
      x: colony.x + Math.cos(angle) * (radius + jitter),
      z: colony.z + Math.sin(angle) * (radius + jitter),
      height: 0.55 + Math.abs(Math.sin(i * 2.71 + colony.seed)) * 1.25,
      width: 0.75 + Math.abs(Math.cos(i * 1.37)) * 0.5,
      phase: i * 0.71 + colony.seed,
      rotation: angle,
    };
  });
}

export default function TubeWormColony() {
  const materials = getMaterials();
  const selectTarget = useExploration((s) => s.selectTarget);
  const tubeRef = useRef<THREE.InstancedMesh>(null);
  const crownRef = useRef<THREE.InstancedMesh>(null);

  const worms = useMemo(() => COLONIES.flatMap(makeWorms), []);
  const tubeGeometry = useMemo(() => createWormTubeGeometry(9, 1), []);
  const crownGeometry = useMemo(() => createCrownGeometry(), []);

  const setMatrices = (time: number) => {
    worms.forEach((worm, i) => {
      const sway = Math.sin(time * 0.62 + worm.phase) * (motion.reduced ? 0.01 : 0.045);
      const swayZ = Math.cos(time * 0.49 + worm.phase * 1.3) * (motion.reduced ? 0.01 : 0.04);
      if (tubeRef.current) {
        dummy.position.set(worm.x, 0.12, worm.z);
        dummy.rotation.set(sway * 0.4, worm.rotation, swayZ * 0.4);
        dummy.scale.set(worm.width, worm.height, worm.width);
        dummy.updateMatrix();
        tubeRef.current.setMatrixAt(i, dummy.matrix);
      }
      if (crownRef.current) {
        dummy.position.set(
          worm.x + sway * worm.height * 0.8,
          0.12 + worm.height,
          worm.z + swayZ * worm.height * 0.8,
        );
        dummy.rotation.set(sway, worm.rotation + time * 0.05, swayZ);
        dummy.scale.setScalar(worm.width * 1.15);
        dummy.updateMatrix();
        crownRef.current.setMatrixAt(i, dummy.matrix);
      }
    });
    if (tubeRef.current) tubeRef.current.instanceMatrix.needsUpdate = true;
    if (crownRef.current) crownRef.current.instanceMatrix.needsUpdate = true;
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useLayoutEffect(() => setMatrices(0), [worms]);

  useFrame(({ clock }) => setMatrices(clock.elapsedTime));

  const onClick = (event: { stopPropagation: () => void }) => {
    event.stopPropagation();
    selectTarget("tubeworms");
  };

  return (
    <group>
      <instancedMesh
        ref={tubeRef}
        args={[tubeGeometry, materials.wormTube, worms.length]}
        castShadow
        onClick={onClick}
      />
      <instancedMesh
        ref={crownRef}
        args={[crownGeometry, materials.wormCrown, worms.length]}
        onClick={onClick}
      />
    </group>
  );
}
