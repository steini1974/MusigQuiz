import type { Hit } from "../types/index.ts";

/** Prüft gespeicherte Daten, bevor das Spiel sie verwendet. */
export function isHit(value: unknown): value is Hit {
  const hit = value as Hit | null;

  return (
    typeof hit?.title === "string" &&
    typeof hit.artist === "string" &&
    Number.isInteger(hit.year)
  );
}
