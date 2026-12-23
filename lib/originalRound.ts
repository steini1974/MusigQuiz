import type { Cover } from "../types/index.ts";
import { ANSWERS_PER_QUESTION, ORIGINAL_POINTS, QUESTIONS_PER_ROUND } from "./config.ts";
import { normalize } from "./collection/match.ts";
import { shuffle } from "./shuffle.ts";
import { parseRound, type UntimedRound } from "./untimed.ts";

export interface OriginalQuestion {
  cover: Cover;
  answers: string[];
}

export type OriginalRound = UntimedRound<OriginalQuestion, string>;

/** Auch «David Bowie» und «David Bowie & Mick Jagger» gelten als dieselben. */
function overlaps(a: string, b: string): boolean {
  const left = ` ${normalize(a)} `;
  const right = ` ${normalize(b)} `;

  return left.includes(right) || right.includes(left);
}

export function buildOriginalRound(
  covers: readonly Cover[],
  random = Math.random,
): OriginalQuestion[] {
  const originals = [...new Set(covers.map((cover) => cover.original))];

  return shuffle(covers, random)
    .slice(0, QUESTIONS_PER_ROUND)
    .map((cover) => {
      const excluded = [cover.original, cover.artist, ...(cover.avoid ?? [])];
      const wrongAnswers = shuffle(originals, random)
        .filter((name) => !excluded.some((other) => overlaps(name, other)))
        .slice(0, ANSWERS_PER_QUESTION - 1);

      return { cover, answers: shuffle([cover.original, ...wrongAnswers], random) };
    });
}

export function originalCorrectCount({ questions, guesses }: OriginalRound): number {
  return guesses.filter((guess, position) => guess === questions[position].cover.original)
    .length;
}

export function originalScore(round: OriginalRound): number {
  return originalCorrectCount(round) * ORIGINAL_POINTS;
}

function isQuestion(value: unknown): boolean {
  const question = value as OriginalQuestion | null;
  const cover = question?.cover;

  return (
    [cover?.title, cover?.artist, cover?.original, cover?.videoId].every(
      (text) => typeof text === "string",
    ) &&
    Array.isArray(question?.answers) &&
    question.answers.includes(cover!.original)
  );
}

export function parseOriginalRound(raw: string | null): OriginalRound | null {
  return parseRound(raw, isQuestion, (guess) => typeof guess === "string");
}
