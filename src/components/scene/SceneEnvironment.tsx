"use client";

import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export default function SceneEnvironment() {
  const { scene, gl } = useThree();

  useEffect(() => {
    const generator = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const target = generator.fromScene(room, 0.04);
    // R3F exposes the live three.js scene for imperative environment setup.
    // eslint-disable-next-line react-hooks/immutability
    scene.environment = target.texture;
    scene.environmentIntensity = 0.42;
    scene.background = new THREE.Color("#03101a");
    scene.fog = new THREE.FogExp2("#03101a", 0.016);
    return () => {
      scene.environment = null;
      scene.fog = null;
      target.dispose();
      room.dispose();
      generator.dispose();
    };
  }, [gl, scene]);

  return null;
}
