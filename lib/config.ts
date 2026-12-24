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

/** Kürzere Dateien sind meist Werbung oder Jingles und spielen nicht von selbst mit. */
export const MIN_OWN_SONG_SECONDS = 60;

/** Kürzel der weiteren 80er-Spiele im Highscore. */
export const YEAR_GENRE = "jahr-raten";
export const EMOJI_GENRE = "emoji-80er";
export const ORIGINAL_GENRE = "original-raten";
export const TITLE_GENRE = "titel-raten";

/** Auswahl bei «Jahr raten». */
export const YEARS = [1980, 1981, 1982, 1983, 1984, 1985, 1986, 1987, 1988, 1989];

/** Punkte bei «Jahr raten», nach Abstand zum richtigen Jahr. */
export const YEAR_POINTS = [100, 60, 30];

/** Punkte pro richtige Antwort bei «Original raten». */
export const ORIGINAL_POINTS = 100;

/** So lange darf ein Video zum Anlaufen brauchen, bevor der Hinweis auf Play kommt. */
export const START_HINT_MS = 3000;

/** «Titel raten»: Beginn und Länge des Ausschnitts. */
export const TITLE_START_SECONDS = 40;
export const TITLE_LISTEN_SECONDS = 20;
export const TITLE_POINTS = 100;
/** So lange darf der Song stillstehen, auch wegen Werbung, bevor er als defekt gilt. */
export const TITLE_STALL_MS = 40000;
/** So lange wartet das Spiel, wenn der Song gar nie zu laufen beginnt. */
export const TITLE_NO_START_MS = 30000;

/** So viele Fehler beenden den «Zeitstrahl». */
export const TIMELINE_MISTAKES = 3;

/** Bei «Emoji-80er» läuft die Zeit ohne Ton. */
export const EMOJI_SECONDS = 10;

export const DJ_MIN_PLAYERS = 2;
export const DJ_MAX_PLAYERS = 8;
/** Ungefähre Länge eines DJ-Spiels. Alle sind gleich oft DJ. */
export const DJ_TARGET_SONGS = 10;
export const DJ_GUESS_SECONDS = 30;
export const DJ_POINTS = { title: 2, artist: 1, year: 1 };

export const RADIO_MAX_PLAYERS = 4;
export const RADIO_LENGTHS = [5, 10];
export const RADIO_GUESS_SECONDS = 20;
/** Das Jahr zählt wie bei «Jahr raten», siehe YEAR_POINTS. */
export const RADIO_POINTS = { title: 100, artist: 50 };

/** So lange nach einem Bildschirmwechsel zählt kein Tipp. */
export const TAP_GUARD_MS = 500;
