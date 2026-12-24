"use client";

import { useState } from "react";
import { t } from "@/lib/i18n";
import YearGrid from "./YearGrid";

/** Wer nach dieser Person als Nächstes tippt, `null`, wenn alle getippt haben. */
function nextPlayer(guesses: (number | null)[], after: number): number | null {
  const order = guesses.map((_, step) => (after + 1 + step) % guesses.length);

  return order.find((player) => guesses[player] === null) ?? null;
}

/**
 * Alle tippen nacheinander ein Jahr. Bei mehreren Personen bleiben die Tipps
 * verborgen, ein Haken zeigt nur, wer schon getippt hat.
 */
export default function YearGuesses({
  players,
  guesses,
  onGuess,
}: {
  players: string[];
  guesses: (number | null)[];
  onGuess: (player: number, year: number) => void;
}) {
  const isAlone = players.length === 1;
  const [active, setActive] = useState(() => (isAlone ? 0 : nextPlayer(guesses, -1)));

  function choose(year: number) {
    if (active === null) return;

    onGuess(active, year);
    if (!isAlone)
      setActive(
        nextPlayer(
          guesses.map((guess, player) => (player === active ? year : guess)),
          active,
        ),
      );
  }

  return (
    <div className="flex flex-col gap-2 tablet:gap-3">
      {!isAlone && (
        <div className="grid grid-cols-2 gap-2">
          {players.map((name, player) => (
            <button
              key={name}
              type="button"
              aria-pressed={player === active}
              onClick={() => setActive(player)}
              className={`flex min-h-11 min-w-0 items-center justify-between gap-2 px-3 font-bold tablet:min-h-14 tablet:text-xl ${
                player === active ? "bg-ink text-lime" : "bg-paper"
              }`}
            >
              <span className="truncate">{name}</span>
              {guesses[player] !== null && (
                <span role="img" aria-label={t.radio.hasGuessed}>
                  ✓
                </span>
              )}
            </button>
          ))}
        </div>
      )}
      <p role="status" className="leading-tight font-bold tablet:text-xl">
        {active === null ? t.radio.allGuessed : t.radio.yearOf(players[active])}
      </p>
      <YearGrid
        chosen={isAlone ? guesses[0] : null}
        isDisabled={active === null}
        onChoose={choose}
      />
    </div>
  );
}
