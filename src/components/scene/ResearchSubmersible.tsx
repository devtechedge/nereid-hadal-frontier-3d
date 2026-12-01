"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { getMaterials } from "@/lib/materials";
import { constrainVehicle } from "@/lib/collision";
import { depthAt, WORLD } from "@/lib/sceneConfig";
import {
  input,
  motion,
  useExploration,
  vehicle,
} from "@/lib/explorationState";
import LightBeam from "./LightBeam";

const TETHER_SEGMENTS = 40;
const BASE_HEADING = Math.atan2(
  -WORLD.vehicleStart.x,
  -WORLD.vehicleStart.z,
);
const forward = new THREE.Vector3(Math.sin(BASE_HEADING), 0, Math.cos(BASE_HEADING));
const right = new THREE.Vector3(Math.cos(BASE_HEADING), 0, -Math.sin(BASE_HEADING));
const boltDummy = new THREE.Object3D();

interface ThrusterProps {
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  register: (group: THREE.Group | null) => void;
}

function Thruster({ position, rotation = [0, 0, 0], scale = 1, register }: ThrusterProps) {
  const materials = getMaterials();
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh rotation={[Math.PI / 2, 0, 0]} material={materials.polymer} castShadow>
        <cylinderGeometry args={[0.36, 0.36, 0.46, 18, 1, true]} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.23]} material={materials.brushed}>
        <torusGeometry args={[0.35, 0.045, 6, 20]} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.23]} material={materials.brushed}>
        <torusGeometry args={[0.35, 0.045, 6, 20]} />
      </mesh>
      <mesh position={[0, 0, 0.05]} material={materials.titanium}>
        <sphereGeometry args={[0.1, 10, 8]} />
      </mesh>
      <group ref={register}>
        {Array.from({ length: 5 }, (_, i) => {
          const angle = (i / 5) * Math.PI * 2;
          return (
            <mesh
              key={i}
              material={materials.brushed}
              position={[Math.cos(angle) * 0.18, Math.sin(angle) * 0.18, 0]}
              rotation={[0, 0, angle + 0.35]}
              scale={[0.075, 0.26, 0.02]}
            >
              <boxGeometry args={[1, 1, 1]} />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}

export default function ResearchSubmersible() {
  const materials = getMaterials();
  const mode = useExploration((s) => s.mode);
  const spotlightsOn = useExploration((s) => s.spotlightsOn);
  const intensity = useExploration((s) => s.spotlightIntensity);

  const group = useRef<THREE.Group>(null);
  const impellers = useRef<(THREE.Group | null)[]>([]);
  const shoulder = useRef<THREE.Group>(null);
  const elbow = useRef<THREE.Group>(null);
  const wrist = useRef<THREE.Group>(null);
  const pincers = useRef<(THREE.Mesh | null)[]>([]);
  const boltRef = useRef<THREE.InstancedMesh>(null);
  const telemetryClock = useRef(0);

  const beamTargets = useMemo(() => [new THREE.Object3D(), new THREE.Object3D()], []);
  const boltGeometry = useMemo(() => new THREE.CylinderGeometry(0.035, 0.035, 0.045, 6), []);

  const tetherGeometry = useMemo(() => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array((TETHER_SEGMENTS + 1) * 3), 3),
    );
    return geometry;
  }, []);

  const tetherLine = useMemo(() => {
    const material = new THREE.LineBasicMaterial({
      color: "#1b4c5c",
      transparent: true,
      opacity: 0.6,
      toneMapped: false,
    });
    const line = new THREE.Line(tetherGeometry, material);
    line.frustumCulled = false;
    line.renderOrder = 2;
    return line;
  }, [tetherGeometry]);

  useLayoutEffect(() => {
    if (!boltRef.current) return;
    for (let i = 0; i < 16; i++) {
      const angle = (i / 16) * Math.PI * 2;
      boltDummy.position.set(Math.cos(angle) * 1.02, Math.sin(angle) * 0.78, 0.62);
      boltDummy.rotation.set(Math.PI / 2, 0, 0);
      boltDummy.scale.setScalar(1);
      boltDummy.updateMatrix();
      boltRef.current.setMatrixAt(i, boltDummy.matrix);
    }
    boltRef.current.instanceMatrix.needsUpdate = true;
  }, []);

  const updateTether = (time: number, subPosition: THREE.Vector3) => {
    const attribute = tetherGeometry.attributes.position as THREE.BufferAttribute;
    const anchor = vehicle.tetherAnchor;
    for (let i = 0; i <= TETHER_SEGMENTS; i++) {
      const t = i / TETHER_SEGMENTS;
      const envelope = Math.sin(t * Math.PI);
      const sag = envelope * 2.2;
      const sway = Math.sin(t * Math.PI * 2 + time * 0.42) * envelope * 0.42 * (motion.reduced ? 0.25 : 1);
      attribute.setXYZ(
        i,
        anchor.x + (subPosition.x - anchor.x) * t + sway,
        anchor.y + (subPosition.y - anchor.y) * t - sag,
        anchor.z + (subPosition.z - anchor.z) * t + sway * 0.6,
      );
    }
    // eslint-disable-next-line react-hooks/immutability
    attribute.needsUpdate = true;
  };

  // R3F animation loop mutates three.js objects directly by design.
  // eslint-disable-next-line react-hooks/immutability
  useFrame(({ clock }, rawDelta) => {
    const groupRef = group.current;
    if (!groupRef) return;
    const delta = Math.min(rawDelta, 0.05);
    const time = clock.elapsedTime * (motion.reduced ? 0.4 : 1);
    const speed = mode === "pilot" ? 2.5 : 0;

    const targetX = (forward.x * input.forward + right.x * input.strafe) * speed;
    const targetZ = (forward.z * input.forward + right.z * input.strafe) * speed;
    const targetY = input.vertical * speed * 0.75;

    vehicle.velocity.x = THREE.MathUtils.damp(vehicle.velocity.x, mode === "pilot" ? targetX : 0, 2.6, delta);
    vehicle.velocity.y = THREE.MathUtils.damp(vehicle.velocity.y, mode === "pilot" ? targetY : 0, 2.6, delta);
    vehicle.velocity.z = THREE.MathUtils.damp(vehicle.velocity.z, mode === "pilot" ? targetZ : 0, 2.6, delta);

    if (mode === "pilot") {
      vehicle.position.x += vehicle.velocity.x * delta;
      vehicle.position.y += vehicle.velocity.y * delta;
      vehicle.position.z += vehicle.velocity.z * delta;
      Object.assign(vehicle.position, constrainVehicle(vehicle.position));
    }

    const hoverX = Math.sin(time * 0.42) * 0.1;
    const hoverY = Math.sin(time * 0.67 + 1.1) * 0.09;
    const hoverZ = Math.cos(time * 0.36) * 0.09;

    groupRef.position.set(
      vehicle.position.x + hoverX,
      vehicle.position.y + hoverY,
      vehicle.position.z + hoverZ,
    );

    const heading = BASE_HEADING + vehicle.velocity.x * 0.035 + Math.sin(time * 0.24) * 0.02;
    vehicle.heading = heading;
    groupRef.rotation.y = THREE.MathUtils.damp(groupRef.rotation.y, heading, 2.2, delta);
    groupRef.rotation.z = THREE.MathUtils.damp(
      groupRef.rotation.z,
      -vehicle.velocity.x * 0.05 + Math.sin(time * 0.51) * 0.008,
      2,
      delta,
    );
    groupRef.rotation.x = THREE.MathUtils.damp(
      groupRef.rotation.x,
      vehicle.velocity.z * 0.018 + Math.sin(time * 0.43) * 0.006,
      2,
      delta,
    );

    impellers.current.forEach((impeller, i) => {
      if (impeller) impeller.rotation.z += delta * (3.6 + i * 0.28);
    });

    if (shoulder.current) shoulder.current.rotation.x = 0.55 + Math.sin(time * 0.38) * 0.06;
    if (elbow.current) elbow.current.rotation.x = -0.85 + Math.sin(time * 0.31 + 1) * 0.07;
    if (wrist.current) wrist.current.rotation.y = Math.sin(time * 0.27) * 0.18;
    pincers.current.forEach((pincer, i) => {
      if (pincer) pincer.rotation.z = (i === 0 ? 1 : -1) * (0.12 + Math.sin(time * 0.7 + i) * 0.07);
    });

    updateTether(time, groupRef.position);

    telemetryClock.current += delta;
    if (telemetryClock.current > 0.25) {
      telemetryClock.current = 0;
      const power = Math.max(38, 87 - ((clock.elapsedTime * 0.006) % 30));
      useExploration
        .getState()
        .updateTelemetry(depthAt(groupRef.position.y), heading, power);
    }
  });

  const registerImpeller = (index: number) => (group: THREE.Group | null) => {
    impellers.current[index] = group;
  };

  const thrusters: Array<{ position: [number, number, number]; scale: number }> = [
    { position: [1.28, 0.74, -1.02], scale: 1 },
    { position: [-1.28, 0.74, -1.02], scale: 1 },
    { position: [1.28, -0.74, -1.02], scale: 1 },
    { position: [-1.28, -0.74, -1.02], scale: 1 },
    { position: [0.82, 1.02, 0.1], scale: 0.7 },
    { position: [-0.82, 1.02, 0.1], scale: 0.7 },
  ];

  const lightHousings: Array<[number, number, number]> = [
    [1.02, 0.34, 1.24],
    [-1.02, 0.34, 1.24],
  ];

  return (
    <>
      <group ref={group} position={[WORLD.vehicleStart.x, WORLD.vehicleStart.y, WORLD.vehicleStart.z]}>
      {/* Pressure hull */}
      <mesh material={materials.titanium} scale={[1.12, 0.82, 1.55]} castShadow receiveShadow>
        <sphereGeometry args={[1, 28, 20]} />
      </mesh>
      <mesh material={materials.polymer} scale={[1.16, 0.86, 0.62]} position={[0, 0, -0.95]}>
        <sphereGeometry args={[1, 20, 14]} />
      </mesh>

      {/* Hull bands and fasteners */}
      {[0.62, -0.55].map((z) => (
        <mesh
          key={z}
          position={[0, 0, z]}
          scale={[1.1, 0.82, 1]}
          rotation={[0, 0, 0]}
          material={materials.brushed}
        >
          <torusGeometry args={[1, 0.055, 8, 36]} />
        </mesh>
      ))}
      <instancedMesh ref={boltRef} args={[boltGeometry, materials.brushed, 16]} />

      {/* Observation dome and interior optics */}
      <mesh position={[0, 0.08, 1.28]} material={materials.glass} renderOrder={4}>
        <sphereGeometry args={[0.76, 28, 20]} />
      </mesh>
      <mesh position={[0, 0.04, 1.18]} scale={[0.5, 0.42, 0.34]} material={materials.polymer}>
        <sphereGeometry args={[1, 16, 12]} />
      </mesh>
      <mesh position={[0, 0.04, 1.42]} material={materials.cyanGlow} scale={0.12}>
        <sphereGeometry args={[1, 10, 8]} />
      </mesh>
      {[0, 1, 2].map((i) => {
        const angle = (i / 3) * Math.PI * 2;
        return (
          <mesh
            key={i}
            position={[Math.cos(angle) * 0.34, 0.06 + Math.sin(angle) * 0.24, 1.3]}
            scale={0.06}
            material={materials.brushed}
          >
            <sphereGeometry args={[1, 8, 6]} />
          </mesh>
        );
      })}

      {/* Protective external frame */}
      {[
        [1.02, 0.72],
        [-1.02, 0.72],
        [1.02, -0.72],
        [-1.02, -0.72],
      ].map(([x, y], i) => (
        <mesh key={i} position={[x, y, -0.1]} material={materials.brushed} castShadow>
          <boxGeometry args={[0.1, 0.1, 2.9]} />
        </mesh>
      ))}
      {[-1.2, 0.4, 1.35].map((z) => (
        <group key={z}>
          <mesh position={[0, 0.78, z]} material={materials.brushed}>
            <boxGeometry args={[2.1, 0.09, 0.09]} />
          </mesh>
          <mesh position={[0, -0.78, z]} material={materials.brushed}>
            <boxGeometry args={[2.1, 0.09, 0.09]} />
          </mesh>
        </group>
      ))}

      {/* Equipment rack with grilles */}
      <mesh position={[0, 0.92, -0.25]} material={materials.polymer} castShadow>
        <boxGeometry args={[1.15, 0.24, 1.2]} />
      </mesh>
      {[-0.36, -0.12, 0.12, 0.36].map((x) => (
        <mesh key={x} position={[x, 1.05, -0.25]} material={materials.brushed}>
          <boxGeometry args={[0.055, 0.03, 0.9]} />
        </mesh>
      ))}

      {/* Side equipment pods */}
      {[1, -1].map((side) => (
        <group key={side} position={[side * 1.4, -0.12, -0.35]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={materials.polymer} castShadow>
            <cylinderGeometry args={[0.24, 0.24, 0.85, 14]} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.44]} material={materials.brushed}>
            <cylinderGeometry args={[0.26, 0.26, 0.06, 14]} />
          </mesh>
          <mesh position={[0, 0, 0.48]} scale={0.05} material={materials.cyanDim}>
            <sphereGeometry args={[1, 8, 6]} />
          </mesh>
        </group>
      ))}

      {/* Ducted thrusters */}
      {thrusters.map((thruster, i) => (
        <Thruster
          key={i}
          position={thruster.position}
          scale={thruster.scale}
          register={registerImpeller(i)}
        />
      ))}

      {/* Forward spotlights, visible beams and light targets */}
      {beamTargets.map((target, i) => (
        <primitive key={`target-${i}`} object={target} position={[lightHousings[i][0], lightHousings[i][1], 16]} />
      ))}
      {lightHousings.map((position, i) => (
        <group key={i} position={position}>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={materials.brushed} castShadow>
            <cylinderGeometry args={[0.17, 0.22, 0.34, 14]} />
          </mesh>
          <mesh position={[0, 0, 0.19]} material={spotlightsOn ? materials.cyanGlow : materials.polymer}>
            <sphereGeometry args={[0.11, 14, 10]} />
          </mesh>
          <group position={[0, 0, 0.25]}>
            <LightBeam color="#a6ecff" opacity={spotlightsOn ? 0.07 * intensity : 0} />
          </group>
          <spotLight
            target={beamTargets[i]}
            position={[0, 0, 0.2]}
            angle={0.44}
            penumbra={0.82}
            distance={34}
            decay={1.5}
            color="#c9f4ff"
            intensity={spotlightsOn ? intensity * 95 : 0}
          />
        </group>
      ))}

      {/* Navigation lights */}
      {[
        [1.02, 0.78, 1.32],
        [-1.02, 0.78, 1.32],
        [1.02, -0.78, -1.2],
        [-1.02, -0.78, -1.2],
      ].map((position, i) => (
        <mesh key={i} position={position as [number, number, number]} scale={0.055} material={materials.cyanGlow}>
          <sphereGeometry args={[1, 8, 6]} />
        </mesh>
      ))}

      {/* Camera and sonar equipment */}
      <mesh position={[0, -0.86, 0.82]} material={materials.brushed} castShadow>
        <cylinderGeometry args={[0.19, 0.24, 0.28, 12]} />
      </mesh>
      <mesh position={[0, -1.02, 0.82]} scale={0.1} material={materials.cyanGlow}>
        <sphereGeometry args={[1, 10, 8]} />
      </mesh>
      <mesh position={[0, 1.08, -0.95]} rotation={[Math.PI / 2, 0, 0]} material={materials.polymer}>
        <cylinderGeometry args={[0.28, 0.28, 0.14, 16]} />
      </mesh>
      <mesh position={[0, 1.08, -0.88]} rotation={[-Math.PI / 2, 0, 0]} material={materials.violetGlow}>
        <circleGeometry args={[0.22, 18]} />
      </mesh>

      {/* Multi-jointed manipulator arm */}
      <group position={[0.92, -0.62, 0.7]} ref={shoulder}>
        <mesh position={[0, 0, 0.35]} rotation={[Math.PI / 2, 0, 0]} material={materials.brushed} castShadow>
          <cylinderGeometry args={[0.09, 0.11, 0.7, 10]} />
        </mesh>
        <mesh position={[0, 0, 0.7]} scale={0.13} material={materials.polymer}>
          <sphereGeometry args={[1, 10, 8]} />
        </mesh>
        <group position={[0, 0, 0.7]} ref={elbow}>
          <mesh position={[0, 0, 0.28]} rotation={[Math.PI / 2, 0, 0]} material={materials.brushed} castShadow>
            <cylinderGeometry args={[0.07, 0.085, 0.56, 10]} />
          </mesh>
          <mesh position={[0, 0, 0.56]} scale={0.1} material={materials.polymer}>
            <sphereGeometry args={[1, 10, 8]} />
          </mesh>
          <group position={[0, 0, 0.56]} ref={wrist}>
            <mesh position={[0, 0, 0.12]} rotation={[Math.PI / 2, 0, 0]} material={materials.titanium}>
              <cylinderGeometry args={[0.07, 0.07, 0.24, 10]} />
            </mesh>
            {[0, 1].map((i) => {
              const side = i === 0 ? 1 : -1;
              return (
                <mesh
                  key={i}
                  ref={(element) => {
                    pincers.current[i] = element;
                  }}
                  position={[side * 0.07, 0, 0.32]}
                  rotation={[0, side * 0.18, side * 0.12]}
                  material={materials.brushed}
                  castShadow
                >
                  <coneGeometry args={[0.055, 0.26, 7]} />
                </mesh>
              );
            })}
          </group>
        </group>
      </group>

      </group>
      {/* Flexible umbilical cable lives in world space, not inside the moving vehicle */}
      <primitive object={tetherLine} />
    </>
  );
}
