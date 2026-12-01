"use client";

import { TARGETS } from "@/lib/sceneConfig";
import { useExploration } from "@/lib/explorationState";

export default function TargetInformation() {
  const selected = useExploration((s) => s.selectedTarget);
  const scanned = useExploration((s) => s.scanned);
  const setPanelOpen = useExploration((s) => s.setPanelOpen);
  const open = useExploration((s) => s.panelOpen);
  if (!selected || !open) return null;

  const target = TARGETS[selected];
  return (
    <aside className="target-info hud-panel" aria-live="polite">
      <div className="panel-head">
        <span className="panel-title">Field Notes / {target.id.toUpperCase()}</span>
        <button className="btn" onClick={() => setPanelOpen(false)} aria-label="Close field notes">
          Close
        </button>
      </div>
      <div className="panel-body">
        <div className="tag">{target.category}</div>
        <h2>{target.name}</h2>
        <p>{target.summary}</p>
        <p>{target.detail}</p>
        <div className="target-reading">{target.reading}</div>
        <div className="hint" style={{ marginTop: 12 }}>
          {scanned[selected] ? "RECORDED IN DISCOVERY LOG" : "TARGET NOT YET SCANNED"}
        </div>
      </div>
    </aside>
  );
}
