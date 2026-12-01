"use client";

import AbyssalFish from "./AbyssalFish";
import CameraController from "./CameraController";
import HydrothermalVents from "./HydrothermalVents";
import MicroLife from "./MicroLife";
import ResearchSubmersible from "./ResearchSubmersible";
import SceneEnvironment from "./SceneEnvironment";
import SonarEffects from "./SonarEffects";
import TrenchTerrain from "./TrenchTerrain";
import TubeWormColony from "./TubeWormColony";
import VentCrabs from "./VentCrabs";
import UnderwaterLighting from "./UnderwaterLighting";
import WaterParticles from "./WaterParticles";

export default function NereidScene() {
  return (
    <>
      <SceneEnvironment />
      <UnderwaterLighting />
      <CameraController />
      <TrenchTerrain />
      <HydrothermalVents />
      <TubeWormColony />
      <VentCrabs />
      <AbyssalFish />
      <MicroLife />
      <WaterParticles />
      <ResearchSubmersible />
      <SonarEffects />
    </>
  );
}
