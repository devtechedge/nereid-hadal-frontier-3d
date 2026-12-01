"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { createFinGeometry } from "@/lib/geometry";
import { getMaterials } from "@/lib/materials";
import { motion } from "@/lib/explorationState";

interface FishProps {
  seed: number;
  scale: number;
  radius: number;
  height: number;
  speed: number;
  violet?: boolean;
}

function Fish({ seed, scale, radius, height, speed, violet = false }: FishProps) {
  const materials = getMaterials();
  const group = useRef<THREE.Group>(null);
  const tail = useRef<THREE.Mesh>(null);
  const fin = useMemo(() => createFinGeometry(0.32, 0.24), []);
  const phase = seed * 0.73;

  useFrame(({ clock }) => {
    const t = clock.elapsedTime * speed * (motion.reduced ? 0.3 : 1) + phase;
    const x = Math.sin(t * 0.27) * radius;
    const z = Math.cos(t * 0.21) * radius - 2;
    const y = height + Math.sin(t * 0.55) * 0.7;
    if (group.current) {
      group.current.position.set(x, y, z);
      const dx = Math.cos(t * 0.27) * radius * 0.27;
      const dz = -Math.sin(t * 0.21) * radius * 0.21;
      group.current.rotation.y = Math.atan2(dx, dz);
      group.current.rotation.z = Math.sin(t * 0.8) * 0.07;
    }
    if (tail.current) tail.current.rotation.y = Math.sin(t * 3.4) * 0.32;
  });

  return (
    <group ref={group} scale={scale}>
      <mesh material={materials.fish} scale={[0.18, 0.15, 0.52]} castShadow>
        <sphereGeometry args={[1, 16, 12]} />
      </mesh>
      <mesh material={materials.fishBelly} scale={[0.14, 0.07, 0.42]} position={[0, -0.08, 0.02]}>
        <sphereGeometry args={[1, 12, 8]} />
      </mesh>
      <mesh
        ref={tail}
        material={materials.fish}
        position={[0, 0, -0.62]}
        rotation={[Math.PI / 2, 0, 0]}
        scale={[1, 1, 0.55]}
      >
        <coneGeometry args={[0.2, 0.36, 7]} />
      </mesh>
      <mesh geometry={fin} material={materials.fish} position={[0, 0.13, -0.04]} />
      <mesh
        geometry={fin}
        material={materials.fish}
        position={[0.14, -0.02, 0.05]}
        rotation={[0, 0, -Math.PI / 2]}
        scale={0.7}
      />
      <mesh
        geometry={fin}
        material={materials.fish}
        position={[-0.14, -0.02, 0.05]}
        rotation={[0, 0, Math.PI / 2]}
        scale={0.7}
      />
      {[0, 1].map((i) => {
        const side = i === 0 ? 1 : -1;
        return (
          <mesh
            key={`eye-${i}`}
            material={violet ? materials.violetGlow : materials.cyanGlow}
            position={[side * 0.13, 0.04, 0.36]}
            scale={0.03}
          >
            <sphereGeometry args={[1, 8, 6]} />
          </mesh>
        );
      })}
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={`lure-${i}`}
          material={violet ? materials.violetGlow : materials.cyanGlow}
          position={[(i % 2 === 0 ? 1 : -1) * 0.15, -0.03, 0.08 - i * 0.18]}
          scale={0.018}
        >
          <sphereGeometry args={[1, 6, 5]} />
        </mesh>
      ))}
    </group>
  );
}

const FISH: FishProps[] = [
  { seed: 2, scale: 1.5, radius: 8, height: 7.5, speed: 0.55 },
  { seed: 5, scale: 0.9, radius: 11, height: 4.8, speed: 0.7, violet: true },
  { seed: 9, scale: 1.1, radius: 6.5, height: 3.2, speed: 0.62 },
  { seed: 14, scale: 0.65, radius: 13, height: 9, speed: 0.8 },
  { seed: 21, scale: 1.25, radius: 9.5, height: 2.6, speed: 0.5, violet: true },
  { seed: 29, scale: 0.8, radius: 15, height: 6.2, speed: 0.66 },
  { seed: 34, scale: 1.35, radius: 7, height: 10.5, speed: 0.48 },
];

export default function AbyssalFish() {
  return (
    <group>
      {FISH.map((fish) => (
        <Fish key={fish.seed} {...fish} />
      ))}
    </group>
  );
}
