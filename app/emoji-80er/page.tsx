import type { Metadata } from "next";
import { connection } from "next/server";
import EmojiGame from "@/components/emoji/EmojiGame";
import { emojiPuzzles, hits } from "@/data";
import { buildEmojiRound } from "@/lib/emojiRound";

export const metadata: Metadata = { title: "Emoji-80er · BeatRush" };

export default async function EmojiPage() {
  // Jeder Aufruf bekommt eine neue Runde, nicht die vom Build.
  await connection();

  return <EmojiGame firstRound={buildEmojiRound(emojiPuzzles, hits)} />;
}
