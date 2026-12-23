"use client";

import { useEffect, useReducer, type Dispatch } from "react";
import { readStorage, writeStorage } from "./storage";
import {
  createRound,
  untimedReducer,
  type UntimedAction,
  type UntimedRound,
} from "./untimed";

/**
 * Runde ohne Uhr, die jeden Schritt auf dem Gerät speichert. So übersteht sie
 * den Wechsel zu YouTube. Nur im Browser verwenden, siehe useHydrated.
 */
export function useSavedRound<Question, Guess>(
  key: string,
  parse: (raw: string | null) => UntimedRound<Question, Guess> | null,
  newQuestions: () => Question[],
): [UntimedRound<Question, Guess>, Dispatch<UntimedAction<Question, Guess>>] {
  const [round, dispatch] = useReducer(
    untimedReducer<Question, Guess>,
    null,
    () => parse(readStorage(key)) ?? createRound<Question, Guess>(newQuestions()),
  );

  useEffect(() => {
    writeStorage(key, JSON.stringify(round));
  }, [key, round]);

  return [round, dispatch];
}
