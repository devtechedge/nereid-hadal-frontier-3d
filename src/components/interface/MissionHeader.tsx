"use client";

import { useExploration } from "@/lib/explorationState";
import ThemeToggle from "./ThemeToggle";

export default function MissionHeader() {
  const status = useExploration((s) => s.status);
  const mode = useExploration((s) => s.mode);
  const amber = mode === "pilot";

  return (
    <header className="mission-header hud-panel">
      <div className="mission-brand">
        <div className="mission-mark" aria-hidden="true" />
        <div>
          <div className="mission-name">NEREID</div>
          <div className="mission-sub">AN EXPEDITION INTO THE DARKNESS BENEATH THE OCEAN</div>
        </div>
      </div>
      <div className="mission-meta">
        <div className="meta-cell">
          <span className="meta-label">Mission</span>
          <span className="meta-value">NRV-3800 / 07</span>
        </div>
        <div className="meta-cell">
          <span className="meta-label">Location</span>
          <span className="meta-value">HADAL FRONTIER</span>
        </div>
        <div className="meta-cell">
          <span className="meta-label">Status</span>
          <span className="meta-value">
            <span className={`status-dot${amber ? " amber" : ""}`} />
            {status}
          </span>
        </div>
        <ThemeToggle />
      </div>
    </header>
  );
}
