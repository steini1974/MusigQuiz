import { RADIO_POINTS } from "@/lib/config";
import { t } from "@/lib/i18n";
import type { RadioCategory, RadioState } from "@/lib/radio/game";

/** Wer hat Titel und Interpret gewusst? Mehrere Personen sind möglich. */
export default function Knowers({
  players,
  knew,
  onToggle,
}: {
  players: string[];
  knew: RadioState["knew"];
  onToggle: (category: RadioCategory, player: number) => void;
}) {
  const categories: { category: RadioCategory; label: string }[] = [
    { category: "title", label: t.radio.knewTitle(RADIO_POINTS.title) },
    { category: "artist", label: t.radio.knewArtist(RADIO_POINTS.artist) },
  ];

  return categories.map(({ category, label }) => (
    <div key={category} role="group" aria-label={label}>
      <p className="mb-1 leading-tight font-bold tablet:text-xl">{label}</p>
      <div className="flex flex-wrap gap-2">
        {players.map((name, player) => {
          const isChosen = knew[category].includes(player);

          return (
            <button
              key={name}
              type="button"
              aria-pressed={isChosen}
              onClick={() => onToggle(category, player)}
              className={`min-h-11 max-w-full truncate px-4 font-bold tablet:min-h-14 tablet:text-xl ${
                isChosen ? "bg-ink text-lime" : "bg-paper"
              }`}
            >
              {name}
            </button>
          );
        })}
      </div>
    </div>
  ));
}
