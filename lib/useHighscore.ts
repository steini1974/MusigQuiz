"use client";

import { useMemo, useSyncExternalStore } from "react";
import type { HighscoreEntry } from "@/types";
import { addEntry, parseEntries } from "./highscore";
import { readStorage, writeStorage } from "./storage";

const ENTRIES_KEY = "beatrush.highscore";
const NAME_KEY = "beatrush.name";

const listeners = new Set<() => void>();

function write(key: string, value: string): boolean {
  const saved = writeStorage(key, value);
  if (saved) listeners.forEach((listener) => listener());

  return saved;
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
    () => readStorage(ENTRIES_KEY) ?? "[]",
    () => null
  );

  return useMemo(() => (raw === null ? null : parseEntries(raw)), [raw]);
}

/** Meldet, ob der Browser das Speichern zugelassen hat. */
export function saveHighscore(entry: HighscoreEntry): boolean {
  const entries = addEntry(parseEntries(readStorage(ENTRIES_KEY)), entry);
  const saved = write(ENTRIES_KEY, JSON.stringify(entries));
  write(NAME_KEY, entry.name);

  return saved;
}

export function readLastName(): string {
  return readStorage(NAME_KEY) ?? "";
}
