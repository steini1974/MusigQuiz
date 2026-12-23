"use client";

import { useSyncExternalStore } from "react";
import { readStorage, writeStorage } from "./storage";

/** unknown: noch nicht gefragt. Der Player lädt nur bei granted. */
export type YouTubeConsent = "unknown" | "granted" | "declined";

const STORAGE_KEY = "beatrush.youtube";
/**
 * Gehört zum heutigen Text der Zustimmung. Bei einer wesentlichen Änderung des
 * Texts erhöhen, dann fragt BeatRush alle nochmals, die zugestimmt haben.
 */
const GRANTED = "granted-2";

const listeners = new Set<() => void>();

/** Gilt, wenn der Browser nichts speichern lässt. */
let unsaved: YouTubeConsent = "unknown";

export function readYouTubeConsent(): YouTubeConsent {
  const saved = readStorage(STORAGE_KEY);

  if (saved === GRANTED) return "granted";
  if (saved === "declined" || saved === "unknown") return saved;
  // Eine Zustimmung zu einem älteren Text gilt nicht mehr.
  return saved === null ? unsaved : "unknown";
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
  writeStorage(STORAGE_KEY, consent === "granted" ? GRANTED : consent);
  listeners.forEach((listener) => listener());
}

export function useYouTubeConsent(): YouTubeConsent {
  return useSyncExternalStore(subscribe, readYouTubeConsent, () => "unknown");
}
