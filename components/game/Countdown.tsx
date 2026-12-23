import type { GamePhase } from "@/lib/game";
import { t } from "@/lib/i18n";

type CountdownProps = {
  phase: GamePhase;
  remaining: number;
  duration: number;
  isCorrect: boolean;
  points: number;
  correctAnswer: string;
  detail: string;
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
  duration,
  isCorrect,
  points,
  correctAnswer,
  detail,
  mediaFailed,
}: CountdownProps) {
  const answered = phase === "answered";
  const share = remaining / duration;

  let label = t.game.prompt;
  if (mediaFailed) label = t.game.failed;
  else if (answered) label = isCorrect ? t.game.correct : t.game.wrong;
  else if (phase === "timeUp") label = t.game.timeUp;

  function stripColor(position: number) {
    if (answered) return isCorrect ? "bg-lime" : "bg-blush";
    return position < Math.ceil(share * strips.length) ? "bg-ground" : "bg-ink-soft";
  }

  return (
    <section className="flex min-h-48 grow flex-col justify-between gap-3 overflow-hidden bg-ink p-5 short:min-h-36 short:gap-1.5 short:p-3 tablet:min-h-72 tablet:p-8 wide:min-h-0 text-paper">
      <div role="status">
        <h1 className="font-display text-2xl short:text-xl tablet:text-4xl leading-tight font-extrabold text-blush [font-stretch:75%]">
          {label}
        </h1>
      </div>

      {answered ? (
        <div role="status">
          <p
            className={`font-display leading-none font-black ${
              isCorrect
                ? "text-6xl text-lime tablet:text-9xl"
                : "text-3xl [font-stretch:62%] hyphens-auto tablet:text-6xl"
            }`}
          >
            {isCorrect ? `+${points}` : correctAnswer}
          </p>
          <p className="mt-2 font-semibold tablet:text-2xl">
            {[isCorrect && correctAnswer, detail].filter(Boolean).join(", ")}
          </p>
        </div>
      ) : (
        <p
          role="timer"
          className="font-display text-[min(5.75rem,22vw)] short:text-[min(5rem,19vw)] tablet:text-[11rem] wide:text-[min(12vw,28svh,11rem)] leading-[0.95] font-black whitespace-nowrap tabular-nums"
          style={{ fontStretch: `${50 + share * 80}%` }}
        >
          {remaining.toFixed(1).replace(".", ",")}
        </p>
      )}

      <div aria-hidden="true" className="flex flex-col gap-1 tablet:gap-1.5">
        {strips.map(([left, width], position) => (
          <div
            key={left}
            className={`h-2 short:h-1 tablet:h-4 ${stripColor(position)}`}
            style={{ marginLeft: `${left}%`, width: `${width}%` }}
          />
        ))}
      </div>
    </section>
  );
}
