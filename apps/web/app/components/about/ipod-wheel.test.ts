import { describe, expect, it } from "vitest";
import {
  WHEEL_FULL_SWEEP_RADIANS,
  WHEEL_STEP_VOLUME,
  applyWheelAngleDelta,
  clampVolume,
  computeAngleFromCenter,
  getWheelStepFromDeltaY,
  isPointInWheelRing,
  normalizeAngleDelta,
} from "./ipod-wheel";

describe("ipod-wheel helpers", () => {
  it("clamps volume cleanly between 0 and 1 and handles non-finite inputs", () => {
    expect(clampVolume(-0.25)).toBe(0);
    expect(clampVolume(0)).toBe(0);
    expect(clampVolume(0.42)).toBe(0.42);
    expect(clampVolume(1.4)).toBe(1);
    expect(clampVolume(Number.NaN)).toBe(1);
    expect(clampVolume(Number.POSITIVE_INFINITY)).toBe(1);
  });

  it("detects points strictly inside the outer Click Wheel ring", () => {
    // Center button radius 32px, outer wheel radius 96px
    expect(isPointInWheelRing(0, 0, 32, 96)).toBe(false);
    expect(isPointInWheelRing(20, 20, 32, 96)).toBe(false);
    expect(isPointInWheelRing(32, 0, 32, 96)).toBe(true);
    expect(isPointInWheelRing(0, -64, 32, 96)).toBe(true);
    expect(isPointInWheelRing(64, 0, 32, 96)).toBe(true);
    expect(isPointInWheelRing(0, 96, 32, 96)).toBe(true);
    expect(isPointInWheelRing(97, 0, 32, 96)).toBe(false);
  });

  it("normalizes angle deltas smoothly across the -PI/+PI seam", () => {
    const justBelowNineOClock = computeAngleFromCenter(-100, 1);
    const justAboveNineOClock = computeAngleFromCenter(-100, -1);

    // Moving clockwise across 9 o'clock should be a small positive delta
    const clockwiseDelta = normalizeAngleDelta(
      justAboveNineOClock - justBelowNineOClock,
    );
    expect(clockwiseDelta).toBeGreaterThan(0);
    expect(clockwiseDelta).toBeLessThan(0.1);

    // Moving counter-clockwise across 9 o'clock should be a small negative delta
    const counterClockwiseDelta = normalizeAngleDelta(
      justBelowNineOClock - justAboveNineOClock,
    );
    expect(counterClockwiseDelta).toBeLessThan(0);
    expect(counterClockwiseDelta).toBeGreaterThan(-0.1);

    expect(normalizeAngleDelta(Number.NaN)).toBe(0);
    expect(normalizeAngleDelta(Number.POSITIVE_INFINITY)).toBe(0);
  });

  it("maps clockwise wheel rotation to volume increase and counter-clockwise to decrease", () => {
    const halfSweep = WHEEL_FULL_SWEEP_RADIANS / 2;
    expect(applyWheelAngleDelta(0.2, halfSweep)).toBeCloseTo(0.7, 5);
    expect(applyWheelAngleDelta(0.5, -halfSweep)).toBeCloseTo(0, 5);
    expect(applyWheelAngleDelta(0.8, halfSweep)).toBe(1);
    expect(applyWheelAngleDelta(0.4, Number.NaN)).toBe(0.4);
    expect(applyWheelAngleDelta(0.4, Number.POSITIVE_INFINITY)).toBe(0.4);
    expect(applyWheelAngleDelta(0.4, 0.5, 0)).toBe(0.4);
    expect(applyWheelAngleDelta(0.4, 0.5, Number.NaN)).toBe(0.4);
  });

  it("maps scroll wheel deltaY to signed volume steps", () => {
    expect(getWheelStepFromDeltaY(-100)).toBe(WHEEL_STEP_VOLUME);
    expect(getWheelStepFromDeltaY(100)).toBe(-WHEEL_STEP_VOLUME);
    expect(getWheelStepFromDeltaY(0)).toBe(0);
    expect(getWheelStepFromDeltaY(Number.NaN)).toBe(0);
    expect(getWheelStepFromDeltaY(-100, Number.NaN)).toBe(0);
  });
});
