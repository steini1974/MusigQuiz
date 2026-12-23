import type { EmojiPuzzle, Hit, Question } from "../types/index.ts";
import { ANSWERS_PER_QUESTION, EMOJI_SECONDS, QUESTIONS_PER_ROUND } from "./config.ts";
import { shuffle } from "./shuffle.ts";
import { addWrongAnswers, songLabel, type SongName } from "./wrongAnswers.ts";

export function buildEmojiRound(
  puzzles: readonly EmojiPuzzle[],
  hits: readonly Hit[],
  random = Math.random,
): Question[] {
  return shuffle(puzzles, random)
    .slice(0, QUESTIONS_PER_ROUND)
    .map((puzzle) => {
      const answers: SongName[] = [puzzle];
      addWrongAnswers(answers, hits, ANSWERS_PER_QUESTION, random);

      return {
        id: songLabel(puzzle),
        media: {
          type: "emoji" as const,
          emoji: puzzle.emoji,
          durationSeconds: EMOJI_SECONDS,
        },
        answers: shuffle(answers.map(songLabel), random),
        correctAnswer: songLabel(puzzle),
        detail: String(puzzle.year),
      };
    });
}
