const de = {
  home: {
    subtitle: "Erkenne Melodien schneller als alle anderen.",
    genre: "Genre",
    play: "Spielen",
    highscore: "Highscore",
    noHighscore: "Noch leer. Spiel die erste Runde!",
    music: "Musik & Rechte",
  },

  genres: {
    alle: "Alle gemischt",
    klassik: "Klassik",
    "oper-ballett": "Oper, Ballett & Bühne",
    volkslied: "Volks- & Kinderlieder",
    weihnachten: "Weihnachten",
  } as Record<string, string>,

  game: {
    quit: "Beenden",
    question: (current: number, total: number) => `Frage ${current} von ${total}`,
    points: (points: number) => `${points} Punkte`,
    prompt: "Welche Melodie hörst du?",
    start: "Ausschnitt starten",
    loading: "Lädt …",
    playing: "Läuft …",
    resume: "Weiter hören",
    replay: "Nochmals hören",
    next: "Nächste Frage",
    result: "Zum Ergebnis",
    retry: "Nochmals versuchen",
    skip: "Frage überspringen",
    timeUp: "Zeit um. Welche war es?",
    failed: "Der Ausschnitt lädt nicht. Bist du online?",
    correct: "Richtig!",
    wrong: "Falsch. Richtig wäre:",
    markCorrect: "Richtig",
    markSelected: "Deine Wahl",
  },

  result: {
    title: "Geschafft!",
    points: "Punkte",
    correct: (correct: number, total: number) => `${correct} von ${total} richtig`,
    newHighscore: "Du bist in der Bestenliste!",
    name: "Dein Name",
    save: "Speichern",
    saved: "Gespeichert.",
    notSaved: "Dieser Browser lässt das Speichern nicht zu.",
    again: "Nochmals spielen",
    home: "Genre wechseln",
  },

  music: {
    back: "Zurück",
    title: "Musik & Rechte",
    intro:
      "Alle Melodien im Quiz sind gemeinfrei. Eigene Einspielungen für BeatRush. Klänge: FluidR3 GM von Frank Wen, MIT-Lizenz.",
    composerDied: (year: string) => `Komponist † ${year}, Werk gemeinfrei`,
    privacy:
      "Dein Highscore bleibt auf diesem Gerät. BeatRush überträgt ihn nicht und verfolgt dich nicht.",
  },
};

export type Messages = typeof de;

export default de;
