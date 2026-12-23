import { SNIPPET_SECONDS } from "@/lib/config";
import type { GamePhase } from "@/lib/game";
import { t } from "@/lib/i18n";

type CountdownProps = {
  phase: GamePhase;
  remaining: number;
  isCorrect: boolean;
  points: number;
  correctAnswer: string;
  composer: string;
  mediaFailed: boolean;
};

/** Breite und Einzug der fünf Tonspuren in Prozent. */
const strips = [
  [8, 74],
  [0, 92],
  [14, 62],
  [4, 88],
  [18, 70],
] as const;

export default function Countdown({
  phase,
  remaining,
  isCorrect,
  points,
  correctAnswer,
  composer,
  mediaFailed,
}: CountdownProps) {
  const answered = phase === "answered";
  const share = remaining / SNIPPET_SECONDS;

  let label = t.game.prompt;
  if (mediaFailed) label = t.game.failed;
  else if (answered) label = isCorrect ? t.game.correct : t.game.wrong;
  else if (phase === "timeUp") label = t.game.timeUp;

  function stripColor(position: number) {
    if (answered) return isCorrect ? "bg-lime" : "bg-blush";
    return position < Math.ceil(share * strips.length) ? "bg-ground" : "bg-ink-soft";
  }

  return (
    <section className="flex min-h-48 grow flex-col justify-between gap-3 overflow-hidden bg-ink p-5 short:min-h-40 short:gap-1.5 short:p-3 text-paper">
      <div role="status">
        <h1 className="font-display text-2xl short:text-xl leading-tight font-extrabold text-blush [font-stretch:75%]">
          {label}
        </h1>
      </div>

      {answered ? (
        <div role="status">
          <p
            className={`font-display leading-none font-black ${
              isCorrect ? "text-6xl text-lime" : "text-3xl [font-stretch:62%] hyphens-auto"
            }`}
          >
            {isCorrect ? `+${points}` : correctAnswer}
          </p>
          <p className="mt-2 font-semibold">
            {isCorrect ? `${correctAnswer}, ${composer}` : composer}
          </p>
        </div>
      ) : (
        <p
          role="timer"
          className="font-display text-[min(5.75rem,22vw)] short:text-[min(5rem,19vw)] leading-[0.95] font-black whitespace-nowrap tabular-nums"
          style={{ fontStretch: `${50 + share * 80}%` }}
        >
          {remaining.toFixed(1).replace(".", ",")}
        </p>
      )}

      <div aria-hidden="true" className="flex flex-col gap-1">
        {strips.map(([left, width], position) => (
          <div
            key={left}
            className={`h-2 short:h-1 ${stripColor(position)}`}
            style={{ marginLeft: `${left}%`, width: `${width}%` }}
          />
        ))}
      </div>
    </section>
  );
}
