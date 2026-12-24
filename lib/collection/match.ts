import type { Hit } from "../../types/index.ts";

export interface SongInfo {
  title: string;
  artist: string;
  year: number | null;
}

const EDITION =
  /\b(remaster(ed)?|digital(ly)?|remix(ed)?|mono|stereo|live|version|edit|mix|single|album|deluxe|anniversary|explicit|bonus)\b/i;

/** Nachgespieltes ist nicht der gesuchte Hit. «Cover Me» ist selbst einer. */
const IMITATION =
  /\b(tribute|karaoke|made famous|in the style of|originally performed|cover(ed|s|band)?(?! me\b))\b/i;
/** Fassungen ohne Gesang auch nicht, ausser der Hit hat keinen. */
const INSTRUMENTAL = /\binstrumental\b/i;

function mentions(pattern: RegExp, { title, artist }: SongInfo): boolean {
  return pattern.test(title) || pattern.test(artist);
}

function isEightiesYear(year: number | null): boolean {
  return year !== null && year >= 1980 && year <= 1989;
}

function isEdition(text: string): boolean {
  return EDITION.test(text) && !IMITATION.test(text) && !INSTRUMENTAL.test(text);
}

/**
 * Entfernt Zusätze wie «(2009 Remaster)». Sie stören beim Vergleich und würden
 * unter den Antworten auffallen.
 */
export function cleanTitle(title: string): string {
  return (
    title
      .replace(/\s*[([]([^)\]]*)[)\]]/g, (part, inner: string) =>
        isEdition(inner) || /^(feat|ft)\b/i.test(inner) ? "" : part,
      )
      .replace(/\s+[-–]\s+([^-–]*)$/, (part, tail: string) =>
        isEdition(tail) ? "" : part,
      )
      .trim() || title.trim()
  );
}

/** Vergleichsform: ohne Klammern, Akzente, Satzzeichen und führendes «the». */
export function normalize(text: string): string {
  // Bei «? (Fragezeichen)» steht der Titel in der Klammer.
  return simplify(text.replace(/[([][^)\]]*[)\]]/g, " ")) || simplify(text);
}

function simplify(text: string): string {
  return text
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
  if (!title || mentions(IMITATION, info)) return null;

  const isInstrumental = mentions(INSTRUMENTAL, info);
  const sameTitle = hits.filter(
    (hit) => normalize(hit.title) === title && (!isInstrumental || hit.isInstrumental),
  );
  if (info.artist)
    return sameTitle.find((hit) => sameArtist(hit.artist, info.artist)) ?? null;

  // Ohne Interpret muss der Titel eindeutig sein und das Jahr passen. Einzelne
  // Wörter wie «Heart» gibt es zu oft, sie gelten nur mit Jahr.
  const [hit] = sameTitle;
  if (sameTitle.length !== 1) return null;
  const isLikely =
    info.year === null ? title.includes(" ") : Math.abs(info.year - hit.year) <= 1;

  return isLikely ? hit : null;
}

function splitName(name: string, separator: RegExp, hits: readonly Hit[]): SongInfo {
  const parts = name.trim().split(separator);
  if (parts.length < 2) return { title: parts[0], artist: "", year: null };

  const [first, ...rest] = parts;
  const guess = { title: rest.join(" - "), artist: first, year: null };
  const swapped = { title: first, artist: rest.join(" - "), year: null };

  return !findHit(guess, hits) && findHit(swapped, hits) ? swapped : guess;
}

/**
 * Rät Titel und Interpret aus Namen wie «03 - a-ha - Take On Me». Aufnahmen
 * tragen oft Nummern oder Uhrzeiten davor. `artist` gilt, wenn der Name keinen nennt.
 */
export function guessFromName(text: string, hits: readonly Hit[], artist = ""): SongInfo {
  const name = text.replace(/_/g, " ");
  const withArtist = (info: SongInfo) => ({ ...info, artist: info.artist || artist });
  const unnumbered = name.replace(/^\d{1,4}\s*[-.)]\s*|^\d{2}\s+/, "");
  const split = (part: string) => withArtist(splitName(part, /\s+[-–]\s+/, hits));

  // Zuerst mit Zahl versuchen: «99 Luftballons» ist keine Titelnummer.
  const guesses = [name, unnumbered, name.replace(/^[\d\s.:-]+/, "")].map(split);
  // Ohne Leerzeichen um den Strich ist unklar, welcher trennt. Darum zählt nur ein Treffer.
  for (const { index } of unnumbered.matchAll(/[-–]/g)) {
    guesses.push({
      artist: unnumbered.slice(0, index).trim(),
      title: unnumbered.slice(index + 1).trim(),
      year: null,
    });
  }

  return guesses.find((guess) => findHit(guess, hits)) ?? guesses[1];
}

/**
 * Wählt aus den Angaben in der Datei und ihrem Namen die beste. Bei Aufnahmen
 * steht oft alles im Titelfeld oder als Interpret nur der Sender.
 */
export function chooseInfo(
  tags: SongInfo,
  fileName: string,
  hits: readonly Hit[],
): SongInfo {
  const { title, artist, year } = tags;
  const fromTitle = guessFromName(title, hits, artist);
  const fromFile = guessFromName(fileName.replace(/\.[^.]+$/, ""), hits, artist);
  // Was die Datei als Nachahmung ausweist, macht auch ihr Name nicht zum Hit.
  const isImitation = mentions(IMITATION, tags) || mentions(INSTRUMENTAL, tags);
  const hit = (isImitation ? [tags] : [tags, fromTitle, fromFile])
    .map((info) => ({ ...info, year }))
    .find((info) => findHit(info, hits));
  if (hit) return hit;

  if (!title) return { ...fromFile, year };
  if (artist) return tags;
  if (fromTitle.artist) return { ...fromTitle, year };

  return normalize(fromFile.title) === normalize(title) ? { ...fromFile, year } : tags;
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
    isEighties: isEightiesYear(info.year),
  };
}

export function sameSong(a: SongInfo, b: SongInfo): boolean {
  // Klammern zählen hier mit: «(Part I)» und «(Part II)» sind zwei Songs.
  const titleOf = (info: SongInfo) =>
    normalize(cleanTitle(info.title).replace(/[()[\]]/g, " "));

  return titleOf(a) === titleOf(b) && normalize(a.artist) === normalize(b.artist);
}
