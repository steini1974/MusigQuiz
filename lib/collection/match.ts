import type { Hit } from "../../types/index.ts";

export interface SongInfo {
  title: string;
  artist: string;
  year: number | null;
}

const EDITION =
  /\b(remaster(ed)?|digital(ly)?|remix(ed)?|mono|stereo|live|version|edit|mix|single|album|deluxe|anniversary|explicit|bonus)\b/i;

/**
 * Entfernt Zusätze wie «(2009 Remaster)». Sie stören beim Vergleich und würden
 * unter den Antworten auffallen.
 */
export function cleanTitle(title: string): string {
  return (
    title
      .replace(/\s*[([]([^)\]]*)[)\]]/g, (part, inner: string) =>
        EDITION.test(inner) || /^(feat|ft)\b/i.test(inner) ? "" : part,
      )
      .replace(/\s+[-–]\s+([^-–]*)$/, (part, tail: string) =>
        EDITION.test(tail) ? "" : part,
      )
      .trim() || title.trim()
  );
}

/** Vergleichsform: ohne Klammern, Akzente, Satzzeichen und führendes «the». */
export function normalize(text: string): string {
  return text
    .replace(/[([][^)\]]*[)\]]/g, " ")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/&|\+/g, " and ")
    .replace(/['’`´]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
    .replace(/^the /, "");
}

function sameArtist(a: string, b: string): boolean {
  const left = ` ${normalize(a)} `;
  const right = ` ${normalize(b)} `;
  if (!left.trim() || !right.trim()) return false;

  return left.includes(right) || right.includes(left);
}

export function findHit(info: SongInfo, hits: readonly Hit[]): Hit | null {
  const title = normalize(cleanTitle(info.title));
  if (!title) return null;

  const sameTitle = hits.filter((hit) => normalize(hit.title) === title);
  if (info.artist)
    return sameTitle.find((hit) => sameArtist(hit.artist, info.artist)) ?? null;

  // Ohne Interpret gilt der Titel nur, wenn er eindeutig ist.
  return sameTitle.length === 1 ? sameTitle[0] : null;
}

function splitName(name: string, hits: readonly Hit[]): SongInfo {
  const parts = name.trim().split(/\s+[-–]\s+/);
  if (parts.length < 2) return { title: parts[0], artist: "", year: null };

  const [first, ...rest] = parts;
  const guess = { title: rest.join(" - "), artist: first, year: null };
  const swapped = { title: first, artist: rest.join(" - "), year: null };

  return !findHit(guess, hits) && findHit(swapped, hits) ? swapped : guess;
}

/** Rät Titel und Interpret aus Namen wie «03 - a-ha - Take On Me.mp3». */
export function guessFromFileName(fileName: string, hits: readonly Hit[]): SongInfo {
  const name = fileName.replace(/\.[^.]+$/, "").replace(/_/g, " ");

  // Zuerst mit Zahl versuchen: «99 Luftballons» ist keine Titelnummer.
  const whole = splitName(name, hits);
  if (findHit(whole, hits)) return whole;

  return splitName(name.replace(/^\d{1,3}\s*[-.)]\s*|^\d{2}\s+/, ""), hits);
}

/**
 * Gleicht Angaben mit der Hitliste ab. Ein Treffer liefert die übliche
 * Schreibweise und das richtige Jahr, auch wenn die Datei eine Neuauflage ist.
 */
export function identify(
  info: SongInfo,
  hits: readonly Hit[],
): SongInfo & { isEighties: boolean } {
  const hit = findHit(info, hits);
  if (hit)
    return { title: hit.title, artist: hit.artist, year: hit.year, isEighties: true };

  return {
    title: cleanTitle(info.title),
    artist: info.artist.trim(),
    year: info.year,
    isEighties: info.year !== null && info.year >= 1980 && info.year <= 1989,
  };
}

export function sameSong(a: SongInfo, b: SongInfo): boolean {
  return (
    normalize(a.title) === normalize(b.title) &&
    normalize(a.artist) === normalize(b.artist)
  );
}
