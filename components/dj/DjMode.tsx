"use client";

import { useState } from "react";
import TapGuard from "@/components/game/TapGuard";
import { findVideo, hits } from "@/data";
import { createDjGame, parseDjGame, parseNames, type DjGameState } from "@/lib/dj/game";
import { readStorage, removeStorage, writeStorage } from "@/lib/storage";
import { useHydrated } from "@/lib/useHydrated";
import { readYouTubeConsent } from "@/lib/useYouTubeConsent";
import DjGame from "./DjGame";
import DjSetup from "./DjSetup";

const GAME_KEY = "beatrush.dj";
const NAMES_KEY = "beatrush.dj.names";

function saveGame(game: DjGameState) {
  writeStorage(GAME_KEY, JSON.stringify(game));
}

/** Nur wer den Player ablehnt, bekommt auch Songs ohne Video. */
function availableSongs() {
  return readYouTubeConsent() === "declined" ? hits : hits.filter(findVideo);
}

export default function DjMode() {
  return useHydrated() ? <DjTable /> : <div className="min-h-svh" />;
}

/** Wechselt zwischen der Eingabe der Namen und dem laufenden Spiel. */
function DjTable() {
  const [names, setNames] = useState(() => parseNames(readStorage(NAMES_KEY)));
  const [game, setGame] = useState(() => parseDjGame(readStorage(GAME_KEY)));
  const [round, setRound] = useState(0);

  function start(players: string[]) {
    writeStorage(NAMES_KEY, JSON.stringify(players));
    setNames(players);
    setGame(createDjGame(players, availableSongs()));
    setRound(round + 1);
  }

  function leave() {
    removeStorage(GAME_KEY);
    setGame(null);
  }

  if (!game) {
    return (
      <TapGuard screen="setup">
        <DjSetup initialNames={names} onStart={start} />
      </TapGuard>
    );
  }

  return (
    <DjGame
      key={round}
      initialState={game}
      onChange={saveGame}
      onRestart={() => start(game.players)}
      onLeave={leave}
    />
  );
}
