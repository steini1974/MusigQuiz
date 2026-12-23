import type { Question } from "../types/index.ts";
import { pointsFor } from "./score.ts";

/**
 * ready: wartet auf den Start · loading: Ausschnitt lädt · playing: Zeit läuft
 * timeUp: Zeit um, Antwort noch möglich · answered: aufgelöst · finished: Ende
 */
export type GamePhase =
  | "ready"
  | "loading"
  | "playing"
  | "timeUp"
  | "answered"
  | "finished";

export interface GameState {
  questions: Question[];
  index: number;
  phase: GamePhase;
  selected: string | null;
  points: number;
  score: number;
  correctCount: number;
  mediaFailed: boolean;
}

export type GameAction =
  | { type: "load" }
  | { type: "play" }
  | { type: "timeUp" }
  | { type: "mediaFailed" }
  | { type: "answer"; answer: string; remainingSeconds: number }
  | { type: "next" }
  | { type: "restart"; questions: Question[] };

export function createGame(questions: Question[]): GameState {
  return {
    questions,
    index: 0,
    phase: "ready",
    selected: null,
    points: 0,
    score: 0,
    correctCount: 0,
    mediaFailed: false,
  };
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case "load":
      return state.phase === "ready"
        ? { ...state, phase: "loading", mediaFailed: false }
        : state;

    case "play":
      return state.phase === "loading" ? { ...state, phase: "playing" } : state;

    case "timeUp":
      return state.phase === "playing" ? { ...state, phase: "timeUp" } : state;

    case "mediaFailed":
      return state.phase === "loading" || state.phase === "playing"
        ? { ...state, phase: "ready", mediaFailed: true }
        : state;

    case "answer": {
      if (state.phase !== "playing" && state.phase !== "timeUp") {
        return state;
      }

      const question = state.questions[state.index];
      const isCorrect = action.answer === question.correctAnswer;
      const remaining = state.phase === "playing" ? action.remainingSeconds : 0;
      const points = isCorrect ? pointsFor(remaining, question.media.durationSeconds) : 0;

      return {
        ...state,
        phase: "answered",
        selected: action.answer,
        points,
        score: state.score + points,
        correctCount: state.correctCount + (isCorrect ? 1 : 0),
      };
    }

    case "next": {
      // Lässt sich ein Ausschnitt nicht laden, darf die Frage übersprungen werden.
      if (state.phase !== "answered" && !state.mediaFailed) {
        return state;
      }

      const isLast = state.index === state.questions.length - 1;

      return {
        ...state,
        index: isLast ? state.index : state.index + 1,
        phase: isLast ? "finished" : "ready",
        selected: null,
        points: 0,
        mediaFailed: false,
      };
    }

    case "restart":
      return createGame(action.questions);
  }
}
