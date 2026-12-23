"use client";

import { useState } from "react";
import { useSecondsLeft } from "@/lib/useSecondsLeft";

export default function CountdownNumber({ from }: { from: number }) {
  const [until] = useState(() => Date.now() + from * 1000);
  const remaining = useSecondsLeft(until, from);

  return (
    <p
      role="timer"
      className="shrink-0 font-display text-6xl leading-none font-black tabular-nums tablet:text-9xl wide:short:text-4xl"
    >
      {remaining}
    </p>
  );
}
