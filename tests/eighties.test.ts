import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { YEARS } from "../lib/config.ts";
import {
  createDjGame,
  currentDj,
  djGameReducer,
  isNameTaken,
  parseDjGame,
  parseNames,
  ranking,
  totalTurns,
  type DjGameAction,
  type DjGameState,
} from "../lib/dj/game.ts";
import { buildEmojiRound } from "../lib/emojiRound.ts";
import {
  createYearGame,
  exactCount,
  isFinished,
  parseYearGame,
  pickYearSongs,
  yearGameReducer,
  yearPoints,
  yearScore,
} from "../lib/year/game.ts";
import { createVideoFinder } from "../lib/videos.ts";
import { youtubeEmbedUrl, youtubeSearchUrl } from "../lib/youtube.ts";
import type { EmojiPuzzle, Hit, SongVideo } from "../types/index.ts";

function readData<T>(name: string): T {
  return JSON.parse(readFileSync(`data/${name}.json`, "utf8"));
}

const hits = readData<Hit[]>("hits-80er");
const numberOnes = readData<Hit[]>("jahr-raten");
const puzzles = readData<EmojiPuzzle[]>("emoji-80er");

test("die 80er-Listen sind vollständig und ohne Doppel", () => {
  for (const list of [hits, numberOnes, puzzles]) {
    assert.equal(new Set(list.map((s) => `${s.title} ${s.artist}`)).size, list.length);
    assert.ok(list.every((song) => song.title && song.artist && YEARS.includes(song.year)));
  }
  assert.ok(puzzles.every((puzzle) => puzzle.emoji));
});

test("jedes Emoji-Rätsel hat vier verschiedene Antworten mit einer richtigen", () => {
  for (let run = 0; run < 50; run++) {
    const round = buildEmojiRound(puzzles, hits);
    assert.equal(round.length, 10);
    assert.equal(new Set(round.map((question) => question.id)).size, 10);

    for (const { answers, correctAnswer } of round) {
      assert.equal(new Set(answers).size, 4);
      assert.ok(answers.includes(correctAnswer));
    }
  }
});

test("der YouTube-Link ist eine sauber kodierte Suche", () => {
  const song = { title: "Männer & Söhne?", artist: "Hall #1", year: 1984 };
  const url = new URL(youtubeSearchUrl(song));

  assert.equal(url.origin + url.pathname, "https://www.youtube.com/results");
  assert.equal(url.searchParams.get("search_query"), "Männer & Söhne? Hall #1");
  assert.equal(url.hash, "");
});

test("Jahr raten zählt nach Abstand", () => {
  assert.deepEqual(
    [1985, 1984, 1986, 1983, 1982].map((guess) => yearPoints(guess, 1985)),
    [100, 60, 60, 30, 0],
  );
});

test("eine Runde Jahr raten übersteht das Neuladen in jedem Schritt", () => {
  const reload = (state: unknown) => parseYearGame(JSON.stringify(state))!;
  let state = createYearGame(pickYearSongs(numberOnes));
  assert.equal(yearGameReducer(state, { type: "next" }), state);

  for (const song of state.songs) {
    state = reload(yearGameReducer(state, { type: "guess", year: song.year }));
    assert.equal(yearGameReducer(state, { type: "guess", year: 1980 }), state);
    state = reload(yearGameReducer(state, { type: "next" }));
  }

  assert.ok(isFinished(state));
  assert.equal(yearScore(state), 1000);
  assert.equal(exactCount(state), 10);
  assert.equal(parseYearGame('{"songs":[]}'), null);
  assert.equal(parseYearGame("kaputt"), null);
  assert.equal(parseYearGame(null), null);
});

function run(state: DjGameState, ...actions: DjGameAction[]) {
  return actions.reduce(djGameReducer, state);
}

test("im DJ-Modus sind alle gleich oft DJ und kein Song kommt doppelt", () => {
  for (let count = 2; count <= 8; count++) {
    const players = Array.from({ length: count }, (_, number) => `P${number}`);
    const turns = players.map(() => 0);
    const played: Hit[] = [];
    let state = createDjGame(players, hits);

    while (state.phase !== "finished") {
      turns[currentDj(state)]++;
      state = run(state, { type: "takeDevice" }, { type: "otherSong" });
      played.push(state.queue[0]);
      state = run(
        state,
        { type: "musicPlays", now: 0, djHolds: false },
        { type: "reveal" },
        { type: "next" },
      );
    }

    assert.equal(played.length, totalTurns(count));
    assert.equal(new Set(played).size, played.length);
    assert.equal(new Set(turns).size, 1);
  }
});

