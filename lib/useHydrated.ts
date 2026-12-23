"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** Erst im Browser wahr. Vorher ist der Speicher des Geräts nicht lesbar. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
