/** Stellschrauben des Spiels. */
export const QUESTIONS_PER_ROUND = 10;
export const ANSWERS_PER_QUESTION = 4;
export const SNIPPET_SECONDS = 10;

/** So lange darf ein Ausschnitt laden, bevor eine Meldung erscheint. */
export const LOAD_TIMEOUT_MS = 8000;

/** Punkte für eine richtige Antwort, dazu kommt der Bonus für die Restzeit. */
export const BASE_POINTS = 50;
export const MAX_SPEED_BONUS = 50;

export const HIGHSCORE_SIZE = 5;
export const MAX_NAME_LENGTH = 16;

/** Auswahl über alle Genres hinweg. */
export const ALL_GENRES = "alle";

/** Diese Genres enthalten Titel, die es unter «alle» schon gibt. */
export const GENRES_OUTSIDE_ALL = ["synthpop"];

/** Kürzel der eigenen Songs, unter anderem im Highscore. */
export const OWN_SONGS_GENRE = "meine-80er";

/** Eigene Songs starten nicht am Anfang, sondern bei diesem Anteil der Länge. */
export const OWN_SONG_START = 0.3;
