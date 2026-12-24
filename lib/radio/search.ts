import type { Hit } from "../../types/index.ts";
import { normalize } from "../collection/match.ts";

const MAX_RESULTS = 8;

/** Wie `normalize`, aber mit dem Text in Klammern und überall ohne «the». */
function searchable(text: string): string {
  const all = normalize(text.replace(/[()[\]]/g, " "));
  const withoutThe = all.split(" ").filter((word) => word !== "the");

  return withoutThe.join(" ") || all;
}

/** So viele Tippfehler verzeiht die Suche. */
function allowedTypos(word: string): number {
  if (word.length < 4) return 0;
  return word.length < 8 ? 1 : 2;
}

/**
 * Anzahl Tippfehler zwischen dem getippten Wort und dem Anfang des gesuchten.
 * Zwei vertauschte Buchstaben sind ein Fehler.
 */
function prefixDistance(typed: string, word: string): number {
  let beforeLast: number[] = [];
  let row = Array.from({ length: word.length + 1 }, (_, index) => index);

  for (let position = 1; position <= typed.length; position++) {
    const next = [position];
    for (let index = 1; index <= word.length; index++) {
      const isSame = typed[position - 1] === word[index - 1];
      next[index] = Math.min(
        row[index - 1] + (isSame ? 0 : 1),
        row[index] + 1,
        next[index - 1] + 1,
      );

      const isSwapped =
        position > 1 &&
        index > 1 &&
        typed[position - 1] === word[index - 2] &&
        typed[position - 2] === word[index - 1];
      if (isSwapped) next[index] = Math.min(next[index], beforeLast[index - 2] + 1);
    }
    beforeLast = row;
    row = next;
  }

  return Math.min(...row);
}

/** Ab diesem Wert enthält ein Treffer Tippfehler. */
const WITH_TYPOS = 2;

/** 0 ist ein genauer Treffer, `null` passt nicht. */
function distance(query: string, text: string): number | null {
  if (text.startsWith(query)) return 0;
  // Zusammengeschrieben, etwa «takeonme». Verzeiht auch Fehler in kurzen Wörtern.
  const joined = query.replaceAll(" ", "");
  const joinedText = text.replaceAll(" ", "");
  if (joined.length > 3 && joinedText.includes(joined)) return 1;
  const typos = prefixDistance(joined, joinedText);
  if (typos <= allowedTypos(joined)) return 1 + typos;

  const words = text.split(" ");
  let sum = 1;

  for (const typed of query.split(" ")) {
    const best = Math.min(...words.map((word) => prefixDistance(typed, word)));
    if (best > allowedTypos(typed)) return null;
    sum += best;
  }

  return sum;
}

/** Songs, die zum getippten Titel oder Interpreten passen, die besten zuerst. */
export function searchSongs(query: string, songs: readonly Hit[]): Hit[] {
  const wanted = searchable(query);
  if (!wanted) return [];

  const matches = songs
    .map((song) => {
      const title = searchable(song.title);
      const artist = searchable(song.artist);
      // Der Titel zählt mehr als der Interpret, beides zusammen geht auch.
      const scores = [
        distance(wanted, title),
        distance(wanted, artist),
        distance(wanted, `${title} ${artist}`),
      ].map((score, place) => (score === null ? Infinity : score + place / 10));

      return { song, score: Math.min(...scores) };
    })
    .filter(({ score }) => score < Infinity);
  // Ähnliche Wörter stören, sobald etwas ohne Tippfehler passt.
  const exact = matches.filter(({ score }) => score < WITH_TYPOS);

  return (exact.length > 0 ? exact : matches)
    .sort((a, b) => a.score - b.score || a.song.title.localeCompare(b.song.title, "de"))
    .slice(0, MAX_RESULTS)
    .map(({ song }) => song);
}
