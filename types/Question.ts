import { Media } from "./Media";

export interface Question {
  id: number;

  category: string;

  question: string;

  media: Media;

  answers: string[];

  correctAnswer: string;

  difficulty: "easy" | "medium" | "hard";

  points: number;
}