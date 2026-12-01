import { describe, expect, it } from "vitest";
import { clampToBounds, constrainVehicle, resolveObstacles } from "../collision";
import { CAMERA_PRESETS } from "../cameraPresets";
import { depthAt, pressureAt, TARGET_IDS, WORLD } from "../sceneConfig";

describe("hydrostatic telemetry model", () => {
  it("returns the stated baseline depth at the vehicle start altitude", () => {
    expect(depthAt(WORLD.vehicleStart.y)).toBe(3800);
  });

  it("increases depth when the vehicle descends", () => {
    expect(depthAt(WORLD.vehicleStart.y - 2)).toBe(3808);
    expect(depthAt(WORLD.vehicleStart.y + 2)).toBe(3792);
  });

  it("uses the documented simplified pressure relation", () => {
    expect(pressureAt(3800)).toBeCloseTo(1 + 3800 * 0.1013, 4);
    expect(pressureAt(depthAt(WORLD.vehicleStart.y))).toBeGreaterThan(380);
  });
});

describe("vehicle constraints", () => {
  it("clamps the vehicle inside the exploration volume", () => {
    expect(clampToBounds({ x: 500, y: -50, z: -500 })).toEqual({
      x: WORLD.bounds.maxX,
      y: WORLD.bounds.minY,
      z: WORLD.bounds.minZ,
    });
  });

  it("pushes the vehicle outside the main chimney", () => {
    const result = resolveObstacles({ x: 0.2, y: 2, z: 0 });
    expect(Math.hypot(result.x, result.z)).toBeGreaterThanOrEqual(3.1);
  });

  it("lets the vehicle pass above a chimney", () => {
    const above = { x: 0, y: 14, z: 0 };
    expect(resolveObstacles(above)).toEqual(above);
  });

  it("constrains a position in one pass", () => {
    const result = constrainVehicle({ x: 400, y: 2, z: 0 });
    expect(result.x).toBeLessThanOrEqual(WORLD.bounds.maxX);
    expect(Math.hypot(result.x, result.z)).toBeGreaterThanOrEqual(3.1);
  });
});

describe("expedition configuration", () => {
  it("defines five distinct camera presets", () => {
    expect(CAMERA_PRESETS).toHaveLength(5);
    expect(new Set(CAMERA_PRESETS.map((preset) => preset.id)).size).toBe(5);
  });

  it("keeps every camera outside the main chimney", () => {
    for (const preset of CAMERA_PRESETS) {
      const distance = Math.hypot(preset.position[0], preset.position[2]);
      expect(distance).toBeGreaterThan(2.5);
    }
  });

  it("defines three discoverable targets", () => {
    expect(TARGET_IDS).toEqual(["smoker", "tubeworms", "crab"]);
  });
});
