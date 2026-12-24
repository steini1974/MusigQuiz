/** Namen und Punkte für Spiele mit mehreren Personen an einem Gerät. */
export interface Scoreboard {
  players: string[];
  scores: number[];
}

export interface Ranked {
  name: string;
  score: number;
  rank: number;
}

/** Bei Gleichstand teilen sich alle den Rang, der nächste fällt aus. */
export function ranking({ players, scores }: Scoreboard): Ranked[] {
  return players
    .map((name, player) => ({
      name,
      score: scores[player],
      rank: 1 + scores.filter((score) => score > scores[player]).length,
    }))
    .sort((a, b) => a.rank - b.rank);
}

/** Gross- und Kleinschreibung unterscheidet keine Namen. */
export function isNameTaken(names: readonly string[], name: string): boolean {
  return names.some((other) => other.toLowerCase() === name.toLowerCase());
}

export function parseNames(raw: string | null, max: number): string[] {
  try {
    const names: unknown = JSON.parse(raw ?? "[]");
    if (!Array.isArray(names)) return [];

    return names
      .filter((name): name is string => typeof name === "string" && name !== "")
      .slice(0, max);
  } catch {
    return [];
  }
}
