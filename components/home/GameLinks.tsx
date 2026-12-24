"use client";

import Link from "next/link";
import { isPlayable } from "@/lib/collection/round";
import { useCollection } from "@/lib/collection/useCollection";
import { t } from "@/lib/i18n";

/** Alle Spielarten auf der Startseite. */
export default function GameLinks() {
  const { songs } = useCollection();
  const ownCount = songs?.filter(isPlayable).length ?? 0;

  const games = [
    { href: "/jahr-raten", title: t.home.year, hint: t.home.yearHint },
    { href: "/titel-raten", title: t.home.title, hint: t.home.titleHint },
    { href: "/zeitstrahl", title: t.home.timeline, hint: t.home.timelineHint },
    { href: "/original", title: t.home.original, hint: t.home.originalHint },
    { href: "/emoji-80er", title: t.home.emoji, hint: t.home.emojiHint },
    { href: "/dj", title: t.home.dj, hint: t.home.djHint },
    {
      href: "/meine-80er",
      title: t.home.ownSongs,
      hint: ownCount > 0 ? t.home.ownSongsReady(ownCount) : t.home.ownSongsHint,
    },
    { href: "/radio-quiz", title: t.home.radio, hint: t.home.radioHint },
    { href: "/melodien", title: t.home.melodies, hint: t.home.melodiesHint },
  ];

  return (
    <nav aria-label={t.home.games} className="grid grid-cols-2 gap-2 tablet:gap-3">
      {games.map(({ href, title, hint }) => (
        <Link
          key={href}
          href={href}
          className="flex min-h-20 flex-col justify-center bg-blush px-3 py-2 last:odd:col-span-2 short:min-h-12 short:py-1 tablet:min-h-22 tablet:px-5"
        >
          <span className="font-display text-xl leading-tight font-black [font-stretch:75%] tablet:text-3xl wide:short:text-lg">
            {title}
          </span>
          <span className="text-sm leading-tight font-semibold tablet:text-lg short:text-xs">
            {hint}
          </span>
        </Link>
      ))}
    </nav>
  );
}
