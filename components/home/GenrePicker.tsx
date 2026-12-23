"use client";

import Link from "next/link";
import { useState } from "react";
import { genreLabel, t } from "@/lib/i18n";

/** Auswahl des Genres für das Quiz mit den mitgelieferten Melodien. */
export default function GenrePicker({ genres }: { genres: string[] }) {
  const [genre, setGenre] = useState(genres[0]);

  return (
    <>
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
    </>
  );
}
