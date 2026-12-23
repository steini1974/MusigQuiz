"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { MAX_NAME_LENGTH } from "@/lib/config";
import { cleanName, qualifies } from "@/lib/highscore";
import { genreLabel, t } from "@/lib/i18n";
import { readLastName, saveHighscore, useHighscore } from "@/lib/useHighscore";

type ResultProps = {
  genre: string;
  score: number;
  correctCount: number;
  total: number;
  onRestart: () => void;
};

export default function Result({
  genre,
  score,
  correctCount,
  total,
  onRestart,
}: ResultProps) {
  const entries = useHighscore();
  const [name, setName] = useState(readLastName);
  const [saved, setSaved] = useState<boolean | null>(null);

  function save(event: FormEvent) {
    event.preventDefault();

    const cleaned = cleanName(name);
    if (!cleaned) return;

    setSaved(
      saveHighscore({ name: cleaned, score, genre, playedAt: new Date().toISOString() })
    );
  }

  return (
    <main className="screen gap-5">
      <section className="flex grow flex-col justify-center gap-4 bg-ink p-6 text-paper">
        <h1 className="font-display text-4xl font-extrabold [font-stretch:75%]">
          {t.result.title}
        </h1>
        <p className="font-semibold text-blush">{genreLabel(genre)}</p>
        <p className="font-display text-[min(6.5rem,26vw)] leading-none font-black text-lime">
          {score}
        </p>
        <p className="text-lg font-semibold">
          {t.result.points}, {t.result.correct(correctCount, total)}
        </p>
      </section>

      {saved !== null ? (
        <p role="status" className="text-lg font-bold">
          {saved ? t.result.saved : t.result.notSaved}
        </p>
      ) : (
        entries !== null &&
        qualifies(entries, score) && (
          <form onSubmit={save} className="flex flex-col gap-2">
            <p className="text-lg font-bold">{t.result.newHighscore}</p>
            <label htmlFor="name">{t.result.name}</label>
            <div className="flex gap-2">
              <input
                id="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                maxLength={MAX_NAME_LENGTH}
                autoComplete="nickname"
                required
                className="min-h-14 w-full min-w-0 bg-paper px-4 text-lg font-bold"
              />
              <button type="submit" className="min-h-14 shrink-0 bg-lime px-5 text-lg font-bold">
                {t.result.save}
              </button>
            </div>
          </form>
        )
      )}

      <div className="flex flex-col gap-2">
        <button
          type="button"
          onClick={onRestart}
          className="min-h-16 bg-ink font-display text-[1.35rem] font-black text-paper"
        >
          {t.result.again}
        </button>
        <Link
          href="/"
          className="flex min-h-14 items-center justify-center bg-paper text-lg font-bold"
        >
          {t.result.home}
        </Link>
      </div>
    </main>
  );
}
