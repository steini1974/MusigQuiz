import type { Media } from "./Media.ts";

export interface Question {
  id: string;

  media: Media;

  answers: string[];

  correctAnswer: string;

  /** Wird erst nach der Antwort gezeigt. */
  composer: string;
}
