"use client";

import { useMemo, useSyncExternalStore } from "react";
import type { HighscoreEntry } from "@/types";
import { addEntry, parseEntries } from "./highscore";

const ENTRIES_KEY = "beatrush.highscore";
const NAME_KEY = "beatrush.name";

const listeners = new Set<() => void>();

// Im privaten Modus kann der Speicher gesperrt sein. Dann läuft das Spiel ohne Highscore.
function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    return;
  }

  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

/** Bestenliste auf diesem Gerät. `null`, solange der Browser noch nicht gelesen hat. */
export function useHighscore(): HighscoreEntry[] | null {
  const raw = useSyncExternalStore(
    subscribe,
    () => read(ENTRIES_KEY) ?? "[]",
    () => null
  );

  return useMemo(() => (raw === null ? null : parseEntries(raw)), [raw]);
}

export function saveHighscore(entry: HighscoreEntry) {
  write(ENTRIES_KEY, JSON.stringify(addEntry(parseEntries(read(ENTRIES_KEY)), entry)));
  write(NAME_KEY, entry.name);
}

export function readLastName(): string {
  return read(NAME_KEY) ?? "";
}
