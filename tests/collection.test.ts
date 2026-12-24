import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  chooseInfo,
  cleanTitle,
  findHit,
  guessFromName,
  identify,
  normalize,
  sameSong,
} from "../lib/collection/match.ts";
import {
  buildOwnRound,
  isLongEnough,
  isPlayable,
  pickSongs,
  snippetOf,
} from "../lib/collection/round.ts";
import { matchOwnSongs, mixSongs } from "../lib/collection/tracks.ts";
import { createTimeline } from "../lib/timeline.ts";
import type { Hit, OwnSong } from "../types/index.ts";

const hits: Hit[] = JSON.parse(readFileSync("data/hits-80er.json", "utf8"));

/** Wie data/knownHits.ts. */
const readList = (name: string): Hit[] =>
  JSON.parse(readFileSync(`data/${name}.json`, "utf8"));
const known = [
  ...hits,
  ...readList("jahr-raten").filter((song) => !findHit(song, hits)),
  ...readList("weitere-hits"),
];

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

test("Nachgespieltes und unklare Titel sind kein Treffer", () => {
  const hello = { title: "Hello", artist: "" };
  assert.equal(findHit({ ...hello, year: null }, hits), null);
  assert.equal(findHit({ ...hello, year: 1989 }, hits), null);
  assert.ok(findHit({ title: "Take On Me", artist: "", year: null }, hits));
  assert.ok(findHit({ ...hello, year: 1984 }, hits));
  assert.equal(findHit({ ...hello, year: 1976 }, hits), null);
  assert.equal(findHit({ ...hello, year: 2015 }, hits), null);
  assert.equal(
    findHit(chooseInfo({ ...hello, year: 2015 }, "Hello.mp3", hits), hits),
    null,
  );

  const imitations = [
    { title: "Take On Me", artist: "a-ha Tribute Band" },
    { title: "Take On Me", artist: "as made famous by a-ha" },
    { title: "Take On Me (Karaoke Version)", artist: "a-ha" },
    { title: "Take On Me - Instrumental Version", artist: "a-ha" },
    { title: "a-ha - Take On Me", artist: "Karaoke Stars" },
  ];
  for (const { title, artist } of imitations) {
    const info = chooseInfo({ title, artist, year: null }, "a-ha - Take On Me.mp3", hits);
    const stored = identify(info, hits);
    assert.equal(stored.isEighties, false, title);
    // Auch nach dem Speichern darf daraus kein Treffer werden.
    assert.equal(findHit(stored, hits), null, title);
  }

  const axel = { title: "Axel F (Instrumental)", artist: "Harold Faltermeyer" };
  assert.ok(findHit(chooseInfo({ ...axel, year: null }, "x.mp3", known), known));
});

test("die Listen zum Erkennen sind sauber und finden jeden ihrer Hits", () => {
  for (const hit of known) {
    assert.ok(hit.year >= 1980 && hit.year <= 1989, hit.title);
    assert.equal(findHit(hit, known), hit, hit.title);
  }
  // Mehrdeutige Titel brauchen einen Interpreten.
  for (const title of ["Heart", "Change", "Cherish", "Freedom", "Self Control", "Jump"]) {
    assert.equal(findHit({ title, artist: "", year: null }, known), null, title);
  }
  const cherish = { title: "Cherish", artist: "Madonna", year: null };
  assert.equal(findHit(cherish, known)?.year, 1989);
  assert.equal(findHit({ ...cherish, artist: "The Association" }, known), null);
});

test("Dateinamen liefern Titel und Interpret in beiden Reihenfolgen", () => {
  assert.equal(guessFromName("03 - a-ha - Take On Me", hits).title, "Take On Me");
  assert.equal(guessFromName("Take On Me - a-ha", hits).title, "Take On Me");
  assert.deepEqual(guessFromName("Track_07", hits), {
    title: "Track 07",
    artist: "",
    year: null,
  });
  assert.equal(guessFromName("99 Luftballons", hits).title, "99 Luftballons");
  assert.equal(guessFromName("07 Take On Me", hits).title, "Take On Me");
});

test("doppelte Songs werden erkannt", () => {
  assert.ok(sameSong(own("Lied", "The Band"), own("lied", "Band")));
  assert.ok(!sameSong(own("Lied", "Band"), own("Lied", "Andere")));
  assert.ok(sameSong(own("Lied (2009 Remaster)"), own("Lied")));
  assert.ok(!sameSong(own("Lied (Part I)"), own("Lied (Part II)")));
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

test("eigene Dateien finden ihren Song in der Liste und kommen zuerst dran", () => {
  const numberOnes: Hit[] = JSON.parse(readFileSync("data/jahr-raten.json", "utf8"));
  const songs = [
    own("The Final Countdown (2009 Remaster)", "EUROPE", { id: "a", year: 2009 }),
    own("The Final Countdown", "Europe", { id: "b" }),
    own("Unbekannt", "Niemand"),
  ];
  const matches = matchOwnSongs(numberOnes, songs);

  assert.deepEqual([...matches.keys()], ["The Final Countdown, Europe"]);
  assert.equal(matches.get("The Final Countdown, Europe")?.id, "a");

  const mixed = mixSongs(
    numberOnes,
    ({ title }) => title === "The Final Countdown",
    ({ year }) => year < 1985,
  );
  assert.equal(mixed[0].title, "The Final Countdown");
  assert.ok(mixed.slice(1).every(({ year }) => year < 1985));
  // Der eigene Song wird gespielt und liegt nicht schon auf dem Zeitstrahl.
  assert.equal(createTimeline(mixed).queue[0].title, "The Final Countdown");
});

test("Aufnahmen mit unsauberen Angaben werden erkannt", () => {
  const none = { title: "", artist: "", year: null };
  const cases: [Partial<OwnSong>, string][] = [
    [{ title: "A-HA - TAKE ON ME" }, "aufnahme.mp3"],
    [{ title: "a-ha - Take On Me", artist: "Radio Beispiel", year: 2026 }, "x.mp3"],
    [{ title: "07 Take On Me", artist: "a-ha" }, "x.mp3"],
    [{ title: "Titel 7", artist: "Radio Beispiel" }, "0007_a-ha_-_Take_On_Me.mp3"],
    [{}, "012 - TAKE ON ME - A-HA.mp3"],
    [{}, "a-ha-take on me.mp3"],
    [{}, "2026-12-24 18.05 a-ha - Take On Me.mp3"],
  ];

  for (const [tags, fileName] of cases) {
    const info = chooseInfo({ ...none, ...tags }, fileName, hits);
    assert.equal(findHit(info, hits)?.title, "Take On Me", fileName);
  }

  // Eine Coverversion mit klarem Interpreten bleibt sie selbst.
  const cover = { title: "Take On Me", artist: "Weezer", year: 2019 };
  assert.deepEqual(chooseInfo(cover, "Take On Me.mp3", hits), cover);
  assert.deepEqual(chooseInfo(none, "05 Band - Lied.mp3", hits), {
    title: "Lied",
    artist: "Band",
    year: null,
  });
});

test("kurze Dateien spielen nicht von selbst mit", () => {
  assert.deepEqual([0, 30, 60, 200].map(isLongEnough), [true, false, true, true]);
  const jingle = own("Take On Me", "a-ha", { included: false, durationSeconds: 30 });
  assert.equal(matchOwnSongs(hits, [jingle]).size, 0);
});
