/** Ein Song aus der eigenen Sammlung. Er liegt nur auf diesem Gerät. */
export interface OwnSong {
  id: string;

  title: string;

  /** Leer, wenn die Datei keine Angabe enthält. */
  artist: string;

  year: number | null;

  durationSeconds: number;

  /** Als 80er erkannt oder von Hand zugelassen. */
  included: boolean;
}

/** Ein Eintrag aus data/hits-80er.json oder data/jahr-raten.json. */
export interface Hit {
  /** Hits ohne Gesang. Sonst ist «Instrumental» nicht das Original. */
  isInstrumental?: boolean;
  title: string;

  artist: string;

  year: number;
}

/** Ein Eintrag aus data/emoji-80er.json. */
export interface EmojiPuzzle extends Hit {
  emoji: string;
}
