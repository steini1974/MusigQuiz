"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { actionClass } from "@/components/game/styles";
import { DJ_MAX_PLAYERS, DJ_MIN_PLAYERS, MAX_NAME_LENGTH } from "@/lib/config";
import { isNameTaken, totalTurns, turnsPerPlayer } from "@/lib/dj/game";
import { cleanName } from "@/lib/highscore";
import { t } from "@/lib/i18n";

export default function DjSetup({
  initialNames,
  onStart,
}: {
  initialNames: string[];
  onStart: (names: string[]) => void;
}) {
  const [names, setNames] = useState(initialNames);
  const [draft, setDraft] = useState("");

  const name = cleanName(draft);
  const isTaken = isNameTaken(names, name);
  const isFull = names.length >= DJ_MAX_PLAYERS;
  // Ein getippter Name spielt mit, auch wenn «Hinzufügen» vergessen ging.
  const players = name && !isTaken && !isFull ? [...names, name] : names;
  const canStart = players.length >= DJ_MIN_PLAYERS && !isTaken;

  function add(event: FormEvent) {
    event.preventDefault();
    if (isTaken) return;

    setNames(players);
    setDraft("");
  }

  return (
    <main className="screen gap-4 tablet:gap-6">
      <Link href="/" className="flex min-h-11 items-center self-start font-bold">
        {t.music.back}
      </Link>

      <h1 className="font-display text-4xl leading-tight font-extrabold [font-stretch:75%] tablet:text-6xl">
        {t.dj.title}
      </h1>
      <p className="text-lg tablet:text-2xl">
        {t.dj.intro} {t.dj.private}
      </p>

      {names.length > 0 && (
        <ul className="grid grid-cols-1 gap-2 wide:grid-cols-2">
          {names.map((player) => (
            <li
              key={player}
              className="flex min-h-12 items-center justify-between gap-3 bg-paper pl-4 text-lg font-bold tablet:min-h-16 tablet:text-2xl"
            >
              <span className="min-w-0 truncate">{player}</span>
              <button
                type="button"
                aria-label={t.dj.remove(player)}
                onClick={() => setNames(names.filter((other) => other !== player))}
                className="flex size-12 shrink-0 items-center justify-center"
              >
                <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16">
                  <path d="M2 2 14 14M14 2 2 14" stroke="currentColor" strokeWidth="3" />
                </svg>
              </button>
            </li>
          ))}
        </ul>
      )}

      {!isFull && (
        <form onSubmit={add} className="flex flex-col gap-1">
          <label htmlFor="player" className="font-bold tablet:text-xl">
            {t.dj.name}
          </label>
          <div className="flex gap-2">
            <input
              id="player"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              maxLength={MAX_NAME_LENGTH}
              autoComplete="off"
              className="min-h-14 w-full min-w-0 bg-paper px-4 text-lg font-bold tablet:min-h-18 tablet:text-2xl"
            />
            <button
              type="submit"
              className="min-h-14 shrink-0 bg-lime px-4 text-lg font-bold tablet:px-6 tablet:text-2xl"
            >
              {t.dj.add}
            </button>
          </div>
        </form>
      )}

      <p role="status" className="font-bold tablet:text-xl">
        {isTaken
          ? t.dj.nameTaken
          : canStart
            ? t.dj.plan(totalTurns(players.length), turnsPerPlayer(players.length))
            : t.dj.needPlayers}
      </p>

      <button
        type="button"
        disabled={!canStart}
        onClick={() => onStart(players)}
        className={actionClass}
      >
        {t.dj.start}
      </button>
    </main>
  );
}
