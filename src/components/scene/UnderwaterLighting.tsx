"use client";

import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import type { PointLight } from "three";

export default function UnderwaterLighting() {
  const fill = useRef<PointLight>(null);
  const observer = useRef<PointLight>(null);
  const camera = useThree((state) => state.camera);

  useFrame(({ clock }) => {
    if (fill.current) {
      const t = clock.elapsedTime;
      fill.current.intensity = 42 + Math.sin(t * 0.45) * 6 + Math.sin(t * 0.17) * 3;
    }
    // A restrained observer lamp follows the viewer so every subject stays legible.
    if (observer.current) observer.current.position.copy(camera.position);
  });

  return (
    <>
      <ambientLight intensity={0.22} color="#224a5e" />
      <hemisphereLight args={["#3c8ba8", "#04121c", 0.55]} />
      <directionalLight
        position={[12, 26, 14]}
        intensity={1.15}
        color="#8fdcf2"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={1}
        shadow-camera-far={70}
        shadow-camera-left={-22}
        shadow-camera-right={22}
        shadow-camera-top={22}
        shadow-camera-bottom={-22}
        shadow-bias={-0.0004}
      />
      <pointLight ref={fill} position={[0, 11, 6]} color="#4bb6d6" distance={42} decay={1.7} />
      <pointLight ref={observer} color="#a6d9e8" intensity={26} distance={17} decay={2} />
      <pointLight position={[-14, 3, -8]} intensity={20} color="#1d5f7d" distance={30} decay={2} />
      <pointLight position={[16, 2, -10]} intensity={16} color="#1b4c6a" distance={28} decay={2} />
    </>
  );
}
