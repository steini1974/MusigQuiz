const de = {
  home: {
    subtitle: "Erkenne Songs schneller als alle anderen.",
    games: "Spiele",
    year: "Jahr raten",
    yearHint: "Mit echten Hits",
    emoji: "Emoji-80er",
    emojiHint: "Rätsel ohne Ton",
    dj: "DJ-Modus",
    djHint: "Für 2 bis 8 Personen",
    original: "Original raten",
    originalHint: "Wer sang es zuerst?",
    melodies: "Melodien",
    melodiesHint: "Klassik, Lieder und mehr",
    ownSongs: "Meine 80er",
    ownSongsHint: "Mit eigenen Songs",
    ownSongsReady: (count: number) =>
      count === 1 ? "1 Song bereit" : `${count} Songs bereit`,
    genre: "Melodien",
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
    "jahr-raten": "Jahr raten",
    "emoji-80er": "Emoji-80er",
    "original-raten": "Original raten",
  } as Record<string, string>,

  game: {
    quit: "Beenden",
    question: (current: number, total: number) => `Frage ${current} von ${total}`,
    points: (points: number) => `${points} Punkte`,
    prompt: "Was hörst du?",
    promptSilent: "Welcher Hit ist das?",
    start: "Ausschnitt starten",
    startSilent: "Rätsel starten",
    choose: "Wähle eine Antwort",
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
    home: "Zur Startseite",
  },

  youtube: {
    open: "Auf YouTube öffnen",
    fallback: "Läuft das Video nicht? Öffne es auf YouTube.",
    search: "Auf YouTube anhören",
    consent:
      "Zum Anhören lädt BeatRush den Player von YouTube. YouTube (Google) erhält dabei Daten wie deine IP-Adresse. Mit dem Player akzeptierst du die YouTube-Nutzungsbedingungen.",
    accept: "Einverstanden, Player laden",
    decline: "Lieber ohne Player",
    enable: "Player einschalten",
    terms: "YouTube-Nutzungsbedingungen",
    googlePrivacy: "Datenschutz von Google",
  },

  year: {
    title: "Jahr raten",
    prompt: "Wann war das Nummer 1 in der Schweiz?",
    answer: (year: number) => `Nummer 1 in der Schweiz: ${year}`,
    choose: "Tippe auf ein Jahr",
    exact: "Genau richtig!",
    off: (years: number) =>
      years === 1 ? "Ein Jahr daneben" : `${years} Jahre daneben`,
  },

  original: {
    prompt: "Von wem ist das Original?",
    answer: (name: string) => `Original: ${name}`,
    wrong: "Leider falsch",
  },

  dj: {
    title: "DJ-Modus",
    intro:
      "Eine Person ist DJ und spielt den Song, die anderen raten. Nach jedem Song wechselt der DJ.",
    private: "Für den privaten Kreis gedacht.",
    name: "Name",
    add: "Hinzufügen",
    remove: (name: string) => `${name} entfernen`,
    nameTaken: "Diesen Namen gibt es schon.",
    needPlayers: "Es braucht mindestens 2 Personen.",
    plan: (songs: number, times: number) =>
      `${songs} Songs, alle sind ${times === 1 ? "einmal" : `${times}-mal`} DJ.`,
    start: "Los gehts",
    song: (current: number, total: number) => `Song ${current} von ${total}`,
    handover: (name: string) => `Gib das Gerät an ${name}`,
    handoverHint: (name: string) => `Nur ${name} darf den nächsten Song sehen.`,
    takeDevice: (name: string) => `Ich bin ${name}`,
    secret: (name: string) => `Nur für ${name}`,
    helpPlayer: "Starte den Song. Nur du darfst den Bildschirm sehen.",
    helpPlaying: "Nur du darfst den Bildschirm sehen.",
    help: "Spiel den Song kostenlos über YouTube, ab CD oder summ ihn.",
    copy: "Titel kopieren",
    copied: "Kopiert",
    copyFailed: "Geht hier nicht",
    otherSong: "Anderer Song",
    musicPlays: "Musik läuft",
    alreadyHeard: "Schon gehört und geraten",
    alreadyHeardHint:
      "YouTube stoppt oft, wenn du zu BeatRush zurückkommst. Lass die anderen dann schon vorher raten.",
    guess: "Welcher Song ist das?",
    guessHint: "Titel, Interpret und Jahr laut sagen.",
    timeUp: "Zeit um!",
    reveal: "Auflösen",
    who: (name: string) => `${name}, wer wusste es?`,
    categories: {
      title: "Titel, 2 Punkte",
      artist: "Interpret, 1 Punkt",
      year: "Jahr, 1 Punkt",
    },
    yearHint: "Ein Jahr daneben zählt auch.",
    next: "Nächster Song",
    ranking: "Zur Rangliste",
    result: "Rangliste",
    points: (points: number) => (points === 1 ? "1 Punkt" : `${points} Punkte`),
    again: "Nochmals spielen",
    changePlayers: "Namen ändern",
    abort: "Spiel abbrechen",
    confirmAbort: "Wirklich abbrechen? Der Punktestand geht verloren.",
    keepPlaying: "Weiterspielen",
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

  privacy: {
    title: "Datenschutz",
    device:
      "BeatRush speichert Namen, Punkte, Songs und deine Zustimmung nur auf deinem Gerät.",
    youtube:
      "Mit deiner Zustimmung nutzt BeatRush YouTube API Services: Der Player überträgt dann Daten wie deine IP-Adresse an YouTube (Google). Mit dem Player akzeptierst du die YouTube-Nutzungsbedingungen.",
    consent: {
      granted: "Du hast dem YouTube-Player zugestimmt.",
      declined: "Der YouTube-Player ist ausgeschaltet.",
      unknown: "Der YouTube-Player lädt erst, wenn du zustimmst.",
    },
    revoke: "Zustimmung widerrufen",
  },

  music: {
    back: "Zurück",
    title: "Musik & Rechte",
    intro:
      "Alle mitgelieferten Melodien sind gemeinfrei. Eigene Einspielungen für BeatRush. Klänge: FluidR3 GM von Frank Wen, MIT-Lizenz.",
    composerDied: (year: string) => `Komponist † ${year}, Werk gemeinfrei`,
    privacy:
      "Deine Songs, Namen und Punkte bleiben auf diesem Gerät. Einige Spiele nutzen YouTube. Was dabei gilt, steht unter Datenschutz.",
    yearSource: "Quelle der Jahre bei «Jahr raten»:",
    yearSourceName: "Wikipedia, Nummer-1-Hits der 1980er in der Schweiz",
  },
};

export type Messages = typeof de;

export default de;
