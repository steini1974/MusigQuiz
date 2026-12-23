import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { ALL_GENRES, HIGHSCORE_SIZE, QUESTIONS_PER_ROUND } from "../lib/config.ts";
import { createGame, gameReducer, type GameState } from "../lib/game.ts";
import { addEntry, cleanName, parseEntries, qualifies } from "../lib/highscore.ts";
import { buildRound, resolveGenre } from "../lib/round.ts";
import { MAX_POINTS, pointsFor } from "../lib/score.ts";
import type { HighscoreEntry, Song } from "../types/index.ts";

function makeSongs(genre: string, count: number): Song[] {
  return Array.from({ length: count }, (_, number) => ({
    id: `${genre}-${number}`,
    title: `${genre} ${number}`,
    composer: "Test",
    genre,
    file: `/audio/${genre}-${number}.mp3`,
    durationSeconds: 12,
    rights: "",
  }));
}

const songs = [...makeSongs("a", 12), ...makeSongs("b", 8), ...makeSongs("c", 2)];

test("eine Runde hat keine doppelten Songs und vier verschiedene Antworten", () => {
  const round = buildRound(songs, ALL_GENRES);

  assert.equal(round.length, QUESTIONS_PER_ROUND);
  assert.equal(new Set(round.map((question) => question.id)).size, round.length);

  for (const question of round) {
    assert.equal(new Set(question.answers).size, 4);
    assert.ok(question.answers.includes(question.correctAnswer));
  }
});

test("ein kleines Genre ergibt eine kürzere Runde mit Antworten aus dem Genre", () => {
  const round = buildRound(songs, "b");

  assert.equal(round.length, 8);
  assert.ok(round.every((q) => q.answers.every((answer) => answer.startsWith("b "))));
});

test("fehlen falsche Antworten im Genre, füllen andere Genres auf", () => {
  for (const question of buildRound(songs, "c")) {
    assert.equal(new Set(question.answers).size, 4);
  }
});

test("gleiche Titel stehen nie doppelt zur Wahl", () => {
  const twins = [...songs, { ...songs[0], id: "zwilling" }];

  for (const question of buildRound(twins, "a")) {
    assert.equal(new Set(question.answers).size, question.answers.length);
  }
});

test("unbekannte Genres fallen auf alle zurück", () => {
  assert.equal(resolveGenre(songs, "a"), "a");
  assert.equal(resolveGenre(songs, "gibt-es-nicht"), ALL_GENRES);
  assert.equal(resolveGenre(songs, undefined), ALL_GENRES);
});

test("schnellere Antworten geben mehr Punkte", () => {
  assert.equal(pointsFor(999, 10), MAX_POINTS);
  assert.ok(pointsFor(8, 10) > pointsFor(3, 10));
  assert.equal(pointsFor(0, 10), 50);
  assert.equal(pointsFor(-1, 10), 50);
});

function start(state: GameState) {
  return gameReducer(gameReducer(state, { type: "load" }), { type: "play" });
}

function answer(state: GameState, correct: boolean, remainingSeconds = 10) {
  const question = state.questions[state.index];
  const choice = correct
    ? question.correctAnswer
    : question.answers.find((option) => option !== question.correctAnswer)!;

  return gameReducer(state, { type: "answer", answer: choice, remainingSeconds });
}

test("eine ganze Runde endet mit dem Ergebnis", () => {
  let state = createGame(buildRound(songs, ALL_GENRES));

  for (let number = 0; number < QUESTIONS_PER_ROUND; number++) {
    state = gameReducer(answer(start(state), number !== 0), { type: "next" });
  }

  assert.equal(state.phase, "finished");
  assert.equal(state.correctCount, QUESTIONS_PER_ROUND - 1);
  assert.equal(state.score, (QUESTIONS_PER_ROUND - 1) * MAX_POINTS);
});

test("ohne Ton und nach der Antwort zählt kein Tipp", () => {
  const fresh = createGame(buildRound(songs, ALL_GENRES));
  assert.equal(answer(fresh, true), fresh);

  const answered = answer(start(fresh), true);
  assert.equal(answer(answered, true), answered);
  assert.equal(gameReducer(start(fresh), { type: "next" }).index, 0);
});

test("nach Ablauf der Zeit gibt es nur die Grundpunkte", () => {
  const playing = start(createGame(buildRound(songs, ALL_GENRES)));
  const late = gameReducer(playing, { type: "timeUp" });

  assert.equal(answer(late, true, 10).points, 50);
});

test("ein defekter Ausschnitt lässt sich wiederholen oder überspringen", () => {
  const loading = gameReducer(createGame(buildRound(songs, ALL_GENRES)), { type: "load" });
  const failed = gameReducer(loading, { type: "mediaFailed" });

  assert.equal(failed.phase, "ready");
  assert.equal(start(failed).phase, "playing");
  assert.equal(gameReducer(failed, { type: "next" }).index, 1);
});

function entry(name: string, score: number): HighscoreEntry {
  return { name, score, genre: ALL_GENRES, playedAt: "2026-01-01T00:00:00.000Z" };
}

test("der Highscore bleibt sortiert und begrenzt", () => {
  let entries: HighscoreEntry[] = [];
  for (const score of [100, 500, 300, 200, 400, 600]) {
    entries = addEntry(entries, entry(`${score}`, score));
  }

  assert.deepEqual(entries.map((e) => e.score), [600, 500, 400, 300, 200]);
  assert.equal(entries.length, HIGHSCORE_SIZE);
  assert.equal(qualifies(entries, 200), false);
  assert.equal(qualifies(entries, 201), true);
  assert.equal(qualifies([], 0), false);
});

test("kaputte gespeicherte Daten werden ignoriert", () => {
  assert.deepEqual(parseEntries(null), []);
  assert.deepEqual(parseEntries("kein json"), []);
  assert.deepEqual(parseEntries('{"a":1}'), []);
  assert.deepEqual(parseEntries('[null,{"name":1}]'), []);
  assert.equal(parseEntries(JSON.stringify([entry("Test", 10)])).length, 1);
  assert.equal(cleanName("  Anna   Lena  "), "Anna Lena");
});

test("der Katalog ist vollständig und verrät keine Lösung", () => {
  const catalog: Song[] = JSON.parse(readFileSync("data/songs.json", "utf8"));

  assert.equal(new Set(catalog.map((song) => song.id)).size, catalog.length);
  assert.equal(
    new Set(catalog.map((song) => `${song.genre} ${song.title}`)).size,
    catalog.length
  );

  for (const song of catalog) {
    assert.ok(existsSync(`public${song.file}`), `${song.file} fehlt`);
    assert.match(song.file, /^\/audio\/[tr]\d+\.mp3$/);
    assert.ok(song.composer && song.rights && song.durationSeconds > 0, song.id);
  }
});

test("Remixe spielen nur in ihrem eigenen Genre", () => {
  const withRemix = [...songs, ...makeSongs("synthpop", 6)];

  for (let run = 0; run < 20; run++) {
    const round = buildRound(withRemix, ALL_GENRES);
    assert.ok(round.every((question) => !question.id.startsWith("synthpop")));
  }
  assert.equal(buildRound(withRemix, "synthpop").length, 6);
});
