import type { GamePhase } from "@/lib/game";
import { t } from "@/lib/i18n";
import { panelClass, panelHeadingClass } from "./styles";

type CountdownProps = {
  phase: GamePhase;
  remaining: number;
  duration: number;
  isCorrect: boolean;
  points: number;
  correctAnswer: string;
  detail: string;
  mediaFailed: boolean;
  /** Rätsel ohne Ton. Es erscheint erst mit dem Start der Zeit. */
  emoji: string | null;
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
  emoji,
}: CountdownProps) {
  const answered = phase === "answered";
  const share = remaining / duration;

  const showsEmoji = emoji !== null && (phase === "playing" || phase === "timeUp");

  let label = emoji === null ? t.game.prompt : t.game.promptSilent;
  if (mediaFailed) label = t.game.failed;
  else if (answered) label = isCorrect ? t.game.correct : t.game.wrong;
  else if (phase === "timeUp") label = t.game.timeUp;

  function stripColor(position: number) {
    if (answered) return isCorrect ? "bg-lime" : "bg-blush";
    return position < Math.ceil(share * strips.length) ? "bg-ground" : "bg-ink-soft";
  }

  return (
    <section className={panelClass}>
      <div role="status">
        <h1 className={panelHeadingClass}>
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
      ) : showsEmoji ? (
        <p className="text-center text-[min(5rem,20vw)] leading-tight whitespace-nowrap short:text-[min(4rem,17vw)] tablet:text-[8rem] wide:text-[min(8vw,28svh,8rem)]">
          {emoji}
        </p>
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
