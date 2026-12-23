"use client";

import { useState, type FormEvent } from "react";
import { editSong, removeSong, setIncluded } from "@/lib/collection/useCollection";
import { t } from "@/lib/i18n";
import type { OwnSong } from "@/types";

const fieldClass = "min-h-12 w-full border-2 border-ink bg-paper px-3 text-lg";
const linkClass = "min-h-11 font-bold underline underline-offset-4";

export default function SongRow({ song }: { song: OwnSong }) {
  const [editing, setEditing] = useState(false);

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const year = Number(data.get("year"));

    editSong(song, {
      title: String(data.get("title")).trim(),
      artist: String(data.get("artist")).trim(),
      year: year > 0 ? year : null,
    });
    setEditing(false);
  }

  if (editing) {
    return (
      <li className="py-3">
        <form onSubmit={save} className="flex flex-col gap-2">
          <label>
            {t.own.songTitle}
            <input
              name="title"
              defaultValue={song.title}
              required
              className={fieldClass}
            />
          </label>
          <label>
            {t.own.artist}
            <input
              name="artist"
              defaultValue={song.artist}
              required
              className={fieldClass}
            />
          </label>
          <label>
            {t.own.year}
            <input
              name="year"
              type="number"
              inputMode="numeric"
              min={1900}
              max={2100}
              defaultValue={song.year ?? ""}
              className={fieldClass}
            />
          </label>
          <div className="flex gap-5">
            <button type="submit" className="min-h-12 bg-ink px-5 font-bold text-paper">
              {t.own.save}
            </button>
            <button type="button" onClick={() => setEditing(false)} className={linkClass}>
              {t.own.cancel}
            </button>
          </div>
        </form>
      </li>
    );
  }

  return (
    <li className="py-3">
      <p className="text-lg leading-tight font-bold break-words">{song.title}</p>
      <p className="break-words">
        {[song.artist || t.own.artistMissing, song.year].filter(Boolean).join(", ")}
      </p>
      <div className="flex flex-wrap gap-x-5">
        {!song.included && (
          <button
            type="button"
            onClick={() => setIncluded(song, true)}
            className={linkClass}
          >
            {t.own.include}
          </button>
        )}
        <button type="button" onClick={() => setEditing(true)} className={linkClass}>
          {t.own.edit}
        </button>
        <button type="button" onClick={() => removeSong(song.id)} className={linkClass}>
          {t.own.remove}
        </button>
      </div>
    </li>
  );
}
