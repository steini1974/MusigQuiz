export interface HighscoreEntry {
  name: string;

  score: number;

  genre: string;

  /** Zeitpunkt als ISO-Datum. */
  playedAt: string;
}
