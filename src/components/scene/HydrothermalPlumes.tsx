"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { mulberry32 } from "@/lib/noise";
import { motion } from "@/lib/explorationState";

const vertexShader = `
  uniform float uTime;
  attribute float aSeed;
  attribute float aSpeed;
  attribute float aSize;
  attribute float aRadius;
  varying float vAlpha;
  varying float vSeed;
  void main() {
    float t = fract(aSeed + uTime * aSpeed * 0.055);
    float y = t * 11.0;
    float spread = aRadius * (0.35 + t * 2.1);
    float angle = aSeed * 81.3;
    vec3 p = vec3(
      cos(angle) * spread + sin(uTime * 0.42 + aSeed * 23.0) * t * 0.7,
      y,
      sin(angle) * spread + cos(uTime * 0.37 + aSeed * 19.0) * t * 0.7
    );
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aSize * (1.0 + t * 2.6) * (170.0 / max(1.0, -mv.z));
    vAlpha = smoothstep(0.0, 0.09, t) * (1.0 - smoothstep(0.42, 1.0, t));
    vSeed = aSeed;
  }
`;

const fragmentShader = `
  uniform vec3 uWarm;
  uniform vec3 uCold;
  varying float vAlpha;
  varying float vSeed;
  void main() {
    vec2 coord = gl_PointCoord - 0.5;
    float d = length(coord);
    float soft = smoothstep(0.5, 0.04, d);
    vec3 color = mix(uWarm, uCold, clamp(vSeed * 1.4, 0.0, 1.0));
    gl_FragColor = vec4(color, soft * vAlpha * 0.22);
  }
`;

interface Props {
  position: [number, number, number];
  height?: number;
  count?: number;
}

export default function HydrothermalPlumes({ position, count = 460 }: Props) {
  const [px, py, pz] = position;
  const material = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uWarm: { value: new THREE.Color("#7c4c30") },
      uCold: { value: new THREE.Color("#173542") },
    }),
    [],
  );

  const geometry = useMemo(() => {
    const rand = mulberry32(Math.round((px + 9) * 317 + (pz + 9) * 71));
    const seeds = new Float32Array(count);
    const speeds = new Float32Array(count);
    const sizes = new Float32Array(count);
    const radii = new Float32Array(count);
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      seeds[i] = rand();
      speeds[i] = 0.6 + rand() * 0.7;
      sizes[i] = 4 + rand() * 9;
      radii[i] = 0.12 + rand() * 0.42;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
    g.setAttribute("aSpeed", new THREE.BufferAttribute(speeds, 1));
    g.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    g.setAttribute("aRadius", new THREE.BufferAttribute(radii, 1));
    return g;
  }, [count, px, pz]);

  useFrame(({ clock }) => {
    if (material.current) {
      material.current.uniforms.uTime.value = clock.elapsedTime * (motion.reduced ? 0.35 : 1);
    }
  });

  return (
    <points position={position} geometry={geometry} renderOrder={2}>
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        transparent
        depthWrite={false}
        blending={THREE.NormalBlending}
        toneMapped={false}
      />
    </points>
  );
}
