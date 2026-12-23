import type { Media } from "./Media.ts";

export interface Question {
  id: string;

  media: Media;

  answers: string[];

  correctAnswer: string;

  /** Komponist oder Jahr, wird erst nach der Antwort gezeigt. */
  detail: string;
}
