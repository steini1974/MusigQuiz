"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import Game from "@/components/game/Game";
import hits from "@/data/hits-80er.json";
import { readFile } from "@/lib/collection/database";
import { buildOwnRound, pickSongs } from "@/lib/collection/round";
import { loadCollection } from "@/lib/collection/useCollection";
import { OWN_SONGS_GENRE } from "@/lib/config";
import { t } from "@/lib/i18n";
import type { Question } from "@/types";

/** Spiel mit eigenen Songs. Die Dateien kommen direkt aus dem Speicher des Geräts. */
export default function OwnGame() {
  const urlsRef = useRef<Map<string, string>>(new Map());
  const [firstRound, setFirstRound] = useState<Question[] | null>(null);

  const releaseUrls = useCallback(() => {
    urlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    urlsRef.current = new Map();
  }, []);

  const newRound = useCallback(async () => {
    const songs = await loadCollection();
    const urls = new Map<string, string>();

    for (const song of pickSongs(songs)) {
      const file = await readFile(song.id);
      if (file) urls.set(song.id, URL.createObjectURL(file));
    }

    releaseUrls();
    urlsRef.current = urls;

    const picked = [...urls.keys()].map((id) => songs.find((song) => song.id === id)!);
    return buildOwnRound(picked, urls, songs, hits);
  }, [releaseUrls]);

  useEffect(() => {
    let cancelled = false;

    newRound()
      .catch(() => [])
      .then((round) => {
        if (!cancelled) setFirstRound(round);
      });

    return () => {
      cancelled = true;
      releaseUrls();
    };
  }, [newRound, releaseUrls]);

  /** Sind keine Songs mehr da, etwa in einem anderen Tab gelöscht, endet das Spiel. */
  async function nextRound() {
    const round = await newRound().catch(() => []);
    if (round.length === 0) setFirstRound([]);

    return round;
  }

  if (firstRound?.length) {
    return <Game genre={OWN_SONGS_GENRE} firstRound={firstRound} newRound={nextRound} />;
  }

  return (
    <main className="screen justify-center gap-5 text-xl font-bold">
      <p role="status">{firstRound ? t.own.nothingToPlay : t.game.loading}</p>
      <Link href="/meine-80er" className="flex min-h-11 items-center underline">
        {t.own.toCollection}
      </Link>
    </main>
  );
}
