import de from "@/messages/de";
import en from "@/messages/en";

export const languages = {
  de,
  en,
};

export type Language = keyof typeof languages;

export function getLanguage(language: Language) {
  return languages[language];
}

/** Aktive Sprache der App. Eine Umschaltung gibt es noch nicht. */
export const t = getLanguage("de");

/** Bringt Genres in die Reihenfolge der Texte, unbekannte kommen zuletzt. */
export function sortGenres(genres: string[]): string[] {
  const order = Object.keys(t.genres);
  const rank = (genre: string) => (order.includes(genre) ? order.indexOf(genre) : order.length);

  return [...genres].sort((a, b) => rank(a) - rank(b));
}

/** «† 1827» allein ist auf der Rechteseite schwer zu verstehen. */
export function rightsLabel(rights: string): string {
  const year = /^† (\d{4})$/.exec(rights)?.[1];

  return year ? t.music.composerDied(year) : rights;
}

export function genreLabel(genre: string): string {
  return t.genres[genre] ?? genre;
}
