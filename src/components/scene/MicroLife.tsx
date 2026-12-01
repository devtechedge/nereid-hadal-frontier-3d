"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { getMaterials } from "@/lib/materials";
import { mulberry32 } from "@/lib/noise";
import { motion } from "@/lib/explorationState";

const dummy = new THREE.Object3D();

interface Drifter {
  x: number;
  y: number;
  z: number;
  phase: number;
  speed: number;
  scale: number;
}

export default function MicroLife() {
  const materials = getMaterials();
  const shrimpRef = useRef<THREE.InstancedMesh>(null);
  const snailRef = useRef<THREE.InstancedMesh>(null);

  const shrimp = useMemo(() => {
    const rand = mulberry32(771);
    return Array.from({ length: 44 }, () => {
      const angle = rand() * Math.PI * 2;
      const radius = 2.5 + rand() * 9;
      return {
        x: Math.cos(angle) * radius,
        y: 0.6 + rand() * 4.6,
        z: Math.sin(angle) * radius,
        phase: rand() * 10,
        speed: 0.3 + rand() * 0.5,
        scale: 0.45 + rand() * 0.4,
      };
    });
  }, []);

  const snails = useMemo(() => {
    const rand = mulberry32(338);
    return Array.from({ length: 34 }, () => {
      const angle = rand() * Math.PI * 2;
      const radius = 2.2 + rand() * 7;
      return {
        x: Math.cos(angle) * radius,
        z: Math.sin(angle) * radius,
        scale: 0.5 + rand() * 0.9,
        rotation: rand() * Math.PI * 2,
      };
    });
  }, []);

  const shrimpGeometry = useMemo(() => new THREE.OctahedronGeometry(0.09, 0), []);
  const snailGeometry = useMemo(() => new THREE.ConeGeometry(0.12, 0.22, 7), []);

  const update = (time: number) => {
    shrimp.forEach((item, i) => {
      if (!shrimpRef.current) return;
      const drift = motion.reduced ? 0.15 : 1;
      dummy.position.set(
        item.x + Math.sin(time * item.speed + item.phase) * 0.8 * drift,
        item.y + Math.cos(time * 0.6 + item.phase) * 0.3 * drift,
        item.z + Math.cos(time * item.speed * 0.8 + item.phase) * 0.8 * drift,
      );
      dummy.rotation.set(time * 0.3 + item.phase, item.phase, 0.4);
      dummy.scale.set(item.scale, item.scale * 0.5, item.scale * 1.6);
      dummy.updateMatrix();
      shrimpRef.current.setMatrixAt(i, dummy.matrix);
    });
    if (shrimpRef.current) shrimpRef.current.instanceMatrix.needsUpdate = true;
  };

  useLayoutEffect(() => {
    update(0);
    snails.forEach((item, i) => {
      if (!snailRef.current) return;
      dummy.position.set(item.x, 0.12, item.z);
      dummy.rotation.set(0, item.rotation, 0);
      dummy.scale.setScalar(item.scale);
      dummy.updateMatrix();
      snailRef.current.setMatrixAt(i, dummy.matrix);
    });
    if (snailRef.current) snailRef.current.instanceMatrix.needsUpdate = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shrimp, snails]);

  useFrame(({ clock }) => update(clock.elapsedTime));

  return (
    <group>
      <instancedMesh
        ref={shrimpRef}
        args={[shrimpGeometry, materials.shrimp, shrimp.length]}
        frustumCulled={false}
      />
      <instancedMesh
        ref={snailRef}
        args={[snailGeometry, materials.mineral, snails.length]}
      />
    </group>
  );
}
