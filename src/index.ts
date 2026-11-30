/**
 * run-pace-utils
 * Dependency-free utilities for running pace calculations.
 */

/** Convert a pace (seconds per kilometre) to speed in km/h. */
export function paceToSpeedKmh(paceSecPerKm: number): number {
  if (paceSecPerKm <= 0) throw new Error("pace must be positive");
  return 3600 / paceSecPerKm;
}

/** Convert a speed in km/h to pace in seconds per kilometre. */
export function speedKmhToPace(speedKmh: number): number {
  if (speedKmh <= 0) throw new Error("speed must be positive");
  return 3600 / speedKmh;
}

/** Convert a pace (seconds per kilometre) to speed in m/s. */
export function paceToSpeedMs(paceSecPerKm: number): number {
  if (paceSecPerKm <= 0) throw new Error("pace must be positive");
  return 1000 / paceSecPerKm;
}

/**
 * Predict a race time with the Riegel formula:
 *   T2 = T1 * (D2 / D1) ^ exponent
 * Distances in kilometres, times in seconds.
 * The classic exponent is 1.06; trained endurance runners often use ~1.05.
 */
export function predictRaceTime(
  knownTimeSec: number,
  knownDistanceKm: number,
  targetDistanceKm: number,
  exponent = 1.06,
): number {
  if (knownTimeSec <= 0 || knownDistanceKm <= 0 || targetDistanceKm <= 0) {
    throw new Error("time and distances must be positive");
  }
  return knownTimeSec * Math.pow(targetDistanceKm / knownDistanceKm, exponent);
}

export interface Split {
  /** Kilometre mark at the end of this split. */
  km: number;
  /** Seconds taken for this split. */
  splitSec: number;
  /** Cumulative seconds at the end of this split. */
  cumulativeSec: number;
}

/**
 * Build a split table for a target finish time.
 * strategy "even" keeps every split identical; "negative" makes the
 * second half slightly faster (about 1% per half by default).
 */
export function buildSplits(
  distanceKm: number,
  targetTimeSec: number,
  strategy: "even" | "negative" = "even",
): Split[] {
  if (distanceKm <= 0 || targetTimeSec <= 0) {
    throw new Error("distance and time must be positive");
  }
  const wholeKm = Math.floor(distanceKm);
  const remainder = distanceKm - wholeKm;
  const segments: number[] = Array(wholeKm).fill(1);
  if (remainder > 0) segments.push(remainder);

  const avgPace = targetTimeSec / distanceKm;
  const splits: Split[] = [];
  let cumulative = 0;
  segments.forEach((segKm, i) => {
    let pace = avgPace;
    if (strategy === "negative") {
      const midpoint = segments.length / 2;
      pace = avgPace * (i < midpoint ? 1.005 : 0.995);
    }
    const splitSec = pace * segKm;
    cumulative += splitSec;
    splits.push({
      km: Math.round((segments.slice(0, i + 1).reduce((a, b) => a + b, 0)) * 1000) / 1000,
      splitSec,
      cumulativeSec: cumulative,
    });
  });
  // Normalise so the final cumulative time matches the target exactly.
  const drift = targetTimeSec - cumulative;
  if (splits.length > 0 && Math.abs(drift) > 0.001) {
    splits[splits.length - 1].splitSec += drift;
    splits[splits.length - 1].cumulativeSec = targetTimeSec;
  }
  return splits;
}

/** Format seconds as "H:MM:SS" (or "M:SS" under one hour). */
export function formatTime(totalSec: number): string {
  const sec = Math.round(totalSec);
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  const mm = h > 0 ? String(m).padStart(2, "0") : String(m);
  const ss = String(s).padStart(2, "0");
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

/** Format a pace in seconds per kilometre as "M:SS/km". */
export function formatPace(paceSecPerKm: number): string {
  return `${formatTime(paceSecPerKm)}/km`;
}
