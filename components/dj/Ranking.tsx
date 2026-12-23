import Link from "next/link";
import { actionClass, secondaryActionClass } from "@/components/game/styles";
import { ranking, type DjGameState } from "@/lib/dj/game";
import { t } from "@/lib/i18n";

export default function Ranking({
  state,
  onRestart,
  onLeave,
}: {
  state: DjGameState;
  onRestart: () => void;
  onLeave: () => void;
}) {
  return (
    <div className="min-h-svh bg-ground">
      <main className="screen gap-4 tablet:gap-6 wide:grid wide:grid-cols-2">
        <section className="flex grow flex-col justify-center gap-4 bg-ink p-6 text-paper tablet:p-10 wide:short:p-4">
          <h1 className="font-display text-4xl font-extrabold tablet:text-6xl wide:short:text-2xl [font-stretch:75%]">
            {t.dj.result}
          </h1>
          <ol className="flex flex-col gap-2">
            {ranking(state).map(({ name, score, rank }) => (
              <li
                key={name}
                className={`flex items-baseline gap-3 text-xl font-bold tablet:text-3xl wide:short:text-lg ${
                  rank === 1 ? "text-lime" : ""
                }`}
              >
                <span className="font-display font-black">{rank}.</span>
                <span className="min-w-0 grow truncate">{name}</span>
                <span className="shrink-0">{t.dj.points(score)}</span>
              </li>
            ))}
          </ol>
        </section>

        <div className="flex flex-col justify-center gap-2">
          <button type="button" onClick={onRestart} className={actionClass}>
            {t.dj.again}
          </button>
          <button type="button" onClick={onLeave} className={secondaryActionClass}>
            {t.dj.changePlayers}
          </button>
          <Link href="/" onClick={onLeave} className={secondaryActionClass}>
            {t.result.home}
          </Link>
        </div>
      </main>
    </div>
  );
}
