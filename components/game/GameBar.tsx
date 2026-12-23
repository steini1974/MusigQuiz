import Link from "next/link";
import { t } from "@/lib/i18n";

/** Kopfzeile während eines Spiels. */
export default function GameBar({
  progress,
  score,
}: {
  progress: string;
  score?: string;
}) {
  return (
    <div className="flex min-h-11 shrink-0 items-center justify-between font-bold tablet:text-xl wide:col-span-2">
      <Link href="/" className="flex min-h-11 items-center">
        {t.game.quit}
      </Link>
      <span>{progress}</span>
      {score && <span>{score}</span>}
    </div>
  );
}
