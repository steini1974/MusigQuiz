"use client";

import Link from "next/link";
import { isPlayable } from "@/lib/collection/round";
import { useCollection } from "@/lib/collection/useCollection";
import { t } from "@/lib/i18n";

/** Alle Spielarten rund um echte 80er-Hits. */
export default function EightiesLinks() {
  const { songs } = useCollection();
  const ownCount = songs?.filter(isPlayable).length ?? 0;

  const games = [
    { href: "/jahr-raten", title: t.home.year, hint: t.home.yearHint },
    { href: "/emoji-80er", title: t.home.emoji, hint: t.home.emojiHint },
    { href: "/dj", title: t.home.dj, hint: t.home.djHint },
    {
      href: "/meine-80er",
      title: t.home.ownSongs,
      hint: ownCount > 0 ? t.home.ownSongsReady(ownCount) : t.home.ownSongsHint,
    },
  ];

  return (
    <nav aria-label={t.home.eighties} className="grid grid-cols-2 gap-2 tablet:gap-3">
      {games.map(({ href, title, hint }) => (
        <Link
          key={href}
          href={href}
          className="flex min-h-16 flex-col justify-center bg-blush px-3 py-2 short:min-h-12 short:py-1 tablet:min-h-22 tablet:px-5"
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
