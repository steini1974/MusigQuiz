"use client";

import { useEffect, useRef, type MouseEvent, type ReactNode } from "react";
import { TAP_GUARD_MS } from "@/lib/config";

/**
 * Ignoriert Tipps kurz nach einem Wechsel des Bildschirms. Sonst trifft ein
 * Doppeltipp den Knopf, der neu an derselben Stelle steht.
 */
export default function TapGuard({
  screen,
  children,
}: {
  /** Ändert sich mit jedem neuen Bildschirm. */
  screen: string;
  children: ReactNode;
}) {
  const shownAtRef = useRef(0);

  useEffect(() => {
    shownAtRef.current = performance.now();
  }, [screen]);

  function guard(event: MouseEvent) {
    if (performance.now() - shownAtRef.current >= TAP_GUARD_MS) return;

    event.preventDefault();
    event.stopPropagation();
  }

  return (
    <div className="contents" onClickCapture={guard}>
      {children}
    </div>
  );
}
