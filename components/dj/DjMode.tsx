"use client";

import { useState } from "react";
import TapGuard from "@/components/game/TapGuard";
import PlayerSetup from "@/components/players/PlayerSetup";
import { findVideo, hits } from "@/data";
import {
  pickGameSongs,
  useOwnTracks,
  type OwnTracks,
} from "@/lib/collection/useOwnTracks";
import { DJ_MAX_PLAYERS, DJ_MIN_PLAYERS } from "@/lib/config";
import {
  createDjGame,
  parseDjGame,
  totalTurns,
  turnsPerPlayer,
  type DjGameState,
} from "@/lib/dj/game";
import { t } from "@/lib/i18n";
import { parseNames } from "@/lib/players";
import { readStorage, removeStorage, writeStorage } from "@/lib/storage";
import DjGame from "./DjGame";

const GAME_KEY = "beatrush.dj";
const NAMES_KEY = "beatrush.dj.names";

function saveGame(game: DjGameState) {
  writeStorage(GAME_KEY, JSON.stringify(game));
}

export default function DjMode() {
  const tracks = useOwnTracks(hits);

  return tracks ? <DjTable tracks={tracks} /> : <div className="min-h-svh" />;
}

/** Wechselt zwischen der Eingabe der Namen und dem laufenden Spiel. */
function DjTable({ tracks }: { tracks: OwnTracks }) {
  const [names, setNames] = useState(() =>
    parseNames(readStorage(NAMES_KEY), DJ_MAX_PLAYERS),
  );
  const [game, setGame] = useState(() => parseDjGame(readStorage(GAME_KEY)));
  const [round, setRound] = useState(0);

  function start(players: string[]) {
    writeStorage(NAMES_KEY, JSON.stringify(players));
    setNames(players);
    setGame(createDjGame(players, pickGameSongs(hits, tracks, findVideo)));
    setRound(round + 1);
  }

  function leave() {
    removeStorage(GAME_KEY);
    setGame(null);
  }

  if (!game) {
    return (
      <TapGuard screen="setup">
        <PlayerSetup
          title={t.dj.title}
          intro={`${t.dj.intro} ${t.dj.private}`}
          min={DJ_MIN_PLAYERS}
          max={DJ_MAX_PLAYERS}
          status={(count) =>
            count < DJ_MIN_PLAYERS
              ? t.dj.needPlayers
              : t.dj.plan(totalTurns(count), turnsPerPlayer(count))
          }
          initialNames={names}
          onStart={start}
        />
      </TapGuard>
    );
  }

  return (
    <DjGame
      key={round}
      initialState={game}
      tracks={tracks}
      onChange={saveGame}
      onRestart={() => start(game.players)}
      onLeave={leave}
    />
  );
}
