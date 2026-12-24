"use client";

import { useState } from "react";
import { secondaryActionClass } from "@/components/game/styles";
import { knownHits } from "@/data/knownHits";
import { t } from "@/lib/i18n";
import { searchSongs } from "@/lib/radio/search";
import type { Hit } from "@/types";

/** Sucht den erkannten Song in unseren Listen. */
export default function SongSearch({
  onChoose,
}: {
  onChoose: (song: Hit | null) => void;
}) {
  const [query, setQuery] = useState("");
  const results = searchSongs(query, knownHits);

  return (
    <>
      <div>
        <label htmlFor="song" className="font-bold tablet:text-xl">
          {t.radio.searchLabel}
        </label>
        <input
          id="song"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          className="min-h-14 w-full bg-paper px-4 text-lg font-bold tablet:min-h-18 tablet:text-2xl"
        />
      </div>
      <ul className="flex flex-col gap-1.5">
        {results.map((song) => (
          <li key={`${song.title} ${song.artist}`}>
            <button
              type="button"
              onClick={() => onChoose(song)}
              className="min-h-12 w-full bg-paper px-4 py-1 text-left leading-tight tablet:min-h-16 tablet:text-2xl"
            >
              <span className="font-bold">{song.title}</span>, {song.artist}
            </button>
          </li>
        ))}
      </ul>
      <p role="status" className="font-bold empty:hidden">
        {query.trim() !== "" && results.length === 0 && t.radio.noMatch}
      </p>
      <button
        type="button"
        onClick={() => onChoose(null)}
        className={secondaryActionClass}
      >
        {t.radio.unknownSong}
      </button>
    </>
  );
}
