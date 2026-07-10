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
