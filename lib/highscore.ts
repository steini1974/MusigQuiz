import type { HighscoreEntry } from "../types/index.ts";
import { HIGHSCORE_SIZE, MAX_NAME_LENGTH } from "./config.ts";

export function qualifies(entries: readonly HighscoreEntry[], score: number): boolean {
  if (score <= 0) return false;

  return entries.length < HIGHSCORE_SIZE || score > entries[entries.length - 1].score;
}

export function addEntry(
  entries: readonly HighscoreEntry[],
  entry: HighscoreEntry
): HighscoreEntry[] {
  // sort ist stabil: Bei Gleichstand bleibt der ältere Eintrag vorne.
  return [...entries, entry].sort((a, b) => b.score - a.score).slice(0, HIGHSCORE_SIZE);
}

export function cleanName(name: string): string {
  return name.trim().replace(/\s+/g, " ").slice(0, MAX_NAME_LENGTH);
}

/** Liest gespeicherte Einträge und verwirft alles, was nicht passt. */
export function parseEntries(raw: string | null): HighscoreEntry[] {
  try {
    const data: unknown = JSON.parse(raw ?? "[]");
    if (!Array.isArray(data)) return [];

    return data
      .filter(
        (entry): entry is HighscoreEntry =>
          typeof entry?.name === "string" &&
          Number.isFinite(entry?.score) &&
          typeof entry?.genre === "string" &&
          typeof entry?.playedAt === "string"
      )
      .sort((a, b) => b.score - a.score)
      .slice(0, HIGHSCORE_SIZE);
  } catch {
    return [];
  }
}
