"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { CAMERA_PRESETS, DEFAULT_PRESET } from "@/lib/cameraPresets";
import { useExploration, vehicle } from "@/lib/explorationState";

type Controls = React.ElementRef<typeof OrbitControls>;

export default function CameraController() {
  const camera = useThree((state) => state.camera);
  const controls = useRef<Controls>(null);
  const presetId = useExploration((s) => s.presetId);
  const transitionNonce = useExploration((s) => s.transitionNonce);
  const mode = useExploration((s) => s.mode);

  const goalPosition = useMemo(() => new THREE.Vector3(...DEFAULT_PRESET.position), []);
  const goalTarget = useMemo(() => new THREE.Vector3(...DEFAULT_PRESET.target), []);
  const chasePosition = useMemo(() => new THREE.Vector3(), []);
  const desiredLook = useMemo(() => new THREE.Vector3(), []);
  const lookTarget = useMemo(() => new THREE.Vector3(...DEFAULT_PRESET.target), []);
  const transitioning = useRef(true);

  // R3F owns the camera object; imperative mutation here is intentional.
  // eslint-disable-next-line react-hooks/immutability
  useEffect(() => {
    const preset = CAMERA_PRESETS.find((item) => item.id === presetId) ?? DEFAULT_PRESET;
    goalPosition.set(...preset.position);
    goalTarget.set(...preset.target);
    transitioning.current = true;
    if (camera instanceof THREE.PerspectiveCamera) {
      // eslint-disable-next-line react-hooks/immutability
      camera.fov = preset.fov;
      camera.updateProjectionMatrix();
    }
  }, [presetId, transitionNonce, goalPosition, goalTarget, camera]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const control = controls.current;

    if (mode === "pilot") {
      transitioning.current = false;
      chasePosition.set(
        vehicle.position.x + 6.4,
        vehicle.position.y + 3.1,
        vehicle.position.z + 9.2,
      );
      const factor = 1 - Math.exp(-delta * 2.4);
      camera.position.lerp(chasePosition, factor);
      desiredLook.set(vehicle.position.x, vehicle.position.y, vehicle.position.z);
      lookTarget.lerp(desiredLook, factor);
      camera.lookAt(lookTarget);
      if (control) control.enabled = false;
      return;
    }

    if (transitioning.current) {
      const factor = 1 - Math.exp(-delta * 3.1);
      camera.position.lerp(goalPosition, factor);
      if (control) {
        control.target.lerp(goalTarget, factor);
        control.update();
      } else {
        lookTarget.lerp(goalTarget, factor);
        camera.lookAt(lookTarget);
      }
      if (
        camera.position.distanceTo(goalPosition) < 0.08 &&
        (!control || control.target.distanceTo(goalTarget) < 0.08)
      ) {
        transitioning.current = false;
        const state = useExploration.getState();
        if (state.status === "CAMERA TRANSIT") state.setStatus("SYSTEMS NOMINAL");
      }
    }
    if (control) control.enabled = !transitioning.current;
  });

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enableDamping
      dampingFactor={0.06}
      minDistance={3}
      maxDistance={95}
      maxPolarAngle={Math.PI * 0.495}
      panSpeed={0.6}
      rotateSpeed={0.55}
      zoomSpeed={0.7}
      target={DEFAULT_PRESET.target}
    />
  );
}
