const de = {
  home: {
    subtitle: "Erkenne Songs schneller als alle anderen.",
    ownSongs: "Meine 80er",
    ownSongsHint: "Spiel mit deinen eigenen Songs",
    ownSongsReady: (count: number) =>
      count === 1 ? "1 Song bereit" : `${count} Songs bereit`,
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
    synthpop: "Synthpop-Remix",
    "meine-80er": "Meine 80er",
  } as Record<string, string>,

  game: {
    quit: "Beenden",
    question: (current: number, total: number) => `Frage ${current} von ${total}`,
    points: (points: number) => `${points} Punkte`,
    prompt: "Was hörst du?",
    start: "Ausschnitt starten",
    loading: "Lädt …",
    playing: "Läuft …",
    resume: "Weiter hören",
    replay: "Nochmals hören",
    next: "Nächste Frage",
    result: "Zum Ergebnis",
    retry: "Nochmals versuchen",
    skip: "Frage überspringen",
    timeUp: "Zeit um. Was war es?",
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

  own: {
    title: "Meine 80er",
    empty:
      "Wähle Musikdateien von diesem Gerät, zum Beispiel MP3 von deinen CDs. BeatRush erkennt die 80er-Songs und macht daraus dein Quiz.",
    play: (count: number) =>
      count === 1 ? "Mit 1 Song spielen" : `Mit ${count} Songs spielen`,
    add: "Musikdateien wählen",
    importing: (current: number, total: number) => `Datei ${current} von ${total} …`,
    added: (count: number) =>
      count === 1 ? "1 Song hinzugefügt." : `${count} Songs hinzugefügt.`,
    duplicates: (count: number) =>
      count === 1 ? "1 Song war schon da." : `${count} Songs waren schon da.`,
    unreadable: (names: string) =>
      `Nicht abspielbar, vielleicht kopiergeschützt: ${names}`,
    storageFull: "Der Speicher reicht nicht für weitere Songs.",
    storageBlocked: "Dieser Browser lässt das Speichern von Songs nicht zu.",
    hint: "Die Songs bleiben auf diesem Gerät. Titel aus Spotify- oder Apple-Music-Abos gehen nicht, sie sind kopiergeschützt. Auf dem iPhone und iPad legst du BeatRush am besten zuerst auf den Home-Bildschirm und wählst die Songs dort.",
    ready: "Spielbereit",
    incomplete: "Angaben fehlen",
    incompleteHint: "Ergänze Titel und Interpret, dann spielen diese Songs mit.",
    others: "Nicht als 80er erkannt",
    othersHint: "Jahre fehlen oft oder stammen von einer Neuauflage. Lass zu, was passt.",
    songTitle: "Titel",
    artist: "Interpret",
    year: "Jahr",
    artistMissing: "Interpret fehlt",
    include: "Zulassen",
    includeAll: "Alle zulassen",
    edit: "Bearbeiten",
    remove: "Löschen",
    removeAll: "Alle Songs löschen",
    confirmRemoveAll:
      "Wirklich alle aus BeatRush löschen? Deine Dateien bleiben erhalten.",
    save: "Speichern",
    cancel: "Abbrechen",
    nothingToPlay: "Noch keine Songs zum Spielen.",
    toCollection: "Zu meinen Songs",
  },

  music: {
    back: "Zurück",
    title: "Musik & Rechte",
    intro:
      "Alle mitgelieferten Melodien sind gemeinfrei. Eigene Einspielungen für BeatRush. Klänge: FluidR3 GM von Frank Wen, MIT-Lizenz.",
    composerDied: (year: string) => `Komponist † ${year}, Werk gemeinfrei`,
    privacy:
      "Deine eigenen Songs und dein Highscore bleiben auf diesem Gerät. BeatRush überträgt nichts davon und verfolgt dich nicht.",
  },
};

export type Messages = typeof de;

export default de;
