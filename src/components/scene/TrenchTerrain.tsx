"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { createRockGeometry } from "@/lib/geometry";
import { fbm2, mulberry32 } from "@/lib/noise";
import { getMaterials } from "@/lib/materials";

const dummy = new THREE.Object3D();

export default function TrenchTerrain() {
  const materials = getMaterials();
  const wallRef = useRef<THREE.InstancedMesh>(null);
  const boulderRef = useRef<THREE.InstancedMesh>(null);
  const distantRef = useRef<THREE.InstancedMesh>(null);
  const creviceRef = useRef<THREE.InstancedMesh>(null);

  const seabed = useMemo(() => {
    const geometry = new THREE.PlaneGeometry(140, 140, 110, 110);
    geometry.rotateX(-Math.PI / 2);
    const position = geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i);
      const z = position.getZ(i);
      const detail = fbm2(x * 0.052, z * 0.052, 3, 4);
      const ridge = fbm2(x * 0.013 + 11, z * 0.013, 8, 3);
      const basin = Math.exp(-(x * x + z * z) / 1100) * 0.55;
      position.setY(i, -0.65 + detail * 1.5 + ridge * 3.4 - basin);
    }
    position.needsUpdate = true;
    geometry.computeVertexNormals();
    return geometry;
  }, []);

  const rockGeometry = useMemo(() => createRockGeometry(21, 1, 2), []);
  const creviceGeometry = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);

  const walls = useMemo(() => {
    const rand = mulberry32(410);
    return Array.from({ length: 54 }, (_, i) => {
      const side = i % 2 === 0 ? -1 : 1;
      return {
        x: side * (25 + rand() * 11),
        y: 2 + rand() * 7,
        z: -48 + rand() * 76,
        sx: 4.5 + rand() * 6,
        sy: 8 + rand() * 10,
        sz: 5 + rand() * 7,
        rot: rand() * Math.PI,
      };
    });
  }, []);

  const boulders = useMemo(() => {
    const rand = mulberry32(902);
    return Array.from({ length: 96 }, () => {
      const angle = rand() * Math.PI * 2;
      const radius = 3 + Math.sqrt(rand()) * 23;
      const scale = 0.35 + rand() * 1.5;
      return {
        x: Math.cos(angle) * radius,
        y: scale * 0.2,
        z: Math.sin(angle) * radius,
        scale,
        rot: rand() * Math.PI * 2,
      };
    });
  }, []);

  const distant = useMemo(() => {
    const rand = mulberry32(177);
    return Array.from({ length: 26 }, () => ({
      x: (rand() - 0.5) * 90,
      y: 3 + rand() * 8,
      z: -46 - rand() * 24,
      scale: 6 + rand() * 12,
      rot: rand() * Math.PI,
    }));
  }, []);

  const crevices = useMemo(() => {
    const rand = mulberry32(55);
    return Array.from({ length: 18 }, () => ({
      x: (rand() - 0.5) * 44,
      z: (rand() - 0.5) * 44,
      length: 2 + rand() * 5,
      rot: rand() * Math.PI,
    }));
  }, []);

  useLayoutEffect(() => {
    if (wallRef.current) {
      walls.forEach((w, i) => {
        dummy.position.set(w.x, w.y, w.z);
        dummy.rotation.set(0, w.rot, 0);
        dummy.scale.set(w.sx, w.sy, w.sz);
        dummy.updateMatrix();
        wallRef.current?.setMatrixAt(i, dummy.matrix);
      });
      wallRef.current.instanceMatrix.needsUpdate = true;
    }
    if (boulderRef.current) {
      boulders.forEach((b, i) => {
        dummy.position.set(b.x, b.y, b.z);
        dummy.rotation.set(0, b.rot, 0);
        dummy.scale.set(b.scale, b.scale * 0.7, b.scale);
        dummy.updateMatrix();
        boulderRef.current?.setMatrixAt(i, dummy.matrix);
      });
      boulderRef.current.instanceMatrix.needsUpdate = true;
    }
    if (distantRef.current) {
      distant.forEach((d, i) => {
        dummy.position.set(d.x, d.y, d.z);
        dummy.rotation.set(0, d.rot, 0);
        dummy.scale.set(d.scale, d.scale * 1.4, d.scale);
        dummy.updateMatrix();
        distantRef.current?.setMatrixAt(i, dummy.matrix);
      });
      distantRef.current.instanceMatrix.needsUpdate = true;
    }
    if (creviceRef.current) {
      crevices.forEach((c, i) => {
        dummy.position.set(c.x, 0.02, c.z);
        dummy.rotation.set(0, c.rot, 0);
        dummy.scale.set(0.16, 0.04, c.length);
        dummy.updateMatrix();
        creviceRef.current?.setMatrixAt(i, dummy.matrix);
      });
      creviceRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [walls, boulders, distant, crevices]);

  return (
    <group>
      <mesh geometry={seabed} material={materials.sediment} receiveShadow />
      <instancedMesh
        ref={wallRef}
        args={[rockGeometry, materials.rock, walls.length]}
        castShadow
        receiveShadow
      />
      <instancedMesh
        ref={boulderRef}
        args={[rockGeometry, materials.rock, boulders.length]}
        castShadow
        receiveShadow
      />
      <instancedMesh
        ref={distantRef}
        args={[rockGeometry, materials.rock, distant.length]}
      />
      <instancedMesh
        ref={creviceRef}
        args={[creviceGeometry, materials.polymer, crevices.length]}
      />
    </group>
  );
}
