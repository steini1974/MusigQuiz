import type { Messages } from "./de";

const en: Messages = {
  home: {
    subtitle: "Recognize melodies faster than everyone else.",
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
  },

  game: {
    quit: "Quit",
    question: (current, total) => `Question ${current} of ${total}`,
    points: (points) => `${points} points`,
    prompt: "Which melody is this?",
    start: "Start clip",
    loading: "Loading …",
    playing: "Playing …",
    resume: "Keep listening",
    replay: "Listen again",
    next: "Next question",
    result: "See result",
    retry: "Try again",
    skip: "Skip question",
    timeUp: "Time's up. Which one was it?",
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

  music: {
    back: "Back",
    title: "Music & rights",
    intro:
      "All melodies in the quiz are in the public domain. Recordings made for BeatRush. Sounds: FluidR3 GM by Frank Wen, MIT license.",
    composerDied: (year) => `Composer † ${year}, work in the public domain`,
    privacy:
      "Your high score stays on this device. BeatRush doesn't send it anywhere and doesn't track you.",
  },
};

export default en;
