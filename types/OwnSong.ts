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

/** Ein Eintrag aus data/hits-80er.json. */
export interface Hit {
  title: string;

  artist: string;

  year: number;
}
