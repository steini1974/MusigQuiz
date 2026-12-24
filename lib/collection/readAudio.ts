import type { Hit } from "@/types";
import { chooseInfo, type SongInfo } from "./match";

const PROBE_TIMEOUT_MS = 5000;

/**
 * Prüft, ob der Browser die Datei abspielen kann, und liefert ihre Länge.
 * Ohne Antwort nach kurzer Zeit gilt sie als abspielbar: iOS lädt sparsam.
 */
function probe(file: Blob): Promise<{ playable: boolean; durationSeconds: number }> {
  return new Promise((resolve) => {
    const audio = new Audio();
    const url = URL.createObjectURL(file);

    function finish(playable: boolean) {
      window.clearTimeout(timeout);
      const durationSeconds = Number.isFinite(audio.duration) ? audio.duration : 0;
      audio.onloadedmetadata = null;
      audio.onerror = null;
      audio.removeAttribute("src");
      audio.load();
      URL.revokeObjectURL(url);
      resolve({ playable, durationSeconds });
    }

    const timeout = window.setTimeout(() => finish(true), PROBE_TIMEOUT_MS);
    audio.onloadedmetadata = () => finish(true);
    audio.onerror = () => finish(false);
    audio.preload = "metadata";
    audio.src = url;
  });
}

/** Liest Angaben aus einer Datei. `null`, wenn sie sich nicht abspielen lässt. */
export async function readAudio(
  file: File,
  hits: readonly Hit[],
): Promise<(SongInfo & { durationSeconds: number }) | null> {
  if (file.size === 0) return null;

  const { playable, durationSeconds } = await probe(file);
  if (!playable) return null;

  const noTags: SongInfo = { title: "", artist: "", year: null };

  try {
    // Erst beim Import laden, damit das Spiel selbst klein bleibt.
    const { parseBlob } = await import("music-metadata");
    const { common, format } = await parseBlob(file, { skipCovers: true });
    const tags = {
      title: common.title?.trim() ?? "",
      artist: common.artist?.trim() ?? "",
      year: common.originalYear ?? common.year ?? null,
    };

    return {
      ...chooseInfo(tags, file.name, hits),
      durationSeconds: durationSeconds || format.duration || 0,
    };
  } catch {
    return { ...chooseInfo(noTags, file.name, hits), durationSeconds };
  }
}
