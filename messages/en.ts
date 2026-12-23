import type { Messages } from "./de";

const en: Messages = {
  home: {
    subtitle: "Recognize songs faster than everyone else.",
    ownSongs: "My 80s",
    ownSongsHint: "Play with your own songs",
    ownSongsReady: (count) => (count === 1 ? "1 song ready" : `${count} songs ready`),
    genre: "Genre",
    play: "Play",
    highscore: "High scores",
    noHighscore: "Still empty. Play the first round!",
    music: "Music & rights",
  },

  genres: {
    alle: "All mixed",
    klassik: "Classical",
    "oper-ballett": "Opera, ballet & stage",
    volkslied: "Folk & children's songs",
    weihnachten: "Christmas",
    synthpop: "Synthpop remix",
    "meine-80er": "My 80s",
  },

  game: {
    quit: "Quit",
    question: (current, total) => `Question ${current} of ${total}`,
    points: (points) => `${points} points`,
    prompt: "What are you hearing?",
    start: "Start clip",
    loading: "Loading …",
    playing: "Playing …",
    resume: "Keep listening",
    replay: "Listen again",
    next: "Next question",
    result: "See result",
    retry: "Try again",
    skip: "Skip question",
    timeUp: "Time's up. What was it?",
    failed: "The clip won't load. Are you online?",
    correct: "Correct!",
    wrong: "Wrong. The answer is:",
    markCorrect: "Correct",
    markSelected: "Your choice",
  },

  result: {
    title: "Done!",
    points: "points",
    correct: (correct, total) => `${correct} of ${total} correct`,
    newHighscore: "You made the high scores!",
    name: "Your name",
    save: "Save",
    saved: "Saved.",
    notSaved: "This browser doesn't allow saving.",
    again: "Play again",
    home: "Change genre",
  },

  own: {
    title: "My 80s",
    empty:
      "Choose music files from this device, such as MP3s from your CDs. BeatRush recognizes the 80s songs and turns them into your quiz.",
    play: (count) => (count === 1 ? "Play with 1 song" : `Play with ${count} songs`),
    add: "Choose music files",
    importing: (current, total) => `File ${current} of ${total} …`,
    added: (count) => (count === 1 ? "1 song added." : `${count} songs added.`),
    duplicates: (count) =>
      count === 1 ? "1 song was already there." : `${count} songs were already there.`,
    unreadable: (names) => `Can't be played, maybe copy-protected: ${names}`,
    storageFull: "There isn't enough storage for more songs.",
    storageBlocked: "This browser doesn't allow storing songs.",
    hint: "The songs stay on this device. Titles from Spotify or Apple Music subscriptions don't work because they are copy-protected. On iPhone and iPad, it's best to add BeatRush to the Home Screen first and choose the songs there.",
    ready: "Ready to play",
    incomplete: "Details missing",
    incompleteHint: "Add title and artist to include these songs.",
    others: "Not recognized as 80s",
    othersHint: "Years are often missing or come from a reissue. Allow what fits.",
    songTitle: "Title",
    artist: "Artist",
    year: "Year",
    artistMissing: "Artist missing",
    include: "Allow",
    includeAll: "Allow all",
    edit: "Edit",
    remove: "Delete",
    removeAll: "Delete all songs",
    confirmRemoveAll: "Really delete them all from BeatRush? Your files are kept.",
    save: "Save",
    cancel: "Cancel",
    nothingToPlay: "No songs to play yet.",
    toCollection: "To my songs",
  },

  music: {
    back: "Back",
    title: "Music & rights",
    intro:
      "All included melodies are in the public domain. Recordings made for BeatRush. Sounds: FluidR3 GM by Frank Wen, MIT license.",
    composerDied: (year) => `Composer † ${year}, work in the public domain`,
    privacy:
      "Your own songs and your high score stay on this device. BeatRush doesn't send them anywhere and doesn't track you.",
  },
};

export default en;
