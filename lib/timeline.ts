import type { Hit } from "../types/index.ts";
import { TIMELINE_MISTAKES } from "./config.ts";
import { isHit } from "./isHit.ts";

export interface TimelineState {
  /** Richtig eingeordnete Songs, nach Jahr sortiert. Der erste liegt von Anfang an. */
  placed: Hit[];
  /** Der erste Song ist an der Reihe. */
  queue: Hit[];
  mistakes: number;
  /** Ergebnis des aktuellen Songs, `null` solange er offen ist. */
  isCorrect: boolean | null;
}

export type TimelineAction =
  | { type: "place"; position: number }
  | { type: "next" }
  | { type: "restart"; songs: readonly Hit[] };

/**
 * Die Songs kommen in dieser Reihenfolge. Der letzte liegt von Anfang an, denn
 * er wird nie gespielt und vorne stehen die eigenen.
 */
export function createTimeline(songs: readonly Hit[]): TimelineState {
  return {
    placed: songs.slice(-1),
    queue: songs.slice(0, -1),
    mistakes: 0,
    isCorrect: null,
  };
}

/** Position 0 liegt vor dem ersten Song. Ein gleiches Jahr passt auf beide Seiten. */
export function fits(placed: readonly Hit[], song: Hit, position: number): boolean {
  const before = placed[position - 1];
  const after = placed[position];

  return (!before || before.year <= song.year) && (!after || song.year <= after.year);
}

export function isTimelineOver({ mistakes, queue }: TimelineState): boolean {
  return queue.length === 0 || mistakes >= TIMELINE_MISTAKES;
}

export function timelineScore({ placed }: TimelineState): number {
  return placed.length - 1;
}

export function timelineReducer(
  state: TimelineState,
  action: TimelineAction,
): TimelineState {
  const { placed, queue, mistakes, isCorrect } = state;

  switch (action.type) {
    case "place": {
      if (isCorrect !== null || queue.length === 0) return state;

      const song = queue[0];
      const { position } = action;
      if (!fits(placed, song, position)) {
        return { ...state, isCorrect: false, mistakes: mistakes + 1 };
      }

      return {
        ...state,
        isCorrect: true,
        placed: [...placed.slice(0, position), song, ...placed.slice(position)],
      };
    }

    case "next":
      return isCorrect === null
        ? state
        : { ...state, queue: queue.slice(1), isCorrect: null };

    case "restart":
      return createTimeline(action.songs);
  }
}

export function parseTimeline(raw: string | null): TimelineState | null {
  try {
    const { placed, queue, mistakes, isCorrect } = JSON.parse(
      raw ?? "null",
    ) as TimelineState;
    const isValid =
      placed.length > 0 &&
      placed.every(isHit) &&
      queue.every(isHit) &&
      Number.isInteger(mistakes) &&
      [true, false, null].includes(isCorrect);

    return isValid ? { placed, queue, mistakes, isCorrect } : null;
  } catch {
    return null;
  }
}
