export type Song = {
  id: number;
  genre: string;
  audio: string;
  title: string;
  artist: string;
  options: string[];
  correct: string;
};

type Question = {
  song: string;
  searchQuery: string;
  options: string[];
  correct: string;

  youtube?: {
    videoId: string;
    startSeconds: number;
    endSeconds: number;
    muted: boolean;
  };
};