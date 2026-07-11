import { GameState } from "@/types";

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