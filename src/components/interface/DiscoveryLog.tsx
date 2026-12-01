"use client";

import { TARGETS, TARGET_IDS, type TargetId } from "@/lib/sceneConfig";
import { useExploration } from "@/lib/explorationState";

export default function DiscoveryLog() {
  const scanned = useExploration((s) => s.scanned);
  const selected = useExploration((s) => s.selectedTarget);
  const scanTarget = useExploration((s) => s.scanTarget);
  const selectTarget = useExploration((s) => s.selectTarget);
  const done = TARGET_IDS.filter((id) => scanned[id]).length;

  const open = (id: TargetId) => selectTarget(selected === id ? null : id);

  return (
    <section className="hud-panel">
      <div className="panel-head">
        <span className="panel-title">Discovery Log</span>
        <span className="panel-index" data-testid="discovery-count">{done} / {TARGET_IDS.length}</span>
      </div>
      <div className="panel-body">
        <div className="bar-track" style={{ marginBottom: 10 }}>
          <div
            className="bar-fill"
            style={{ width: `${(done / TARGET_IDS.length) * 100}%` }}
          />
        </div>
        <div className="target-list">
          {TARGET_IDS.map((id) => {
            const target = TARGETS[id];
            return (
              <div
                key={id}
                className={`target-item${scanned[id] ? " scanned" : ""}`}
              >
                <button
                  className="btn"
                  style={{ padding: 0, border: 0, background: "none", textAlign: "left", whiteSpace: "normal" }}
                  onClick={() => open(id)}
                  aria-label={`Open ${target.name} information`}
                >
                  <span className="target-name">{scanned[id] ? target.name : "UNIDENTIFIED TARGET"}</span>
                  <span className="target-cat">
                    {scanned[id] ? target.category : "AWAITING SCAN"}
                  </span>
                </button>
                <button
                  data-testid={`scan-${id}`}
                  className={`btn${scanned[id] ? " active" : ""}`}
                  onClick={() => scanTarget(id)}
                  disabled={scanned[id]}
                >
                  {scanned[id] ? "LOGGED" : "SCAN"}
                </button>
              </div>
            );
          })}
        </div>
        <div className="hint" style={{ marginTop: 10 }}>
          Scan a target to record it in the expedition log and open its field notes.
        </div>
      </div>
    </section>
  );
}
