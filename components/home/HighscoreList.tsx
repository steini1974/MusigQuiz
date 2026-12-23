"use client";

import { genreLabel, t } from "@/lib/i18n";
import { useHighscore } from "@/lib/useHighscore";

export default function HighscoreList() {
  const entries = useHighscore();

  return (
    <section aria-labelledby="highscore">
      <h2
        id="highscore"
        className="mb-2 font-display text-[1.4rem] leading-tight font-extrabold tablet:text-3xl wide:short:mb-1 wide:short:text-xl [font-stretch:75%]"
      >
        {t.home.highscore}
      </h2>

      {entries?.length === 0 && <p>{t.home.noHighscore}</p>}

      <ol>
        {entries?.map((entry) => (
          <li
            key={entry.playedAt}
            className="flex items-baseline justify-between gap-3 py-0.5 text-lg font-semibold tablet:text-xl wide:short:py-0 wide:short:text-base"
          >
            <span className="min-w-0 truncate">
              {entry.name}
              <span className="ml-2 text-sm font-medium text-blush">
                {genreLabel(entry.genre)}
              </span>
            </span>
            <span className="font-display font-extrabold text-blush">{entry.score}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
