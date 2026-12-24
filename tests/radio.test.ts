import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { findHit } from "../lib/collection/match.ts";
import {
  createRadioGame,
  parseRadioGame,
  radioReducer,
  type RadioAction,
  type RadioState,
} from "../lib/radio/game.ts";
import { searchSongs } from "../lib/radio/search.ts";
import type { Hit } from "../types/index.ts";

/** Wie data/knownHits.ts. */
const readList = (name: string): Hit[] =>
  JSON.parse(readFileSync(`data/${name}.json`, "utf8"));
const hits = readList("hits-80er");
const songs = [
  ...hits,
  ...readList("jahr-raten").filter((other) => !findHit(other, hits)),
  ...readList("weitere-hits"),
];
const song = { title: "Take On Me", artist: "a-ha", year: 1985 };

/** Nach jedem Schritt neu geladen, wie nach einer Sperre des Handys. */
function run(state: RadioState, ...actions: RadioAction[]): RadioState {
  return actions.reduce(
    (current, action) =>
      parseRadioGame(JSON.stringify(radioReducer(current, action))) as RadioState,
    state,
  );
}

test("Radio-Quiz zählt Jahr, Titel und Interpret und übersteht das Neuladen", () => {
  let state = run(
    createRadioGame(["Anna", "Ben"], 5),
    { type: "songPlays", now: 1000 },
    { type: "guess", player: 0, year: 1986 },
    { type: "search" },
    { type: "choose", song },
    { type: "toggleKnew", category: "title", player: 0 },
    { type: "toggleKnew", category: "title", player: 1 },
    { type: "toggleKnew", category: "artist", player: 1 },
  );
  assert.equal(state.guessUntil, 21000);

  // Falscher Song gewählt: zurück zur Suche, die Tipps bleiben.
  state = run(state, { type: "search" }, { type: "choose", song }, { type: "next" });
  assert.deepEqual(state.scores, [160, 150]);
  assert.equal(state.phase, "waiting");
  assert.deepEqual(state.guesses, [null, null]);
});

test("Radio-Quiz: Werbung zählt nicht, ohne bekannten Song zählt das Jahr nicht", () => {
  const start = createRadioGame(["Anna"], 5);
  const skipped = run(start, { type: "songPlays", now: 0 }, { type: "skip" });
  assert.deepEqual(skipped, start);

  let state = start;
  for (let turn = 0; turn < 5; turn++) {
    state = run(
      state,
      { type: "songPlays", now: 0 },
      { type: "guess", player: 0, year: 1985 },
      { type: "search" },
      { type: "choose", song: null },
      { type: "date", year: turn === 0 ? 1986 : null },
      { type: "toggleKnew", category: "artist", player: 0 },
      { type: "next" },
    );
  }
  assert.equal(state.phase, "finished");
  // Nur beim ersten Song wusste jemand das Jahr.
  assert.deepEqual(state.scores, [310]);
  assert.equal(parseRadioGame('{"players":[]}'), null);
});

test("die Suche verzeiht Tippfehler, Schreibweisen und Apostrophe", () => {
  const cases: [string, string][] = [
    ["take on me", "Take On Me"],
    ["TAKEONME", "Take On Me"],
    ["tkae on me", "Take On Me"],
    ["take on em", "Take On Me"],
    ["final countdwon", "The Final Countdown"],
    ["the final", "The Final Countdown"],
    ["livin on a prayer", "Livin' on a Prayer"],
    ["Livin’ On A Prayer", "Livin' on a Prayer"],
    ["cest la vie", "C'est La Vie"],
    ["fragezeichen", "? (Fragezeichen)"],
    ["billie jean michael jackson", "Billie Jean"],
    ["Europe The Final Countdown", "The Final Countdown"],
    ["Jennifer Rush - The Power of Love", "The Power of Love"],
    ["Lullaby The Cure", "Lullaby"],
    ["Eternal Flame The Bangles", "Eternal Flame"],
    ["19", "19"],
    ["axel f", "Axel F"],
    ["pride", "Pride (In the Name of Love)"],
  ];

  for (const [query, title] of cases) {
    assert.equal(searchSongs(query, songs)[0]?.title, title, query);
  }
  for (const song of songs) {
    for (const query of [
      `${song.title} ${song.artist}`,
      `${song.artist} ${song.title}`,
    ]) {
      assert.ok(searchSongs(query, songs).includes(song), query);
    }
  }
  assert.ok(searchSongs("madonna", songs).every(({ artist }) => artist === "Madonna"));
  assert.deepEqual(searchSongs("   ", songs), []);
  assert.deepEqual(searchSongs("xyzxyzxyz", songs), []);
});
