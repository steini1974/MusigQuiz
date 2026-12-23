/** Runde ohne Uhr: Jede Frage bekommt genau eine Antwort. */
export interface UntimedRound<Question, Guess> {
  questions: Question[];
  /** Ist die aktuelle Frage schon dabei, wird sie aufgelöst. */
  guesses: Guess[];
  /** Aktuelle Frage. Nach der letzten zeigt das Spiel das Ergebnis. */
  index: number;
}

export type UntimedAction<Question, Guess> =
  | { type: "guess"; guess: Guess }
  | { type: "next" }
  | { type: "restart"; questions: Question[] };

export function createRound<Question, Guess>(
  questions: Question[],
): UntimedRound<Question, Guess> {
  return { questions, guesses: [], index: 0 };
}

export function isFinished(round: UntimedRound<unknown, unknown>): boolean {
  return round.index === round.questions.length;
}

export function untimedReducer<Question, Guess>(
  round: UntimedRound<Question, Guess>,
  action: UntimedAction<Question, Guess>,
): UntimedRound<Question, Guess> {
  const isOpen = round.guesses.length === round.index;

  switch (action.type) {
    case "guess":
      return isOpen && !isFinished(round)
        ? { ...round, guesses: [...round.guesses, action.guess] }
        : round;

    case "next":
      return isOpen ? round : { ...round, index: round.index + 1 };

    case "restart":
      return createRound(action.questions);
  }
}

/** Liest einen gespeicherten Stand. Passt etwas nicht, beginnt eine neue Runde. */
export function parseRound<Question, Guess>(
  raw: string | null,
  isQuestion: (value: unknown) => boolean,
  isGuess: (value: unknown) => boolean,
): UntimedRound<Question, Guess> | null {
  try {
    const { questions, guesses, index } = JSON.parse(raw ?? "null");
    const isValid =
      questions.length > 0 &&
      questions.every(isQuestion) &&
      guesses.every(isGuess) &&
      Number.isInteger(index) &&
      index >= 0 &&
      index <= questions.length &&
      guesses.length <= questions.length &&
      (guesses.length === index || guesses.length === index + 1);

    return isValid ? { questions, guesses, index } : null;
  } catch {
    return null;
  }
}
