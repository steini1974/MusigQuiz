import type { Metadata } from "next";
import Link from "next/link";
import GenrePicker from "@/components/home/GenrePicker";
import { songs } from "@/data";
import { ALL_GENRES } from "@/lib/config";
import { sortGenres, t } from "@/lib/i18n";
import { listGenres } from "@/lib/round";

export const metadata: Metadata = { title: "Melodien · BeatRush" };

export default function MelodiesPage() {
  return (
    <main className="screen gap-4 tablet:gap-6">
      <Link href="/" className="flex min-h-11 items-center self-start font-bold">
        {t.music.back}
      </Link>

      <h1 className="font-display text-4xl leading-tight font-extrabold [font-stretch:75%] tablet:text-6xl">
        {t.home.melodies}
      </h1>

      <GenrePicker genres={[ALL_GENRES, ...sortGenres(listGenres(songs))]} />
    </main>
  );
}
