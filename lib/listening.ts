import {
  TITLE_LISTEN_SECONDS,
  TITLE_NO_START_MS,
  TITLE_STALL_MS,
  TITLE_START_SECONDS,
} from "./config.ts";

/** Verfolgt, wie weit ein Song seit dem Laden gelaufen ist. */
export interface Listening {
  /**
   * Der Player hat eine Zeit vor dem Ende gemeldet. Direkt nach dem Laden kann er
   * noch die Zeit des vorigen Videos liefern, die zählt nicht.
   */
  isFresh: boolean;
  time: number;
  movedAt: number;
}

export type ListeningResult = "running" | "heard" | "stalled" | "neverStarted";

const END_SECONDS = TITLE_START_SECONDS + TITLE_LISTEN_SECONDS;

export function startListening(now: number): Listening {
  return { isFresh: false, time: -1, movedAt: now };
}

export function trackListening(
  previous: Listening,
  time: number,
  hasStarted: boolean,
  now: number,
): { listening: Listening; result: ListeningResult } {
  const listening = {
    isFresh: previous.isFresh || time < END_SECONDS,
    time,
    movedAt: time === previous.time ? previous.movedAt : now,
  };
  const still = now - listening.movedAt;
  let result: ListeningResult = "running";

  if (listening.isFresh && time >= END_SECONDS) result = "heard";
  else if (!hasStarted && still > TITLE_NO_START_MS) result = "neverStarted";
  else if (still > TITLE_STALL_MS) result = "stalled";

  return { listening, result };
}
