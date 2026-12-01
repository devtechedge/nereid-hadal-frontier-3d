"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const vertexShader = `
  varying vec3 vLocal;
  void main() {
    vLocal = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = `
  uniform float uTime;
  uniform float uOpacity;
  uniform vec3 uColor;
  varying vec3 vLocal;
  void main() {
    float along = clamp(vLocal.z / 12.0, 0.0, 1.0);
    float maxRadius = mix(0.14, 2.0, along);
    float radius = length(vLocal.xy) / max(maxRadius, 0.001);
    float radial = pow(max(0.0, 1.0 - radius), 1.7);
    float fade = smoothstep(0.0, 0.07, along) * (1.0 - smoothstep(0.55, 1.0, along));
    float flicker = 0.93 + 0.07 * sin(uTime * 2.6 + along * 15.0);
    float alpha = radial * fade * flicker * uOpacity;
    gl_FragColor = vec4(uColor, alpha);
  }
`;

interface Props {
  color?: string;
  opacity?: number;
}

export default function LightBeam({ color = "#9be9ff", opacity = 0.16 }: Props) {
  const material = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uOpacity: { value: opacity },
      uColor: { value: new THREE.Color(color) },
    }),
    [color, opacity],
  );
  const geometry = useMemo(() => {
    const g = new THREE.CylinderGeometry(0.14, 2.0, 12, 20, 1, true);
    g.translate(0, -6, 0);
    g.rotateX(-Math.PI / 2);
    return g;
  }, []);

  useFrame(({ clock }) => {
    if (material.current) material.current.uniforms.uTime.value = clock.elapsedTime;
  });

  return (
    <mesh geometry={geometry} renderOrder={3}>
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        side={THREE.DoubleSide}
        toneMapped={false}
      />
    </mesh>
  );
}
