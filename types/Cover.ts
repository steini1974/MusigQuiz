/** Ein Eintrag aus data/original-raten.json. */
export interface Cover {
  title: string;

  /** Interpret der bekannten Coverversion. */
  artist: string;

  original: string;

  videoId: string;

  /** Namen, die als falsche Antwort strittig wären. */
  avoid?: string[];

  /** Ergänzung, wird erst nach der Antwort gezeigt. */
  note?: string;
}
