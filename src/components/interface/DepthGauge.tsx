"use client";

import { pressureAt } from "@/lib/sceneConfig";
import { useExploration } from "@/lib/explorationState";

export default function DepthGauge() {
  const depth = useExploration((s) => s.depth);
  const heading = useExploration((s) => s.heading);
  const power = useExploration((s) => s.power);
  const pressure = pressureAt(depth);

  return (
    <section className="hud-panel">
      <div className="panel-head">
        <span className="panel-title">Depth Instrumentation</span>
        <span className="panel-index">01</span>
      </div>
      <div className="panel-body">
        <div className="readout-large" data-testid="depth-readout">
          {Math.round(depth).toLocaleString("en-US")}
          <span className="readout-unit">m</span>
        </div>
        <div className="hint" style={{ marginTop: 5 }}>ALTITUDE BELOW SURFACE</div>

        <div style={{ marginTop: 12 }}>
          <div className="telemetry-row">
            <span className="telemetry-key">PRESSURE</span>
            <span className="telemetry-val amber">{pressure.toFixed(1)} bar</span>
          </div>
          <div className="bar-track">
            <div className="bar-fill amber" style={{ width: `${Math.min(100, (pressure / 420) * 100)}%` }} />
          </div>
          <div className="hint" style={{ marginTop: 4 }}>P = 1 + 0.1013 x depth (bar), simplified</div>

          <div className="telemetry-row">
            <span className="telemetry-key">HEADING</span>
            <span className="telemetry-val cyan">
              {((heading * 180) / Math.PI).toFixed(0).padStart(3, "0")} deg
            </span>
          </div>
          <div className="telemetry-row">
            <span className="telemetry-key">POWER</span>
            <span className="telemetry-val">{Math.round(power)}%</span>
          </div>
          <div className="bar-track">
            <div className="bar-fill" style={{ width: `${power}%` }} />
          </div>
          <div className="telemetry-row">
            <span className="telemetry-key">VEHICLE</span>
            <span className="telemetry-val cyan">ROV / TETHERED</span>
          </div>
        </div>
      </div>
    </section>
  );
}
