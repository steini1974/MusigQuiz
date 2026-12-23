/** Ein Titel aus data/songs.json. */
export interface Song {
  /** Neutral gehalten, damit der Dateiname die Lösung nicht verrät. */
  id: string;

  title: string;

  composer: string;

  genre: string;

  file: string;

  durationSeconds: number;

  /** Schutzstatus in einem kurzen Text, sichtbar auf der Seite «Musik & Rechte». */
  rights: string;
}
