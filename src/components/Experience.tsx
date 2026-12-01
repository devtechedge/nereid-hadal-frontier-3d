"use client";

import { useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import { clearInput, motion } from "@/lib/explorationState";
import ExpeditionHUD from "./interface/ExpeditionHUD";
import LoadingScreen from "./interface/LoadingScreen";
import WebGLFallback from "./interface/WebGLFallback";
import NereidScene from "./scene/NereidScene";

function hasWebGL(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl")),
    );
  } catch {
    return false;
  }
}

export default function Experience() {
  const [supported] = useState<boolean>(() => hasWebGL());
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      motion.reduced = media.matches;
    };
    apply();
    media.addEventListener("change", apply);
    return () => {
      media.removeEventListener("change", apply);
      clearInput();
    };
  }, []);

  if (!supported) return <WebGLFallback />;

  return (
    <main className="experience">
      <div className="scene-layer">
        <Canvas
          shadows={{ type: THREE.PCFShadowMap }}
          dpr={[1, 1.75]}
          camera={{ position: [24, 15, 30], fov: 48, near: 0.1, far: 220 }}
          gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
          onCreated={({ gl }) => {
            gl.toneMapping = THREE.ACESFilmicToneMapping;
            gl.toneMappingExposure = 1.16;
            setReady(true);
          }}
        >
          <NereidScene />
        </Canvas>
      </div>
      {!ready && <LoadingScreen />}
      <ExpeditionHUD />
    </main>
  );
}
