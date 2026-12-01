"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { createChimneyGeometry, createRockGeometry } from "@/lib/geometry";
import { getMaterials } from "@/lib/materials";
import { mulberry32 } from "@/lib/noise";
import { useExploration } from "@/lib/explorationState";
import HydrothermalPlumes from "./HydrothermalPlumes";

interface VentData {
  x: number;
  z: number;
  height: number;
  radius: number;
  seed: number;
  main?: boolean;
}

const VENTS: VentData[] = [
  { x: 0, z: 0, height: 9.2, radius: 1.15, seed: 7, main: true },
  { x: -4.6, z: -3.2, height: 5.6, radius: 0.92, seed: 19 },
  { x: 5.2, z: -4.6, height: 4.9, radius: 0.8, seed: 33 },
  { x: -2.8, z: 4.6, height: 3.1, radius: 0.62, seed: 51 },
];

function Vent({ data }: { data: VentData }) {
  const materials = getMaterials();
  const selectTarget = useExploration((s) => s.selectTarget);
  const chimney = useMemo(
    () => createChimneyGeometry(data.seed, data.height, data.radius),
    [data.seed, data.height, data.radius],
  );
  const terrace = useMemo(() => createRockGeometry(data.seed + 100, 1, 1), [data.seed]);

  const deposits = useMemo(() => {
    const rand = mulberry32(data.seed * 137);
    return Array.from({ length: data.main ? 12 : 6 }, (_, i) => {
      const angle = (i / (data.main ? 12 : 6)) * Math.PI * 2 + rand() * 0.5;
      const radius = data.radius * (1.3 + rand() * 2.1);
      return {
        x: Math.cos(angle) * radius,
        z: Math.sin(angle) * radius,
        scale: 0.25 + rand() * 0.55,
        rotation: rand() * Math.PI,
        height: 0.8 + rand() * 2.4,
      };
    });
  }, [data.main, data.radius, data.seed]);

  const top = data.height - 0.45;

  return (
    <group position={[data.x, 0, data.z]}>
      <mesh
        geometry={chimney}
        material={materials.mineral}
        position={[0, data.height / 2 - 0.55, 0]}
        castShadow
        receiveShadow
        onClick={
          data.main
            ? (event) => {
                event.stopPropagation();
                selectTarget("smoker");
              }
            : undefined
        }
      />

      {/* Terraced mineral shelves around the base */}
      {[0, 1, 2, 3, 4].map((i) => {
        const angle = (i / 5) * Math.PI * 2 + data.seed;
        const distance = data.radius * (1.6 + (i % 2) * 0.7);
        return (
          <mesh
            key={`terrace-${i}`}
            geometry={terrace}
            material={materials.mineral}
            position={[Math.cos(angle) * distance, 0.05 + i * 0.03, Math.sin(angle) * distance]}
            scale={[data.radius * 1.5, 0.4 + i * 0.05, data.radius * 1.3]}
            rotation={[0, angle, 0]}
            receiveShadow
          />
        );
      })}

      {/* Smaller mineral spires */}
      {deposits.map((deposit, i) => (
        <mesh
          key={`spire-${i}`}
          position={[deposit.x, deposit.height / 2, deposit.z]}
          rotation={[0, deposit.rotation, 0]}
          scale={[deposit.scale, deposit.height, deposit.scale]}
          material={i % 3 === 0 ? materials.sulphur : materials.mineral}
          castShadow
        >
          <coneGeometry args={[0.4, 1, 7]} />
        </mesh>
      ))}

      {/* Irregular rim and warm vent mouth */}
      <mesh
        position={[0, top, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        scale={[1.25, 0.85, 1]}
        material={materials.sulphur}
      >
        <torusGeometry args={[data.radius * 0.44, 0.16, 6, 20]} />
      </mesh>
      <mesh position={[0, top + 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} material={materials.amberGlow}>
        <circleGeometry args={[data.radius * 0.36, 22]} />
      </mesh>
      <pointLight
        position={[0, top + 0.25, 0]}
        color="#ff8b3d"
        intensity={data.main ? 42 : 20}
        distance={data.main ? 11 : 7}
        decay={2}
      />

      <HydrothermalPlumes
        position={[data.x, top + 0.15, data.z]}
        count={data.main ? 560 : 220}
      />
    </group>
  );
}

export default function HydrothermalVents() {
  return (
    <group>
      {VENTS.map((vent) => (
        <Vent key={vent.seed} data={vent} />
      ))}
    </group>
  );
}
