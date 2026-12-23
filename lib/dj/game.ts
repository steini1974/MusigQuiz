import type { Hit } from "../../types/index.ts";
import {
  DJ_GUESS_SECONDS,
  DJ_MAX_PLAYERS,
  DJ_MIN_PLAYERS,
  DJ_POINTS,
  DJ_TARGET_SONGS,
} from "../config.ts";
import { isHit } from "../isHit.ts";
import { shuffle } from "../shuffle.ts";

/**
 * handover: Gerät weitergeben · secret: nur der DJ sieht den Song
 * guessing: Zeit läuft · reveal: Auflösung und Punkte · finished: Rangliste
 */
const PHASES = ["handover", "secret", "guessing", "reveal", "finished"] as const;
export type DjPhase = (typeof PHASES)[number];

/** Wer wusste was? Als Nummern der Spielenden. */
export interface DjAwards {
  title: number[];
  artist: number[];
  year: number[];
}

export type DjCategory = keyof DjAwards;

export interface DjGameState {
  players: string[];
  scores: number[];
  /** Wie viele Songs schon gespielt sind. */
  turn: number;
  phase: DjPhase;
  /** Der erste Song ist an der Reihe. Gespielte Songs fallen weg. */
  queue: Hit[];
  /** Ende der Ratezeit als Zeitstempel, damit sie auch ein Neuladen übersteht. */
  guessUntil: number;
  /** Der DJ behält das Gerät, weil der Player darauf läuft. Der Song bleibt sichtbar. */
  djHolds: boolean;
  awards: DjAwards;
}

export type DjGameAction =
  | { type: "takeDevice" }
  | { type: "otherSong" }
  | { type: "musicPlays"; now: number; djHolds: boolean }
  | { type: "reveal" }
  | { type: "toggleAward"; category: DjCategory; player: number }
  | { type: "next" };

const NO_AWARDS: DjAwards = { title: [], artist: [], year: [] };

/** Alle sind gleich oft DJ, darum ist die Anzahl Songs ein Vielfaches. */
export function turnsPerPlayer(playerCount: number): number {
  return Math.max(1, Math.round(DJ_TARGET_SONGS / playerCount));
}

export function totalTurns(playerCount: number): number {
  return playerCount * turnsPerPlayer(playerCount);
}

export function createDjGame(
  players: string[],
  hits: readonly Hit[],
  random = Math.random,
): DjGameState {
  return {
    players,
    scores: players.map(() => 0),
    turn: 0,
    phase: "handover",
    queue: shuffle(hits, random),
    guessUntil: 0,
    djHolds: false,
    awards: NO_AWARDS,
  };
}

export function currentDj({ turn, players }: DjGameState): number {
  return turn % players.length;
}

function addAwards({ scores, awards }: DjGameState): number[] {
  return scores.map((score, player) =>
    (Object.keys(DJ_POINTS) as DjCategory[]).reduce(
      (sum, category) =>
        sum + (awards[category].includes(player) ? DJ_POINTS[category] : 0),
      score,
    ),
  );
}

function toggle(list: number[], player: number, allowsSeveral: boolean): number[] {
  if (list.includes(player)) return list.filter((other) => other !== player);

  return allowsSeveral ? [...list, player] : [player];
}

export function djGameReducer(state: DjGameState, action: DjGameAction): DjGameState {
  const { phase, queue, awards } = state;

  switch (action.type) {
    case "takeDevice":
      return phase === "handover" ? { ...state, phase: "secret" } : state;

    case "otherSong":
      // Hinten anstellen: Der Song kommt erst wieder, wenn alle anderen durch sind.
      return phase === "secret"
        ? { ...state, queue: [...queue.slice(1), queue[0]] }
        : state;

    case "musicPlays":
      return phase === "secret"
        ? {
            ...state,
            phase: "guessing",
            guessUntil: action.now + DJ_GUESS_SECONDS * 1000,
            djHolds: action.djHolds,
          }
        : state;

    case "reveal":
      return phase === "secret" || phase === "guessing"
        ? { ...state, phase: "reveal" }
        : state;

    case "toggleAward": {
      const { category, player } = action;
      if (phase !== "reveal" || player === currentDj(state)) return state;

      // Titel und Interpret gehen an die schnellste Person, das Jahr tippen alle.
      const players = toggle(awards[category], player, category === "year");
      return { ...state, awards: { ...awards, [category]: players } };
    }

    case "next": {
      if (phase !== "reveal") return state;

      const turn = state.turn + 1;
      return {
        ...state,
        scores: addAwards(state),
        turn,
        phase: turn === totalTurns(state.players.length) ? "finished" : "handover",
        queue: queue.slice(1),
        awards: NO_AWARDS,
      };
    }
  }
}

export interface Ranked {
  name: string;
  score: number;
  rank: number;
}

/** Bei Gleichstand teilen sich alle den Rang, der nächste fällt aus. */
export function ranking({ players, scores }: DjGameState): Ranked[] {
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

/**
 * Liest einen gespeicherten Stand. War die Lösung offen, geht es bei der
 * Übergabe weiter: Vielleicht hält gerade jemand anderes das Gerät.
 */
export function parseDjGame(raw: string | null): DjGameState | null {
  try {
    const state = JSON.parse(raw ?? "null") as DjGameState;
    const { players, scores, turn, phase, queue, guessUntil, awards } = state;
    const isPlayer = (player: number) => player in players;
    const isValid =
      players.length >= DJ_MIN_PLAYERS &&
      players.length <= DJ_MAX_PLAYERS &&
      players.every((name) => typeof name === "string") &&
      scores.length === players.length &&
      scores.every(Number.isFinite) &&
      Number.isInteger(turn) &&
      turn >= 0 &&
      PHASES.includes(phase) &&
      (phase === "finished") === (turn === totalTurns(players.length)) &&
      queue.length >= totalTurns(players.length) - turn &&
      queue.every(isHit) &&
      Number.isFinite(guessUntil) &&
      [awards.title, awards.artist, awards.year].every((list) => list.every(isPlayer));
    if (!isValid) return null;

    const djHolds = state.djHolds === true;
    const showsSong = phase === "secret" || (phase === "guessing" && djHolds);

    return { ...state, djHolds, phase: showsSong ? "handover" : phase };
  } catch {
    return null;
  }
}

export function parseNames(raw: string | null): string[] {
  try {
    const names: unknown = JSON.parse(raw ?? "[]");
    if (!Array.isArray(names)) return [];

    return names
      .filter((name): name is string => typeof name === "string" && name !== "")
      .slice(0, DJ_MAX_PLAYERS);
  } catch {
    return [];
  }
}
