"use client";

import Link from "next/link";
import { useState, type ChangeEvent, type ReactNode } from "react";
import SongRow from "@/components/collection/SongRow";
import { isPlayable } from "@/lib/collection/round";
import {
  importFiles,
  includeSongs,
  removeAllSongs,
  useCollection,
  type ImportReport,
} from "@/lib/collection/useCollection";
import { t } from "@/lib/i18n";
import type { OwnSong } from "@/types";

const ACCEPT = "audio/*,.mp3,.m4a,.aac,.flac,.ogg,.wav";

function SongGroup({
  title,
  hint,
  songs,
  action,
}: {
  title: string;
  hint?: string;
  songs: OwnSong[];
  action?: ReactNode;
}) {
  if (songs.length === 0) return null;

  return (
    <section className="bg-paper p-5 tablet:p-8">
      <h2 className="font-display text-2xl font-extrabold [font-stretch:75%]">
        {title} ({songs.length})
      </h2>
      {hint && <p className="mt-1">{hint}</p>}
      {action}
      <ul className="mt-2 divide-y-2 divide-blush">
        {songs.map((song) => (
          <SongRow key={song.id} song={song} />
        ))}
      </ul>
    </section>
  );
}

export default function Collection() {
  const { songs, failed } = useCollection();
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [report, setReport] = useState<ImportReport | null>(null);
  const [confirming, setConfirming] = useState(false);

  async function addFiles(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const files = [...(input.files ?? [])];
    if (files.length === 0) return;

    setReport(null);
    setProgress({ done: 0, total: files.length });
    setReport(
      await importFiles(files, (done) => setProgress({ done, total: files.length })),
    );
    setProgress(null);
    // Dieselbe Auswahl soll nochmals möglich sein.
    input.value = "";
  }

  const all = [...(songs ?? [])].sort((a, b) => a.title.localeCompare(b.title, "de"));
  const playable = all.filter(isPlayable);
  const incomplete = all.filter((song) => song.included && !isPlayable(song));
  const others = all.filter((song) => !song.included);

  return (
    <main className="screen gap-4 tablet:gap-6">
      <Link href="/" className="flex min-h-11 items-center self-start font-bold">
        {t.music.back}
      </Link>

      <h1 className="font-display text-4xl leading-tight font-extrabold [font-stretch:75%] tablet:text-6xl">
        {t.own.title}
      </h1>

      {songs?.length === 0 && (
        <section className="flex flex-col gap-3 text-lg leading-snug tablet:text-2xl">
          <p>{t.own.empty}</p>
          <ol className="flex flex-col gap-3">
            {t.own.steps.map((step, index) => (
              <li key={step} className="flex gap-4 bg-paper p-4 tablet:p-6">
                <span className="font-display text-3xl leading-none font-black">
                  {index + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
          <p className="font-bold">{t.own.amount}</p>
        </section>
      )}

      {playable.length > 0 && (
        <Link
          href="/meine-80er/spielen"
          className="flex min-h-17 items-center justify-center bg-ink px-4 text-center font-display text-[1.6rem] font-black text-paper tablet:min-h-22 tablet:text-4xl"
        >
          {t.own.play(playable.length)}
        </Link>
      )}

      <label
        className={`relative flex min-h-14 items-center justify-center px-4 text-center text-lg font-bold focus-within:outline-3 focus-within:outline-offset-3 focus-within:outline-ink tablet:min-h-18 tablet:text-2xl ${
          playable.length > 0 ? "bg-paper" : "bg-ink text-paper"
        }`}
      >
        {progress ? t.own.importing(progress.done + 1, progress.total) : t.own.add}
        <input
          type="file"
          multiple
          accept={ACCEPT}
          onChange={addFiles}
          disabled={progress !== null || failed}
          className="absolute inset-0 cursor-pointer opacity-0"
        />
      </label>

      <div role="status" className="font-bold empty:hidden">
        {failed && <p>{t.own.storageBlocked}</p>}
        {report && (
          <>
            <p>{t.own.added(report.added)}</p>
            {report.duplicates > 0 && <p>{t.own.duplicates(report.duplicates)}</p>}
            {report.unreadable.length > 0 && (
              <p className="break-words">
                {t.own.unreadable(report.unreadable.join(", "))}
              </p>
            )}
            {report.storageFailed && <p>{t.own.storageFull}</p>}
          </>
        )}
      </div>

      <p>{t.own.hint}</p>
      <p>{t.own.keep}</p>

      <SongGroup
        title={t.own.incomplete}
        hint={t.own.incompleteHint}
        songs={incomplete}
      />
      <SongGroup
        title={t.own.others}
        hint={t.own.othersHint}
        songs={others}
        action={
          others.length > 1 && (
            <button
              type="button"
              onClick={() => includeSongs(others)}
              className="mt-3 min-h-12 bg-ink px-5 font-bold text-paper"
            >
              {t.own.includeAll}
            </button>
          )
        }
      />
      <SongGroup title={t.own.ready} songs={playable} />

      {all.length > 0 &&
        (confirming ? (
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <p className="font-bold">{t.own.confirmRemoveAll}</p>
            <button
              type="button"
              onClick={() => {
                removeAllSongs();
                setConfirming(false);
                setReport(null);
              }}
              className="min-h-12 bg-ink px-5 font-bold text-paper"
            >
              {t.own.removeAll}
            </button>
            <button
              type="button"
              onClick={() => setConfirming(false)}
              className="min-h-11 font-bold underline underline-offset-4"
            >
              {t.own.cancel}
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className="min-h-11 self-start font-bold underline underline-offset-4"
          >
            {t.own.removeAll}
          </button>
        ))}
    </main>
  );
}
