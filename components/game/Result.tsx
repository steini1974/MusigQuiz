"use client";

import Link from "next/link";
import { useState, type FormEvent, type ReactNode } from "react";
import { MAX_NAME_LENGTH } from "@/lib/config";
import { cleanName, qualifies } from "@/lib/highscore";
import { genreLabel, t } from "@/lib/i18n";
import { readLastName, saveHighscore, useHighscore } from "@/lib/useHighscore";
import TapGuard from "./TapGuard";

type ResultProps = {
  genre: string;
  score: number;
  correctCount: number;
  total: number;
  onRestart: () => void;
  /** Das Ergebnis ist gespeichert oder verlassen und wird nicht mehr gebraucht. */
  onDone?: () => void;
  /** Weitere Angaben unter den Knöpfen. */
  children?: ReactNode;
};

export default function Result({
  genre,
  score,
  correctCount,
  total,
  onRestart,
  onDone,
  children,
}: ResultProps) {
  const entries = useHighscore();
  const [name, setName] = useState(readLastName);
  const [saved, setSaved] = useState<boolean | null>(null);

  function save(event: FormEvent) {
    event.preventDefault();

    const cleaned = cleanName(name);
    if (!cleaned) return;

    setSaved(
      saveHighscore({ name: cleaned, score, genre, playedAt: new Date().toISOString() }),
    );
    onDone?.();
  }

  return (
    <TapGuard screen="result">
      <main className="screen gap-5 tablet:gap-8 wide:grid wide:grid-cols-2">
        <section className="flex grow flex-col justify-center gap-4 bg-ink p-6 text-paper tablet:p-10 wide:short:gap-2 wide:short:p-4">
          <h1 className="font-display text-4xl font-extrabold tablet:text-6xl wide:short:text-2xl [font-stretch:75%]">
            {t.result.title}
          </h1>
          <p className="font-semibold text-blush tablet:text-2xl">{genreLabel(genre)}</p>
          <p className="font-display text-[min(6.5rem,26vw)] tablet:text-[11rem] wide:text-[min(13vw,28svh,11rem)] leading-none font-black text-lime">
            {score}
          </p>
          <p className="text-lg font-semibold tablet:text-2xl">
            {t.result.points}, {t.result.correct(correctCount, total)}
          </p>
        </section>

        <div className="flex flex-col justify-center gap-5 wide:short:gap-3">
          {saved !== null ? (
            <p role="status" className="text-lg font-bold tablet:text-2xl">
              {saved ? t.result.saved : t.result.notSaved}
            </p>
          ) : (
            entries !== null &&
            qualifies(entries, score) && (
              <form onSubmit={save} className="flex flex-col gap-2">
                <p className="text-lg font-bold tablet:text-2xl">
                  {t.result.newHighscore}
                </p>
                <label htmlFor="name" className="tablet:text-xl">
                  {t.result.name}
                </label>
                <div className="flex gap-2">
                  <input
                    id="name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    maxLength={MAX_NAME_LENGTH}
                    autoComplete="nickname"
                    required
                    className="min-h-14 w-full min-w-0 bg-paper px-4 text-lg font-bold tablet:min-h-18 tablet:text-2xl"
                  />
                  <button
                    type="submit"
                    className="min-h-14 shrink-0 bg-lime px-5 text-lg font-bold tablet:text-2xl"
                  >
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
              className="min-h-16 bg-ink font-display tablet:min-h-22 tablet:text-3xl wide:short:min-h-12 text-[1.35rem] font-black text-paper"
            >
              {t.result.again}
            </button>
            <Link
              href="/"
              onClick={onDone}
              className="flex min-h-14 items-center justify-center bg-paper text-lg font-bold tablet:min-h-18 tablet:text-2xl wide:short:min-h-11"
            >
              {t.result.home}
            </Link>
          </div>
          {children}
        </div>
      </main>
    </TapGuard>
  );
}
