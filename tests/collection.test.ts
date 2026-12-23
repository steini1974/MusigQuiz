import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  cleanTitle,
  findHit,
  guessFromFileName,
  identify,
  normalize,
  sameSong,
} from "../lib/collection/match.ts";
import {
  buildOwnRound,
  isPlayable,
  pickSongs,
  snippetOf,
} from "../lib/collection/round.ts";
import type { Hit, OwnSong } from "../types/index.ts";

const hits: Hit[] = JSON.parse(readFileSync("data/hits-80er.json", "utf8"));

function own(title: string, artist = "Band", more: Partial<OwnSong> = {}): OwnSong {
  return {
    id: title,
    title,
    artist,
    year: 1985,
    durationSeconds: 200,
    included: true,
    ...more,
  };
}

test("Zusätze von Neuauflagen verschwinden, echte Titelteile bleiben", () => {
  assert.equal(cleanTitle("Take On Me (2015 Remaster)"), "Take On Me");
  assert.equal(cleanTitle("Take On Me - 2015 Remastered"), "Take On Me");
  assert.equal(cleanTitle("Take On Me [Single Version]"), "Take On Me");
  assert.equal(
    cleanTitle("Sweet Dreams (Are Made of This)"),
    "Sweet Dreams (Are Made of This)",
  );
  assert.equal(cleanTitle("(Live)"), "(Live)");
});

test("der Vergleich übersieht Schreibweisen", () => {
  assert.equal(normalize("The Näme & Co."), normalize("name and co"));
  assert.equal(normalize("Don’t Stop"), normalize("Dont stop"));
});

test("Hits werden trotz falschem Jahr als 80er erkannt", () => {
  const result = identify(
    { title: "take on me (2015 Remaster)", artist: "A-Ha", year: 2015 },
    hits,
  );

  assert.equal(result.isEighties, true);
  assert.equal(result.title, "Take On Me");
  assert.ok(result.year !== null && result.year < 1990);
});

test("ohne Treffer entscheidet das Jahr", () => {
  const info = { title: "Unbekannt", artist: "Niemand" };

  assert.equal(identify({ ...info, year: 1980 }, hits).isEighties, true);
  assert.equal(identify({ ...info, year: 1989 }, hits).isEighties, true);
  assert.equal(identify({ ...info, year: 1990 }, hits).isEighties, false);
  assert.equal(identify({ ...info, year: null }, hits).isEighties, false);
});

test("ein gleicher Titel eines anderen Interpreten ist kein Treffer", () => {
  assert.equal(
    findHit({ title: "Take On Me", artist: "Coverband", year: null }, hits),
    null,
  );
});

test("Dateinamen liefern Titel und Interpret in beiden Reihenfolgen", () => {
  assert.equal(guessFromFileName("03 - a-ha - Take On Me.mp3", hits).title, "Take On Me");
  assert.equal(guessFromFileName("Take On Me - a-ha.m4a", hits).title, "Take On Me");
  assert.deepEqual(guessFromFileName("Track_07.mp3", hits), {
    title: "Track 07",
    artist: "",
    year: null,
  });
  assert.equal(guessFromFileName("99 Luftballons.mp3", hits).title, "99 Luftballons");
  assert.equal(guessFromFileName("07 Take On Me.mp3", hits).title, "Take On Me");
});

test("doppelte Songs werden erkannt", () => {
  assert.ok(sameSong(own("Lied", "The Band"), own("lied", "Band")));
  assert.ok(!sameSong(own("Lied", "Band"), own("Lied", "Andere")));
});

test("eine Runde geht ab einem Song und verrät die Lösung nicht", () => {
  const songs = [own("Eins")];
  const [question] = buildOwnRound(songs, new Map([["Eins", "blob:1"]]), songs, hits);

  assert.equal(new Set(question.answers).size, 4);
  assert.ok(question.answers.includes("Eins, Band"));
  assert.deepEqual(question.media, {
    type: "audio",
    url: "blob:1",
    startSeconds: 60,
    durationSeconds: 10,
  });
});

test("nur zugelassene Songs mit vollen Angaben spielen mit, höchstens zehn", () => {
  const songs = Array.from({ length: 15 }, (_, number) => own(`Lied ${number}`));

  assert.equal(pickSongs(songs).length, 10);
  assert.equal(isPlayable(own("x", "")), false);
  assert.equal(isPlayable(own("x", "Band", { included: false })), false);
});

test("der Ausschnitt passt auch bei kurzen Dateien", () => {
  assert.deepEqual(snippetOf(200), { startSeconds: 60, durationSeconds: 10 });
  assert.deepEqual(snippetOf(12), { startSeconds: 2, durationSeconds: 10 });
  assert.deepEqual(snippetOf(4), { startSeconds: 0, durationSeconds: 4 });
  assert.deepEqual(snippetOf(0), { startSeconds: 0, durationSeconds: 10 });
});
