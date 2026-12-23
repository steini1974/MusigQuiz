"use client";

import Game from "@/components/game/Game";
import { emojiPuzzles, hits } from "@/data";
import { EMOJI_GENRE } from "@/lib/config";
import { buildEmojiRound } from "@/lib/emojiRound";
import type { Question } from "@/types";

export default function EmojiGame({ firstRound }: { firstRound: Question[] }) {
  return (
    <Game
      genre={EMOJI_GENRE}
      firstRound={firstRound}
      newRound={() => buildEmojiRound(emojiPuzzles, hits)}
    />
  );
}
