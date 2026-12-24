import type { Hit } from "../../types/index.ts";
import {
  RADIO_GUESS_SECONDS,
  RADIO_LENGTHS,
  RADIO_MAX_PLAYERS,
  RADIO_POINTS,
  YEARS,
} from "../config.ts";
import { isHit } from "../isHit.ts";
import type { Scoreboard } from "../players.ts";
import { yearPoints } from "../yearRound.ts";

/**
 * waiting: bis ein Song läuft · guessing: Zeit läuft · searching: Song suchen
 * dating: Jahr eines unbekannten Songs angeben
 * reveal: Auflösung und Punkte · finished: Rangliste
 */
const PHASES = [
  "waiting",
  "guessing",
  "searching",
  "dating",
  "reveal",
  "finished",
] as const;
export type RadioPhase = (typeof PHASES)[number];

export type RadioCategory = keyof typeof RADIO_POINTS;

export interface RadioState extends Scoreboard {
  /** Anzahl Songs im Spiel. */
  length: number;
  /** Wie viele Songs schon gespielt sind. */
  turn: number;
  phase: RadioPhase;
  /** Ende der Ratezeit als Zeitstempel. Sie läuft weiter, wenn das Handy gesperrt ist. */
  guessUntil: number;
  /** Getipptes Jahr pro Person. */
  guesses: (number | null)[];
  /** `null`, wenn der Song nicht in unseren Listen steht. */
  song: Hit | null;
  /** Jahr des Songs. Bei unbekannten Songs angetippt oder `null`. */
  year: number | null;
  /** Wer wusste es? Als Nummern der Spielenden. */
  knew: Record<RadioCategory, number[]>;
}

export type RadioAction =
  | { type: "songPlays"; now: number }
  | { type: "guess"; player: number; year: number }
  | { type: "search" }
  | { type: "choose"; song: Hit | null }
  | { type: "date"; year: number | null }
  | { type: "toggleKnew"; category: RadioCategory; player: number }
  | { type: "skip" }
  | { type: "next" };

function openTurn(players: readonly string[]) {
  return {
    phase: "waiting" as const,
    guessUntil: 0,
    guesses: players.map(() => null),
    song: null,
    year: null,
    knew: { title: [], artist: [] },
  };
}

export function createRadioGame(players: string[], length: number): RadioState {
  return {
    players,
    scores: players.map(() => 0),
    length,
    turn: 0,
    ...openTurn(players),
  };
}

export function radioYearPoints({ guesses, year }: RadioState, player: number): number {
  const guess = guesses[player];

  return guess === null || year === null ? 0 : yearPoints(guess, year);
}

export function radioTurnPoints(state: RadioState, player: number): number {
  return (Object.keys(RADIO_POINTS) as RadioCategory[]).reduce(
    (sum, category) =>
      sum + (state.knew[category].includes(player) ? RADIO_POINTS[category] : 0),
    radioYearPoints(state, player),
  );
}

export function radioReducer(state: RadioState, action: RadioAction): RadioState {
  const { players, scores, phase, guesses, knew } = state;

  switch (action.type) {
    case "songPlays":
      return phase === "waiting"
        ? {
            ...state,
            phase: "guessing",
            guessUntil: action.now + RADIO_GUESS_SECONDS * 1000,
          }
        : state;

    case "guess":
      return phase === "guessing"
        ? {
            ...state,
            guesses: guesses.map((guess, player) =>
              player === action.player ? action.year : guess,
            ),
          }
        : state;

    // Auch zurück aus der Auflösung, wenn der falsche Song gewählt wurde.
    case "search":
      return phase === "guessing" || phase === "dating" || phase === "reveal"
        ? { ...state, phase: "searching" }
        : state;

    case "choose": {
      if (phase !== "searching") return state;
      const { song } = action;

      return song
        ? { ...state, phase: "reveal", song, year: song.year }
        : { ...state, phase: "dating", song: null, year: null };
    }

    case "date":
      return phase === "dating"
        ? { ...state, phase: "reveal", year: action.year }
        : state;

    case "toggleKnew": {
      if (phase !== "reveal") return state;

      const { category, player } = action;
      const list = knew[category];
      const changed = list.includes(player)
        ? list.filter((other) => other !== player)
        : [...list, player];

      return { ...state, knew: { ...knew, [category]: changed } };
    }

    case "skip":
      return phase === "guessing" || phase === "searching"
        ? { ...state, ...openTurn(players) }
        : state;

    case "next": {
      if (phase !== "reveal") return state;

      const turn = state.turn + 1;
      const next = {
        ...state,
        ...openTurn(players),
        turn,
        scores: scores.map((score, player) => score + radioTurnPoints(state, player)),
      };

      return turn === state.length ? { ...next, phase: "finished" } : next;
    }
  }
}

/** Liest einen gespeicherten Stand. Passt etwas nicht, beginnt das Spiel neu. */
export function parseRadioGame(raw: string | null): RadioState | null {
  try {
    const state = JSON.parse(raw ?? "null") as RadioState;
    const {
      players,
      scores,
      length,
      turn,
      phase,
      guessUntil,
      guesses,
      song,
      year,
      knew,
    } = state;
    const isValid =
      players.length > 0 &&
      players.length <= RADIO_MAX_PLAYERS &&
      players.every((name) => typeof name === "string") &&
      scores.length === players.length &&
      scores.every(Number.isFinite) &&
      RADIO_LENGTHS.includes(length) &&
      Number.isInteger(turn) &&
      turn >= 0 &&
      PHASES.includes(phase) &&
      (phase === "finished" ? turn === length : turn < length) &&
      Number.isFinite(guessUntil) &&
      guesses.length === players.length &&
      guesses.every((guess) => guess === null || YEARS.includes(guess)) &&
      (song === null || isHit(song)) &&
      (year === null || YEARS.includes(year)) &&
      [knew.title, knew.artist].every((list) =>
        list.every((player) => player in players),
      );

    return isValid ? state : null;
  } catch {
    return null;
  }
}
