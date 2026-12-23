import type { Metadata } from "next";
import Link from "next/link";
import { songs } from "@/data";
import { genreLabel, rightsLabel, sortGenres, t } from "@/lib/i18n";
import { listGenres } from "@/lib/round";

export const metadata: Metadata = { title: "Musik & Rechte · BeatRush" };

const YEAR_SOURCE_URL =
  "https://en.wikipedia.org/wiki/List_of_number-one_singles_of_the_1980s_(Switzerland)";

export default function MusicPage() {
  return (
    <main className="screen gap-4">
      <Link href="/" className="flex min-h-11 items-center self-start font-bold">
        {t.music.back}
      </Link>

      <h1 className="font-display text-4xl leading-tight tablet:text-6xl font-extrabold [font-stretch:75%]">
        {t.music.title}
      </h1>

      <p>{t.music.intro}</p>
      <p>
        {t.music.privacy}{" "}
        <Link href="/datenschutz" className="font-bold underline underline-offset-4">
          {t.privacy.title}
        </Link>
      </p>
      <p>
        {t.music.yearSource}{" "}
        <a
          href={YEAR_SOURCE_URL}
          target="_blank"
          rel="noopener"
          className="font-bold underline underline-offset-4"
        >
          {t.music.yearSourceName}
        </a>
      </p>

      <div className="grid items-start gap-4 md:grid-cols-2">
        {sortGenres(listGenres(songs)).map((genre) => (
          <section key={genre} className="bg-paper p-5">
            <h2 className="font-display text-2xl font-extrabold [font-stretch:75%]">
              {genreLabel(genre)}
            </h2>

            <ul className="mt-3 flex flex-col gap-4">
              {songs
                .filter((song) => song.genre === genre)
                .map((song) => (
                  <li key={song.id}>
                    <p className="font-bold">{song.title}</p>
                    <p>{song.composer}</p>
                    <p className="text-sm text-ink-soft">{rightsLabel(song.rights)}</p>
                  </li>
                ))}
            </ul>
          </section>
        ))}
      </div>
    </main>
  );
}
