"use client";

import Link from "next/link";
import { useState } from "react";
import StripeMark from "@/components/brand/StripeMark";
import Wordmark from "@/components/brand/Wordmark";
import HighscoreList from "@/components/home/HighscoreList";
import EightiesLinks from "@/components/home/EightiesLinks";
import { genreLabel, t } from "@/lib/i18n";

export default function StartScreen({ genres }: { genres: string[] }) {
  const [genre, setGenre] = useState(genres[0]);

  return (
    <main className="flex min-h-svh flex-col overflow-hidden wide:grid wide:grid-cols-2 wide:grid-rows-[1fr_auto]">
      <div className="relative h-[30svh] min-h-36 short:h-[15svh] short:min-h-20 shrink-0 overflow-hidden bg-blush text-ground wide:h-auto wide:min-h-24">
        <StripeMark
          rush
          className="absolute top-[12%] left-[30%] h-[80%] w-auto wide:left-[16%] wide:h-[70%]"
        />
      </div>

      <div className="mx-auto flex w-full max-w-[34rem] grow flex-col gap-5 px-5 pt-7 pb-6 short:gap-3 short:pt-5 short:pb-4 tablet:max-w-[44rem] tablet:justify-center tablet:gap-8 tablet:px-8 wide:col-start-2 wide:row-span-2 wide:row-start-1 wide:max-w-[40rem] wide:justify-center wide:short:gap-3 wide:short:py-3">
        <h1>
          <Wordmark className="text-[min(3.6rem,14.8vw)] tablet:text-[min(6.5rem,13.5vw)] wide:text-[min(5rem,6.8vw)] wide:short:text-[min(2.6rem,6.8vw)]" />
        </h1>

        <p className="text-lg font-medium tablet:text-2xl wide:short:hidden">
          {t.home.subtitle}
        </p>

        <EightiesLinks />

        <div
          role="group"
          aria-label={t.home.genre}
          className="grid grid-cols-2 gap-2 tablet:gap-3"
        >
          {genres.map((option, position) => (
            <button
              key={option}
              type="button"
              aria-pressed={option === genre}
              onClick={() => setGenre(option)}
              className={`min-h-12 px-2 short:min-h-11 text-base leading-tight font-bold tablet:min-h-18 tablet:text-xl wide:short:min-h-11 ${
                position === 0 && genres.length % 2 === 1 ? "col-span-2" : ""
              } ${option === genre ? "bg-ink text-paper" : "bg-paper text-ink"}`}
            >
              {genreLabel(option)}
            </button>
          ))}
        </div>

        <Link
          href={`/game?genre=${encodeURIComponent(genre)}`}
          className="flex h-17 shrink-0 short:h-14 items-center justify-center gap-3 bg-ink font-display text-[1.6rem] font-black text-paper tablet:h-22 tablet:text-4xl wide:short:h-14"
        >
          <svg aria-hidden="true" width="18" height="20" viewBox="0 0 18 20">
            <path d="M0 0 18 10 0 20Z" className="fill-ground" />
          </svg>
          {t.home.play}
        </Link>
      </div>

      <div className="on-ink bg-ink px-5 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-paper tablet:px-8 tablet:py-8 wide:col-start-1 wide:row-start-2 wide:short:py-3">
        <div className="mx-auto max-w-[31.5rem] tablet:max-w-[40rem]">
          <HighscoreList />

          <div className="mt-3 flex gap-6 text-base underline underline-offset-4">
            <Link href="/musik" className="flex min-h-11 items-center">
              {t.home.music}
            </Link>
            <Link href="/datenschutz" className="flex min-h-11 items-center">
              {t.privacy.title}
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
