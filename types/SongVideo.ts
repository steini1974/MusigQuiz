/** Ein Eintrag aus data/youtube-videos.json. Das Video lässt sich einbetten. */
export interface SongVideo {
  title: string;

  artist: string;

  videoId: string;

  /** Der Titel des Videos nennt ein Jahr und verrät damit «Jahr raten». */
  showsYear: boolean;
}
