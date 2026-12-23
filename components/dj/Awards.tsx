import type { DjAwards, DjCategory } from "@/lib/dj/game";
import { t } from "@/lib/i18n";

const categories: DjCategory[] = ["title", "artist", "year"];

/** Der DJ tippt an, wer was wusste. */
export default function Awards({
  players,
  dj,
  awards,
  onToggle,
}: {
  players: string[];
  dj: number;
  awards: DjAwards;
  onToggle: (category: DjCategory, player: number) => void;
}) {
  return (
    <>
      {categories.map((category) => (
        <div key={category} role="group" aria-labelledby={`award-${category}`}>
          <p className="mb-1 leading-tight tablet:text-xl">
            <span id={`award-${category}`} className="font-bold">
              {t.dj.categories[category]}
            </span>
            {category === "year" && ` (${t.dj.yearHint})`}
          </p>
          <div className="flex flex-wrap gap-2">
            {players.map((name, player) => {
              const isChosen = awards[category].includes(player);

              return player === dj ? null : (
                <button
                  key={name}
                  type="button"
                  aria-pressed={isChosen}
                  onClick={() => onToggle(category, player)}
                  className={`min-h-11 max-w-full truncate px-4 font-bold tablet:min-h-14 tablet:text-xl ${
                    isChosen ? "bg-ink text-lime" : "bg-paper text-ink"
                  }`}
                >
                  {name}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </>
  );
}
