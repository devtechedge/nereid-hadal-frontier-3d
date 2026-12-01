"use client";

import { useEffect } from "react";
import { clearInput, input, useExploration } from "@/lib/explorationState";

const KEYS: Record<string, keyof typeof input> = {
  w: "forward",
  s: "forward",
  a: "strafe",
  d: "strafe",
  q: "vertical",
  e: "vertical",
};

export default function MobileControls() {
  const mode = useExploration((s) => s.mode);

  useEffect(() => {
    const down = (event: KeyboardEvent) => {
      if (useExploration.getState().mode !== "pilot") return;
      const key = event.key.toLowerCase();
      const slot = KEYS[key];
      if (!slot) return;
      if (slot === "forward") input.forward = key === "w" ? 1 : -1;
      if (slot === "strafe") input.strafe = key === "d" ? 1 : -1;
      if (slot === "vertical") input.vertical = key === "e" ? 1 : -1;
      event.preventDefault();
    };
    const up = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      const slot = KEYS[key];
      if (!slot) return;
      if (slot === "forward" && ((key === "w" && input.forward > 0) || (key === "s" && input.forward < 0))) input.forward = 0;
      if (slot === "strafe" && ((key === "d" && input.strafe > 0) || (key === "a" && input.strafe < 0))) input.strafe = 0;
      if (slot === "vertical" && ((key === "e" && input.vertical > 0) || (key === "q" && input.vertical < 0))) input.vertical = 0;
    };
    const blur = () => clearInput();
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
      clearInput();
    };
  }, []);

  if (mode !== "pilot") return null;

  const bind = (slot: keyof typeof input, value: number) => ({
    onPointerDown: () => { input[slot] = value; },
    onPointerUp: () => { input[slot] = 0; },
    onPointerLeave: () => { input[slot] = 0; },
    onPointerCancel: () => { input[slot] = 0; },
  });

  return (
    <div className="mobile-pad" aria-label="Submersible movement controls">
      <span />
      <button {...bind("vertical", 1)} aria-label="Ascend">E</button>
      <span />
      <button {...bind("strafe", -1)} aria-label="Move left">A</button>
      <button {...bind("forward", 1)} aria-label="Move forward">W</button>
      <button {...bind("strafe", 1)} aria-label="Move right">D</button>
      <span />
      <button {...bind("vertical", -1)} aria-label="Descend">Q</button>
      <span />
    </div>
  );
}
