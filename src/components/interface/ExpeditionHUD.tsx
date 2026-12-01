"use client";

import { CAMERA_PRESETS } from "@/lib/cameraPresets";
import { useExploration } from "@/lib/explorationState";
import DepthGauge from "./DepthGauge";
import DiscoveryLog from "./DiscoveryLog";
import MissionHeader from "./MissionHeader";
import MobileControls from "./MobileControls";
import SceneControls from "./SceneControls";
import TargetInformation from "./TargetInformation";

export default function ExpeditionHUD() {
  const presetId = useExploration((s) => s.presetId);
  const setPreset = useExploration((s) => s.setPreset);
  const sonarNonce = useExploration((s) => s.sonarNonce);

  return (
    <div className="hud">
      <MissionHeader />

      <div className="left-column">
        <DepthGauge />
        <DiscoveryLog />
      </div>

      <div className="center-stage">
        <TargetInformation />
      </div>

      <div className="right-column">
        <SceneControls />
      </div>

      <nav className="preset-bar hud-panel" aria-label="Camera viewpoints">
        {CAMERA_PRESETS.map((preset, index) => (
          <button
            key={preset.id}
            data-testid={`preset-${preset.id}`}
            className={`btn preset-btn${presetId === preset.id ? " active" : ""}`}
            onClick={() => setPreset(preset.id)}
            title={preset.caption}
          >
            {String(index + 1).padStart(2, "0")} / {preset.label}
            <small>{preset.caption}</small>
          </button>
        ))}
      </nav>

      {sonarNonce > 0 && (
        <div className="sonar-overlay" key={sonarNonce} aria-hidden="true">
          <div className="sonar-ring" />
          <div className="sonar-ring" />
          <div className="sonar-ring" />
          <div className="sonar-label">SONAR SWEEP / ACTIVE</div>
        </div>
      )}

      <MobileControls />
    </div>
  );
}
