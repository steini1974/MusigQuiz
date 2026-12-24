"use client";

import { useState } from "react";
import TapGuard from "@/components/game/TapGuard";
import PlayerSetup from "@/components/players/PlayerSetup";
import { RADIO_LENGTHS, RADIO_MAX_PLAYERS } from "@/lib/config";
import { t } from "@/lib/i18n";
import { parseNames } from "@/lib/players";
import { createRadioGame, parseRadioGame, type RadioState } from "@/lib/radio/game";
import { readStorage, removeStorage, writeStorage } from "@/lib/storage";
import { useHydrated } from "@/lib/useHydrated";
import RadioGame from "./RadioGame";
import RecognizeHelp from "./RecognizeHelp";

const GAME_KEY = "beatrush.radio";
const NAMES_KEY = "beatrush.radio.names";

function saveGame(game: RadioState) {
  writeStorage(GAME_KEY, JSON.stringify(game));
}

export default function RadioQuiz() {
  return useHydrated() ? <RadioTable /> : <div className="min-h-svh" />;
}

/** Wechselt zwischen der Eingabe der Namen und dem laufenden Spiel. */
function RadioTable() {
  const [names, setNames] = useState(() =>
    parseNames(readStorage(NAMES_KEY), RADIO_MAX_PLAYERS),
  );
  const [length, setLength] = useState(RADIO_LENGTHS[0]);
  const [game, setGame] = useState(() => parseRadioGame(readStorage(GAME_KEY)));
  const [round, setRound] = useState(0);

  function start(players: string[], songs: number) {
    writeStorage(NAMES_KEY, JSON.stringify(players));
    setNames(players);
    setGame(createRadioGame(players, songs));
    setRound(round + 1);
  }

  function leave() {
    removeStorage(GAME_KEY);
    setGame(null);
  }

  if (game) {
    return (
      <RadioGame
        key={round}
        initialState={game}
        onChange={saveGame}
        onRestart={() => start(game.players, game.length)}
        onLeave={leave}
      />
    );
  }

  return (
    <TapGuard screen="setup">
      <PlayerSetup
        title={t.radio.title}
        intro={t.radio.intro}
        min={1}
        max={RADIO_MAX_PLAYERS}
        status={(count) => (count === 0 ? t.radio.needPlayers : t.radio.plan(count))}
        initialNames={names}
        onStart={(players) => start(players, length)}
      >
        <fieldset>
          <legend className="mb-1 font-bold tablet:text-xl">{t.radio.length}</legend>
          <div className="grid grid-cols-2 gap-2">
            {RADIO_LENGTHS.map((songs) => (
              <button
                key={songs}
                type="button"
                aria-pressed={songs === length}
                onClick={() => setLength(songs)}
                className={`min-h-12 font-bold tablet:min-h-16 tablet:text-2xl ${
                  songs === length ? "bg-ink text-lime" : "bg-paper"
                }`}
              >
                {t.radio.songs(songs)}
              </button>
            ))}
          </div>
        </fieldset>
        <RecognizeHelp />
      </PlayerSetup>
    </TapGuard>
  );
}
