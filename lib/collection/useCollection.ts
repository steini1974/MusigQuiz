"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { knownHits } from "@/data/knownHits";
import type { OwnSong } from "@/types";
import * as database from "./database";
import { identify, sameSong, type SongInfo } from "./match";
import { isLongEnough } from "./round";
import { readAudio } from "./readAudio";

/** `null`, solange die Sammlung noch nicht gelesen ist. */
let songs: OwnSong[] | null = null;
const listeners = new Set<() => void>();

function publish(next: OwnSong[]) {
  songs = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

export async function loadCollection(): Promise<OwnSong[]> {
  if (songs === null) publish(await database.readSongs());

  return songs ?? [];
}

export function useCollection() {
  const current = useSyncExternalStore(
    subscribe,
    () => songs,
    () => null,
  );
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    loadCollection().catch(() => setFailed(true));
  }, []);

  return { songs: current, failed };
}

export interface ImportReport {
  added: number;
  duplicates: number;
  unreadable: string[];
  /** Der Browser liess das Speichern nicht zu, meist aus Platzmangel. */
  storageFailed: boolean;
}

export async function importFiles(
  files: readonly File[],
  onProgress: (done: number) => void,
): Promise<ImportReport> {
  const report: ImportReport = {
    added: 0,
    duplicates: 0,
    unreadable: [],
    storageFailed: false,
  };

  // Bittet den Browser, die Songs nicht von selbst zu löschen.
  await navigator.storage?.persist?.().catch(() => false);

  for (const [position, file] of files.entries()) {
    onProgress(position);

    const info = await readAudio(file, knownHits);
    if (!info) {
      report.unreadable.push(file.name);
      continue;
    }

    const { isEighties, ...identified } = identify(info, knownHits);
    if (songs?.some((song) => sameSong(song, identified))) {
      report.duplicates++;
      continue;
    }

    const song: OwnSong = {
      ...identified,
      id: crypto.randomUUID(),
      durationSeconds: info.durationSeconds,
      included: isEighties && isLongEnough(info.durationSeconds),
    };

    try {
      await database.insertSong(song, file);
    } catch {
      report.storageFailed = true;
      break;
    }

    publish([...(songs ?? []), song]);
    report.added++;
  }

  return report;
}

async function change(changed: readonly OwnSong[]) {
  await database.updateSongs(changed);
  const byId = new Map(changed.map((song) => [song.id, song]));
  publish((songs ?? []).map((song) => byId.get(song.id) ?? song));
}

export function includeSongs(selected: readonly OwnSong[]) {
  return change(selected.map((song) => ({ ...song, included: true })));
}

export function editSong(song: OwnSong, info: SongInfo) {
  const { isEighties, ...identified } = identify(info, knownHits);

  const included = song.included || (isEighties && isLongEnough(song.durationSeconds));

  return change([{ ...song, ...identified, included }]);
}

export async function removeSong(id: string) {
  await database.deleteSong(id);
  publish((songs ?? []).filter((song) => song.id !== id));
}

export async function removeAllSongs() {
  await database.deleteAllSongs();
  publish([]);
}
