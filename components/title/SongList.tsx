import YouTubeLink from "@/components/youtube/YouTubeLink";
import { t } from "@/lib/i18n";
import type { TitleGameState } from "@/lib/titleGame";

/** Löst nach der Runde alle Songs auf. */
export default function SongList({
  questions,
  results,
}: Pick<TitleGameState, "questions" | "results">) {
  return (
    <section>
      <h2 className="font-display text-2xl font-extrabold [font-stretch:75%] tablet:text-3xl">
        {t.title.songs}
      </h2>
      <ol className="mt-1">
        {questions.map(({ video, correctAnswer }, position) => (
          <li
            key={video.videoId}
            className="flex min-h-11 items-center justify-between gap-3 leading-tight tablet:text-xl"
          >
            <YouTubeLink
              song={video}
              videoId={video.videoId}
              className="min-w-0 font-bold underline underline-offset-4"
            >
              {correctAnswer}
            </YouTubeLink>
            <span className="shrink-0 text-sm font-semibold tablet:text-lg">
              {results[position] === null
                ? t.title.skipped
                : results[position] === correctAnswer
                  ? t.game.markCorrect
                  : ""}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
