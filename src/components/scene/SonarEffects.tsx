"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { sonarState, useExploration, vehicle } from "@/lib/explorationState";
import { TARGETS, TARGET_IDS } from "@/lib/sceneConfig";

const RING_DURATION = 2.5;
const MAX_RADIUS = 24;

export default function SonarEffects() {
  const sonarNonce = useExploration((s) => s.sonarNonce);
  const camera = useThree((state) => state.camera);
  const group = useRef<THREE.Group>(null);
  const rings = useRef<(THREE.Mesh | null)[]>([]);
  const markers = useRef<(THREE.Mesh | null)[]>([]);
  const markerMaterials = useMemo(
    () =>
      TARGET_IDS.map(
        () =>
          new THREE.MeshBasicMaterial({
            color: "#8ff5ff",
            transparent: true,
            opacity: 0,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
            toneMapped: false,
          }),
      ),
    [],
  );
  const ringMaterials = useMemo(
    () =>
      [0, 1, 2].map(
        () =>
          new THREE.MeshBasicMaterial({
            color: "#63dcf0",
            transparent: true,
            opacity: 0,
            side: THREE.DoubleSide,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
            toneMapped: false,
          }),
      ),
    [],
  );

  useEffect(() => {
    if (sonarNonce > 0) sonarState.startedAt = performance.now() / 1000;
  }, [sonarNonce]);

  useFrame(() => {
    const now = performance.now() / 1000;
    const elapsed = now - sonarState.startedAt;
    const active = elapsed >= 0 && elapsed < RING_DURATION;
    const radius = (elapsed / RING_DURATION) * MAX_RADIUS;

    if (group.current) {
      group.current.position.set(vehicle.position.x, vehicle.position.y, vehicle.position.z);
    }

    rings.current.forEach((ring, i) => {
      if (!ring) return;
      const local = elapsed - i * 0.22;
      const t = local / RING_DURATION;
      if (!active || t < 0 || t > 1) {
        ring.visible = false;
        return;
      }
      ring.visible = true;
      ring.quaternion.copy(camera.quaternion);
      ring.scale.setScalar(0.4 + t * MAX_RADIUS);
      ringMaterials[i].opacity = 0.2 * (1 - t) * (1 - t);
    });

    markers.current.forEach((marker, i) => {
      if (!marker) return;
      const target = TARGETS[TARGET_IDS[i]];
      const dx = target.position.x - vehicle.position.x;
      const dy = target.position.y - vehicle.position.y;
      const dz = target.position.z - vehicle.position.z;
      const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
      const hit = active && Math.abs(distance - radius) < 1.9;
      marker.visible = hit;
      markerMaterials[i].opacity = hit ? 0.6 * (1 - radius / MAX_RADIUS) : 0;
      marker.scale.setScalar(hit ? 0.12 : 0.05);
      marker.quaternion.copy(camera.quaternion);
    });
  });

  return (
    <>
      <group ref={group}>
        {[0, 1, 2].map((i) => (
          <mesh
            key={i}
            ref={(element) => {
              rings.current[i] = element;
            }}
            material={ringMaterials[i]}
            visible={false}
          >
            <ringGeometry args={[0.982, 1, 64]} />
          </mesh>
        ))}
      </group>
      {TARGET_IDS.map((id, i) => (
        <mesh
          key={id}
          position={[TARGETS[id].position.x, TARGETS[id].position.y, TARGETS[id].position.z]}
          ref={(element) => {
            markers.current[i] = element;
          }}
          material={markerMaterials[i]}
          visible={false}
        >
          <ringGeometry args={[0.86, 1, 20]} />
        </mesh>
      ))}
    </>
  );
}
