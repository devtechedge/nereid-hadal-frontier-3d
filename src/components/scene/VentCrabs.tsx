"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { getMaterials } from "@/lib/materials";
import { motion, useExploration } from "@/lib/explorationState";

interface CrabProps {
  seed: number;
  start: [number, number, number];
  scale?: number;
}

function Crab({ seed, start, scale = 1 }: CrabProps) {
  const materials = getMaterials();
  const selectTarget = useExploration((s) => s.selectTarget);
  const group = useRef<THREE.Group>(null);
  const legs = useRef<THREE.Group[]>([]);
  const claws = useRef<THREE.Group[]>([]);

  const legData = useMemo(
    () =>
      Array.from({ length: 8 }, (_, i) => {
        const side = i < 4 ? 1 : -1;
        const row = i % 4;
        return {
          x: side * (0.2 + row * 0.018),
          z: 0.22 - row * 0.15,
          angle: side * (0.75 + row * 0.16),
          bend: side * 0.5,
          phase: i * 0.8 + seed,
        };
      }),
    [seed],
  );

  useFrame(({ clock }) => {
    const t = clock.elapsedTime * (motion.reduced ? 0.25 : 1);
    if (group.current) {
      const angle = t * 0.16 + seed;
      group.current.position.set(
        start[0] + Math.sin(angle) * 0.62,
        start[1] + Math.sin(t * 0.7 + seed) * 0.02,
        start[2] + Math.cos(angle * 0.83) * 0.5,
      );
      group.current.rotation.y = -angle * 0.35;
    }
    legs.current.forEach((leg, i) => {
      if (leg) leg.rotation.y = legData[i].angle + Math.sin(t * 1.6 + legData[i].phase) * 0.16;
    });
    claws.current.forEach((claw, i) => {
      if (claw) claw.rotation.z = (i === 0 ? 1 : -1) * (0.2 + Math.sin(t * 1.1 + i) * 0.12);
    });
  });

  return (
    <group
      ref={group}
      position={start}
      scale={scale}
      onClick={(event) => {
        event.stopPropagation();
        selectTarget("crab");
      }}
    >
      <mesh material={materials.crab} scale={[0.3, 0.12, 0.36]} castShadow>
        <sphereGeometry args={[1, 14, 10]} />
      </mesh>
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          material={materials.crab}
          position={[0, -0.015, -0.26 - i * 0.09]}
          scale={[0.22 - i * 0.05, 0.07, 0.1]}
        >
          <sphereGeometry args={[1, 10, 8]} />
        </mesh>
      ))}

      {legData.map((leg, i) => (
        <group
          key={i}
          ref={(element) => {
            if (element) legs.current[i] = element;
          }}
          position={[leg.x, 0, leg.z]}
          rotation={[0, leg.angle, 0]}
        >
          <mesh
            material={materials.crab}
            position={[0, -0.02, 0.14]}
            rotation={[0.7, 0, 0]}
            castShadow
          >
            <cylinderGeometry args={[0.022, 0.034, 0.32, 6]} />
          </mesh>
          <mesh
            material={materials.crab}
            position={[0, -0.19, 0.29]}
            rotation={[0.15, 0, 0]}
            castShadow
          >
            <cylinderGeometry args={[0.014, 0.022, 0.3, 6]} />
          </mesh>
        </group>
      ))}

      {[0, 1].map((i) => {
        const side = i === 0 ? 1 : -1;
        return (
          <group
            key={`claw-${i}`}
            ref={(element) => {
              if (element) claws.current[i] = element;
            }}
            position={[side * 0.26, 0.01, 0.34]}
          >
            <mesh material={materials.crab} position={[0, 0, 0.12]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.035, 0.045, 0.24, 7]} />
            </mesh>
            <mesh material={materials.crab} position={[side * 0.03, 0, 0.27]} scale={[0.09, 0.05, 0.13]}>
              <sphereGeometry args={[1, 8, 6]} />
            </mesh>
            <mesh material={materials.crab} position={[side * 0.1, 0.0, 0.35]} rotation={[0, side * 0.4, 0]}>
              <coneGeometry args={[0.035, 0.16, 6]} />
            </mesh>
          </group>
        );
      })}

      {[0, 1].map((i) => {
        const side = i === 0 ? 1 : -1;
        return (
          <mesh
            key={`antenna-${i}`}
            material={materials.crab}
            position={[side * 0.08, 0.07, 0.38]}
            rotation={[0.4, 0, side * 0.3]}
          >
            <cylinderGeometry args={[0.004, 0.008, 0.34, 5]} />
          </mesh>
        );
      })}

      {[0, 1].map((i) => {
        const side = i === 0 ? 1 : -1;
        return (
          <mesh
            key={`eye-${i}`}
            material={materials.cyanDim}
            position={[side * 0.09, 0.08, 0.29]}
            scale={0.035}
          >
            <sphereGeometry args={[1, 8, 6]} />
          </mesh>
        );
      })}
    </group>
  );
}

export default function VentCrabs() {
  return (
    <group>
      <Crab seed={3} start={[-1.9, 0.42, 2.2]} scale={1.15} />
      <Crab seed={11} start={[3.6, 0.35, 3.9]} scale={0.85} />
      <Crab seed={23} start={[-4.1, 0.3, -1.4]} scale={0.9} />
      <Crab seed={37} start={[5.4, 0.3, 1.1]} scale={0.75} />
    </group>
  );
}
