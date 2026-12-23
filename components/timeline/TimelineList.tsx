import { Fragment } from "react";
import { t } from "@/lib/i18n";
import type { Hit } from "@/types";

/** Songs nach Jahr, dazwischen die Stellen für den nächsten. */
export default function TimelineList({
  placed,
  newest,
  onPlace,
}: {
  placed: Hit[];
  /** Eben eingeordnet und darum hervorgehoben. */
  newest: Hit | null;
  /** `null`, wenn gerade nichts einzuordnen ist. */
  onPlace: ((position: number) => void) | null;
}) {
  function gap(position: number) {
    if (!onPlace) return null;

    return (
      <li>
        <button
          type="button"
          onClick={() => onPlace(position)}
          className="min-h-12 w-full border-2 border-dashed border-ink px-4 font-bold tablet:min-h-14 tablet:text-xl"
        >
          {t.timeline.here}
        </button>
      </li>
    );
  }

  return (
    <ol aria-label={t.timeline.title} className="flex flex-col gap-1.5">
      {gap(0)}
      {placed.map((song, index) => (
        <Fragment key={`${song.title} ${song.artist}`}>
          <li
            className={`flex min-h-12 items-center gap-4 px-4 py-1 leading-tight tablet:text-xl ${
              song === newest ? "bg-ink text-lime" : "bg-paper"
            }`}
          >
            <span className="font-display text-xl font-black tabular-nums tablet:text-3xl">
              {song.year}
            </span>
            <span className="min-w-0">
              <span className="font-bold">{song.title}</span>, {song.artist}
            </span>
          </li>
          {gap(index + 1)}
        </Fragment>
      ))}
    </ol>
  );
}
