"use client";

import { useEffect, useMemo, useState } from "react";
import type { Hit, SongVideo } from "@/types";
import { readYouTubeConsent } from "../useYouTubeConsent";
import { songLabel } from "../wrongAnswers";
import { readFiles } from "./database";
import { matchOwnSongs, mixSongs } from "./tracks";
import { loadCollection } from "./useCollection";

/** Länger wartet kein Spiel auf den Speicher, dann geht es ohne eigene Songs los. */
const OPEN_TIMEOUT_MS = 3000;

async function openTracks(list: readonly Hit[]): Promise<Map<string, string>> {
  const matches = matchOwnSongs(list, await loadCollection());
  const files = await readFiles([...matches.values()].map(({ id }) => id));
  const urls = new Map<string, string>();

  [...matches.keys()].forEach((label, position) => {
    const file = files[position];
    if (file) urls.set(label, URL.createObjectURL(file));
  });

  return urls;
}

function release(urls: ReadonlyMap<string, string>) {
  urls.forEach((url) => URL.revokeObjectURL(url));
}

export interface OwnTracks {
  /** Adresse der eigenen Datei zu diesem Song. Sie zeigt in den Speicher des Geräts. */
  urlOf: (song: Hit) => string | undefined;
  /** Die Datei lässt sich nicht abspielen. Danach gilt wieder das Video. */
  drop: (song: Hit) => void;
}

/**
 * Eigene Dateien zu den Songs einer Liste, `null` solange sie noch nicht gelesen
 * sind. Alle Adressen stehen bereit, bevor das Spiel beginnt: Nach einem Tipp
 * darf der Ton nicht auf den Speicher warten, sonst sperrt ihn das iPhone.
 */
export function useOwnTracks(list: readonly Hit[]): OwnTracks | null {
  const [urls, setUrls] = useState<ReadonlyMap<string, string> | null>(null);

  useEffect(() => {
    let opened: ReadonlyMap<string, string> | null = null;

    function settle(found: ReadonlyMap<string, string>) {
      // Zu spät gelesen oder die Seite ist schon weg.
      if (opened) return release(found);

      opened = found;
      setUrls(found);
    }

    const timeout = window.setTimeout(() => settle(new Map()), OPEN_TIMEOUT_MS);
    openTracks(list)
      .catch(() => new Map<string, string>())
      .then(settle)
      .finally(() => window.clearTimeout(timeout));

    return () => {
      window.clearTimeout(timeout);
      if (opened) release(opened);
      opened ??= new Map();
    };
  }, [list]);

  return useMemo(
    () =>
      urls && {
        urlOf: (song) => urls.get(songLabel(song)),
        drop: (song) =>
          setUrls((current) => {
            const rest = new Map(current);
            rest.delete(songLabel(song));
            return rest;
          }),
      },
    [urls],
  );
}

/** Songs für ein neues Spiel. Nur wer den Player ablehnt, bekommt auch Songs ohne Video. */
export function pickGameSongs(
  list: readonly Hit[],
  tracks: OwnTracks,
  findVideo: (song: Hit) => SongVideo | undefined,
): Hit[] {
  const needsVideo = readYouTubeConsent() !== "declined";

  return mixSongs(
    list,
    (song) => tracks.urlOf(song) !== undefined,
    (song) => !needsVideo || findVideo(song) !== undefined,
  );
}
