import { BASE_POINTS, MAX_SPEED_BONUS, SNIPPET_SECONDS } from "./config.ts";

export const MAX_POINTS = BASE_POINTS + MAX_SPEED_BONUS;

/** Punkte für eine richtige Antwort bei so vielen verbleibenden Sekunden. */
export function pointsFor(remainingSeconds: number): number {
  const share = Math.min(1, Math.max(0, remainingSeconds / SNIPPET_SECONDS));

  return BASE_POINTS + Math.round(MAX_SPEED_BONUS * share);
}
