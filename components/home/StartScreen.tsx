"use client";

import Link from "next/link";
import { useState } from "react";
import StripeMark from "@/components/brand/StripeMark";
import Wordmark from "@/components/brand/Wordmark";
import HighscoreList from "@/components/home/HighscoreList";
import { genreLabel, t } from "@/lib/i18n";

export default function StartScreen({ genres }: { genres: string[] }) {
  const [genre, setGenre] = useState(genres[0]);

  return (
    <main className="mx-auto flex min-h-svh w-full max-w-[30rem] flex-col overflow-hidden">
      <div className="relative h-[30svh] min-h-36 shrink-0 overflow-hidden bg-blush text-ground">
        <StripeMark rush className="absolute top-[12%] left-[30%] h-[80%] w-auto" />
      </div>

      <div className="flex grow flex-col gap-5 px-5 pt-7 pb-6">
        <h1>
          <Wordmark className="text-[min(3.6rem,14.8vw)]" />
        </h1>

        <p className="text-lg font-medium">{t.home.subtitle}</p>

        <div role="group" aria-label={t.home.genre} className="grid grid-cols-2 gap-2">
          {genres.map((option, position) => (
            <button
              key={option}
              type="button"
              aria-pressed={option === genre}
              onClick={() => setGenre(option)}
              className={`min-h-12 px-2 text-base leading-tight font-bold ${
                position === 0 && genres.length % 2 === 1 ? "col-span-2" : ""
              } ${option === genre ? "bg-ink text-paper" : "bg-paper text-ink"}`}
            >
              {genreLabel(option)}
            </button>
          ))}
        </div>

        <Link
          href={`/game?genre=${encodeURIComponent(genre)}`}
          className="flex h-17 items-center justify-center gap-3 bg-ink font-display text-[1.6rem] font-black text-paper"
        >
          <svg aria-hidden="true" width="18" height="20" viewBox="0 0 18 20">
            <path d="M0 0 18 10 0 20Z" className="fill-ground" />
          </svg>
          {t.home.play}
        </Link>
      </div>

      <div className="on-ink bg-ink px-5 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-paper">
        <HighscoreList />

        <Link
          href="/musik"
          className="mt-3 inline-flex min-h-11 items-center text-base underline underline-offset-4"
        >
          {t.home.music}
        </Link>
      </div>
    </main>
  );
}
