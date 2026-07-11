export type MediaType =
  | "audio"
  | "video"
  | "image"
  | "text";

export type MediaSource =
  | "local"
  | "youtube"
  | "spotify"
  | "jamendo";

export interface Media {
  type: MediaType;

  source: MediaSource;

  url: string;

  startTime?: number;

  endTime?: number;

  muted?: boolean;

  thumbnail?: string;

  attribution?: string;
}