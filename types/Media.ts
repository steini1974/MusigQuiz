/** Das Medium einer Frage. Das Spiel kennt nur den Inhalt, nie die Quelle. */
export type Media = AudioMedia | EmojiMedia;

export interface AudioMedia {
  type: "audio";

  url: string;

  /** Hier beginnt der Ausschnitt in der Datei. */
  startSeconds: number;

  /** So lange läuft der Ausschnitt höchstens. */
  durationSeconds: number;
}

/** Ein Rätsel ohne Ton. */
export interface EmojiMedia {
  type: "emoji";

  emoji: string;

  /** So lange läuft die Zeit. */
  durationSeconds: number;
}
