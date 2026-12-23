export type GameStatus = "idle" | "playing" | "answered" | "finished";

export interface GameState {
  score: number;

  round: number;

  currentQuestion: number;

  selectedAnswer: string | null;

  message: string;

  status: GameStatus;
}

export function createNewGameState(): GameState {
  return {
    score: 0,
    round: 1,
    currentQuestion: 0,
    selectedAnswer: null,
    message: "Starte den Ausschnitt und wähle die richtige Antwort.",
    status: "idle",
  };
}