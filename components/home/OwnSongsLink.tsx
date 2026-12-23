"use client";

import Link from "next/link";
import { isPlayable } from "@/lib/collection/round";
import { useCollection } from "@/lib/collection/useCollection";
import { t } from "@/lib/i18n";

export default function OwnSongsLink() {
  const { songs } = useCollection();
  const count = songs?.filter(isPlayable).length ?? 0;

  return (
    <Link
      href="/meine-80er"
      className="flex min-h-17 flex-col justify-center bg-blush px-5 py-2 tablet:min-h-22 wide:short:min-h-14 wide:short:py-1"
    >
      <span className="font-display text-2xl leading-tight font-black tablet:text-3xl wide:short:text-xl">
        {t.home.ownSongs}
      </span>
      <span className="leading-tight font-semibold tablet:text-xl">
        {count > 0 ? t.home.ownSongsReady(count) : t.home.ownSongsHint}
      </span>
    </Link>
  );
}
