import type { Hit, SongVideo } from "../types/index.ts";
import { ANSWERS_PER_QUESTION, QUESTIONS_PER_ROUND, TITLE_POINTS } from "./config.ts";
import { shuffle } from "./shuffle.ts";
import { addWrongAnswers, songLabel, type SongName } from "./wrongAnswers.ts";

export interface TitleQuestion {
  video: SongVideo;
  answers: string[];
  correctAnswer: string;
}

export interface TitleRound {
  /**
   * Probelieder, damit das Handy den Ton freigibt. Sie kommen in der Runde nicht
   * vor. Läuft das erste nicht, folgt das nächste.
   */
  samples: SongVideo[];
  questions: TitleQuestion[];
}

/**
 * warmup: Probelied · ready: wartet auf «Los» · countdown: Handy umdrehen
 * listening: Song lädt und läuft · choosing: Antworten stehen zur Wahl
 * answered: aufgelöst · failed: Song startet nicht · finished: Ende
 */
export type TitlePhase =
  | "warmup"
  | "ready"
  | "countdown"
  | "listening"
  | "choosing"
  | "answered"
  | "failed"
  | "finished";

export interface TitleGameState extends TitleRound {
  phase: TitlePhase;
  index: number;
  /** Gewählte Antworten, `null` für übersprungene Songs. */
  results: (string | null)[];
}

export type TitleGameAction =
  | { type: "warmedUp" }
  | { type: "go" }
  | { type: "listen" }
  | { type: "heard" }
  | { type: "failed" }
  | { type: "answer"; answer: string }
  | { type: "skip" }
  | { type: "next" }
  | { type: "restart"; round: TitleRound };

export function buildTitleRound(
  videos: readonly SongVideo[],
  hits: readonly Hit[],
  random = Math.random,
): TitleRound {
  const mixed = shuffle(videos, random);
  const songs = mixed.slice(0, QUESTIONS_PER_ROUND);

  return {
    samples: mixed.slice(QUESTIONS_PER_ROUND),
    questions: songs.map((video) => {
      const answers: SongName[] = [video];
      addWrongAnswers(answers, hits, ANSWERS_PER_QUESTION, random);

      return {
        video,
        answers: shuffle(answers.map(songLabel), random),
        correctAnswer: songLabel(video),
      };
    }),
  };
}

export function createTitleGame(round: TitleRound): TitleGameState {
  return { ...round, phase: "warmup", index: 0, results: [] };
}

function advance(state: TitleGameState): TitleGameState {
  const isLast = state.index === state.questions.length - 1;

  return {
    ...state,
    index: isLast ? state.index : state.index + 1,
    phase: isLast ? "finished" : "ready",
  };
}

export function titleGameReducer(
  state: TitleGameState,
  action: TitleGameAction,
): TitleGameState {
  const { phase, results } = state;

  switch (action.type) {
    case "warmedUp":
      return phase === "warmup" ? { ...state, phase: "ready" } : state;

    case "go":
      return phase === "ready" || phase === "failed"
        ? { ...state, phase: "countdown" }
        : state;

    case "listen":
      return phase === "countdown" ? { ...state, phase: "listening" } : state;

    case "heard":
      return phase === "listening" ? { ...state, phase: "choosing" } : state;

    case "failed":
      return phase === "listening" ? { ...state, phase: "failed" } : state;

    case "answer":
      return phase === "choosing"
        ? { ...state, phase: "answered", results: [...results, action.answer] }
        : state;

    case "skip":
      return phase === "failed"
        ? advance({ ...state, results: [...results, null] })
        : state;

    case "next":
      return phase === "answered" ? advance(state) : state;

    case "restart":
      // Der Ton ist schon freigegeben, das Probelied entfällt.
      return { ...createTitleGame(action.round), phase: "ready" };
  }
}

export function titleCorrectCount({ questions, results }: TitleGameState): number {
  return results.filter((answer, index) => answer === questions[index].correctAnswer)
    .length;
}

/** Übersprungene Songs zählen nicht mit. */
export function titlePlayedCount({ results }: TitleGameState): number {
  return results.filter((answer) => answer !== null).length;
}

export function titleScore(state: TitleGameState): number {
  return titleCorrectCount(state) * TITLE_POINTS;
}
