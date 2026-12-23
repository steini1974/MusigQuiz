/** Ein Eintrag aus data/youtube-videos.json. Ob das Video eingebettet läuft, ist ungeprüft. */
export interface SongVideo {
  title: string;

  artist: string;

  videoId: string;

  /** Der Titel des Videos nennt ein Jahr und verrät damit «Jahr raten». */
  showsYear: boolean;
}
