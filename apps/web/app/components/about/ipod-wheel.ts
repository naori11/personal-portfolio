export const WHEEL_DRAG_THRESHOLD_PX = 6;
export const WHEEL_FULL_SWEEP_RADIANS = (300 * Math.PI) / 180;
export const WHEEL_STEP_VOLUME = 0.05;
export const VOLUME_BAR_TIMEOUT_MS = 2000;

/** Clamp an audio gain value to the valid `[0, 1]` range. */
export function clampVolume(value: number): number {
  if (!Number.isFinite(value)) return 1;
  return Math.max(0, Math.min(1, value));
}

/** Return true when `(dx, dy)` falls within the outer Click Wheel ring. */
export function isPointInWheelRing(
  dx: number,
  dy: number,
  innerRadius: number,
  outerRadius: number,
): boolean {
  const distance = Math.hypot(dx, dy);
  return distance >= innerRadius && distance <= outerRadius;
}

/** Compute screen-space polar angle in `(-PI, PI]` from the wheel center. */
export function computeAngleFromCenter(dx: number, dy: number): number {
  return Math.atan2(dy, dx);
}

/** Wrap an angular delta into `(-PI, PI]` so crossing the ±PI seam stays continuous. */
export function normalizeAngleDelta(delta: number): number {
  if (!Number.isFinite(delta)) return 0;
  let normalized = delta;
  while (normalized > Math.PI) normalized -= 2 * Math.PI;
  while (normalized <= -Math.PI) normalized += 2 * Math.PI;
  return normalized;
}

/** Apply a signed angular sweep to the current `[0, 1]` volume. */
export function applyWheelAngleDelta(
  currentVolume: number,
  angleDelta: number,
  fullSweepRadians: number = WHEEL_FULL_SWEEP_RADIANS,
): number {
  if (
    !Number.isFinite(angleDelta) ||
    !Number.isFinite(fullSweepRadians) ||
    fullSweepRadians <= 0
  ) {
    return clampVolume(currentVolume);
  }
  return clampVolume(currentVolume + angleDelta / fullSweepRadians);
}

/** Map a mouse-wheel `deltaY` value to a signed volume step (scroll up increases volume). */
export function getWheelStepFromDeltaY(
  deltaY: number,
  step: number = WHEEL_STEP_VOLUME,
): number {
  if (!Number.isFinite(deltaY) || deltaY === 0 || !Number.isFinite(step)) {
    return 0;
  }
  return deltaY < 0 ? step : -step;
}