test("Titel und Interpret gehen an eine Person, das Jahr an mehrere, nichts an den DJ", () => {
  const revealed = run(
    createDjGame(["Anna", "Ben", "Cleo"], hits),
    { type: "takeDevice" },
    { type: "reveal" },
  );
  const award = (category: "title" | "artist" | "year", player: number) =>
    ({ type: "toggleAward", category, player }) as const;

  const state = run(
    revealed,
    award("title", 0),
    award("title", 1),
    award("title", 2),
    award("artist", 1),
    award("year", 0),
    award("year", 1),
    award("year", 2),
    { type: "next" },
  );
  assert.deepEqual(state.scores, [0, 2, 3]);

  const undone = run(revealed, award("title", 1), award("title", 1), { type: "next" });
  assert.deepEqual(undone.scores, [0, 0, 0]);
});

test("bei Gleichstand teilen sich alle den Rang", () => {
  const state = { ...createDjGame(["A", "B", "C"], hits), scores: [1, 4, 4] };

  assert.deepEqual(ranking(state).map(({ name, rank }) => `${rank}${name}`), [
    "1B",
    "1C",
    "3A",
  ]);
});

test("nach dem Neuladen ist die Lösung zu und der Stand noch da", () => {
  const reload = (state: DjGameState) => parseDjGame(JSON.stringify(state));
  const secret = run(createDjGame(["A", "B"], hits), { type: "takeDevice" });

  assert.equal(reload(secret)?.phase, "handover");
  assert.deepEqual(reload(secret)?.queue[0], secret.queue[0]);

  const held = run(secret, { type: "musicPlays", now: 1000, djHolds: true });
  assert.equal(reload(held)?.phase, "handover");

  const guessing = run(secret, { type: "musicPlays", now: 1000, djHolds: false });
  assert.deepEqual(reload(guessing), guessing);
  assert.equal(guessing.guessUntil, 31000);

  assert.equal(parseDjGame("kaputt"), null);
  assert.equal(parseDjGame("{}"), null);
  assert.equal(reload({ ...guessing, queue: [] }), null);
});

test("Namen sind eindeutig und werden sicher gelesen", () => {
  assert.equal(isNameTaken(["Anna"], "anna"), true);
  assert.equal(isNameTaken(["Anna"], "Ann"), false);
  assert.deepEqual(parseNames('["A",1,"","B"]'), ["A", "B"]);
  assert.deepEqual(parseNames("{}"), []);
});

const videos = readData<SongVideo[]>("youtube-videos");

test("jedes Video gehört zu einem bekannten Song", () => {
  const findVideo = createVideoFinder(videos);
  const found = new Set([...hits, ...numberOnes].map(findVideo));

  for (const video of videos) {
    assert.match(video.videoId, /^[\w-]{11}$/);
    assert.equal(typeof video.showsYear, "boolean");
    assert.ok(found.has(video), `${video.title}, ${video.artist}`);
  }
});

test("Videos werden trotz anderer Schreibweise gefunden, der Player startet nicht selbst", () => {
  const video = { title: "Take On Me", artist: "a-ha", videoId: "abc", showsYear: false };
  const findVideo = createVideoFinder([video]);

  assert.equal(findVideo({ title: "Take on me", artist: "A-ha" }), video);
  assert.equal(findVideo({ title: "Take On Me", artist: "Andere" }), undefined);
  assert.match(youtubeEmbedUrl("abc"), /^https:\/\/www\.youtube-nocookie\.com\/embed\/abc/);
  assert.doesNotMatch(youtubeEmbedUrl("abc"), /autoplay/);
});

test("«Jahr raten» hat genug Videos, deren Titel kein Jahr verrät", () => {
  const findVideo = createVideoFinder(videos);
  const playable = numberOnes.filter((song) => findVideo(song)?.showsYear === false);

  assert.ok(playable.length >= 30, `nur ${playable.length}`);
});
