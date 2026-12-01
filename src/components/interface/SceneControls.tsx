"use client";

import { useExploration } from "@/lib/explorationState";

export default function SceneControls() {
  const mode = useExploration((s) => s.mode);
  const setMode = useExploration((s) => s.setMode);
  const spotlightsOn = useExploration((s) => s.spotlightsOn);
  const toggleSpotlights = useExploration((s) => s.toggleSpotlights);
  const intensity = useExploration((s) => s.spotlightIntensity);
  const setIntensity = useExploration((s) => s.setSpotlightIntensity);
  const triggerSonar = useExploration((s) => s.triggerSonar);
  const reset = useExploration((s) => s.reset);

  return (
    <section className="hud-panel">
      <div className="panel-head">
        <span className="panel-title">Vehicle Controls</span>
        <span className="panel-index">02</span>
      </div>
      <div className="panel-body">
        <div className="control-group">
          <div className="control-label">Operation Mode</div>
          <div className="btn-row">
            <button data-testid="mode-orbit" className={`btn${mode === "orbit" ? " active" : ""}`} onClick={() => setMode("orbit")}>
              Orbit
            </button>
            <button data-testid="mode-pilot" className={`btn${mode === "pilot" ? " active" : ""}`} onClick={() => setMode("pilot")}>
              Pilot
            </button>
          </div>
        </div>

        <div className="control-group">
          <div className="control-label">Forward Spotlights</div>
          <div className="btn-row">
            <button data-testid="lights-toggle" className={`btn${spotlightsOn ? " active" : ""}`} onClick={toggleSpotlights}>
              {spotlightsOn ? "Lights On" : "Lights Off"}
            </button>
            <button data-testid="sonar-pulse" className="btn amber" onClick={triggerSonar}>
              Sonar Pulse
            </button>
          </div>
          <div className="control-label" style={{ marginTop: 9 }}>
            Intensity {Math.round(intensity * 100)}%
          </div>
          <input
            className="slider"
            type="range"
            min={0.2}
            max={1.6}
            step={0.05}
            value={intensity}
            onChange={(e) => setIntensity(Number(e.target.value))}
            aria-label="Spotlight intensity"
          />
        </div>

        <div className="control-group">
          <div className="control-label">Pilot Keys</div>
          <div className="hint">W/S forward + reverse, A/D lateral, Q/E ascend + descend.</div>
          <div className="btn-row" style={{ marginTop: 8 }}>
            <button className="btn" onClick={reset}>Reset Expedition</button>
          </div>
        </div>
      </div>
    </section>
  );
}
