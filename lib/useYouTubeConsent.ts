"use client";

import { useSyncExternalStore } from "react";
import { readStorage, writeStorage } from "./storage";

/** unknown: noch nicht gefragt. Der Player lädt nur bei granted. */
export type YouTubeConsent = "unknown" | "granted" | "declined";

const STORAGE_KEY = "beatrush.youtube";

const listeners = new Set<() => void>();

/** Gilt, wenn der Browser nichts speichern lässt. */
let unsaved: YouTubeConsent = "unknown";

export function readYouTubeConsent(): YouTubeConsent {
  const saved = readStorage(STORAGE_KEY);

  return saved === "granted" || saved === "declined" || saved === "unknown"
    ? saved
    : unsaved;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

export function setYouTubeConsent(consent: YouTubeConsent) {
  unsaved = consent;
  writeStorage(STORAGE_KEY, consent);
  listeners.forEach((listener) => listener());
}

export function useYouTubeConsent(): YouTubeConsent {
  return useSyncExternalStore(subscribe, readYouTubeConsent, () => "unknown");
}
