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

export function genreLabel(genre: string): string {
  return t.genres[genre] ?? genre;
}
