"use client";

import { songs } from "@/data";
import { buildRound } from "@/lib/round";
import type { Question } from "@/types";
import Game from "./Game";

/** Spiel mit den mitgelieferten Melodien. */
export default function CatalogGame({
  genre,
  firstRound,
}: {
  genre: string;
  firstRound: Question[];
}) {
  return (
    <Game
      genre={genre}
      firstRound={firstRound}
      newRound={() => buildRound(songs, genre)}
    />
  );
}
