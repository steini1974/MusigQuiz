import { BASE_POINTS, MAX_SPEED_BONUS } from "./config.ts";

export const MAX_POINTS = BASE_POINTS + MAX_SPEED_BONUS;

/** Punkte für eine richtige Antwort. Der Bonus folgt dem Anteil der Restzeit. */
export function pointsFor(remainingSeconds: number, durationSeconds: number): number {
  const share = Math.min(1, Math.max(0, remainingSeconds / durationSeconds));

  return BASE_POINTS + Math.round(MAX_SPEED_BONUS * share);
}
