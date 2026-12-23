/** Das Medium einer Frage. Das Spiel kennt nur die Adresse, nie die Quelle. */
export interface Media {
  type: "audio";

  url: string;

  /** Hier beginnt der Ausschnitt in der Datei. */
  startSeconds: number;

  /** So lange läuft der Ausschnitt höchstens. */
  durationSeconds: number;
}
