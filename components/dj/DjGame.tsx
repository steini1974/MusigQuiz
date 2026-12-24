"use client";

import { useEffect, useReducer, type ReactNode } from "react";
import GameBar from "@/components/game/GameBar";
import TapGuard from "@/components/game/TapGuard";
import {
  actionClass,
  gameScreenClass,
  panelClass,
  panelHeadingClass,
} from "@/components/game/styles";
import AbortButton from "@/components/players/AbortButton";
import Ranking from "@/components/players/Ranking";
import { findVideo } from "@/data";
import type { OwnTracks } from "@/lib/collection/useOwnTracks";
import { currentDj, djGameReducer, totalTurns, type DjGameState } from "@/lib/dj/game";
import { t } from "@/lib/i18n";
import { useYouTubeConsent } from "@/lib/useYouTubeConsent";
import Awards from "./Awards";
import GuessClock from "./GuessClock";
import SecretActions from "./SecretActions";
import SongPanel from "./SongPanel";
import SongTitle from "./SongTitle";

const nameClass =
  "font-display text-5xl leading-none font-black break-words [font-stretch:62%] short:text-4xl tablet:text-8xl wide:short:text-4xl";

export default function DjGame({
  initialState,
  tracks,
  onChange,
  onRestart,
  onLeave,
}: {
  initialState: DjGameState;
  tracks: OwnTracks;
  onChange: (state: DjGameState) => void;
  onRestart: () => void;
  onLeave: () => void;
}) {
  const [state, dispatch] = useReducer(djGameReducer, initialState);
  const { phase, players, turn, awards, djHolds } = state;
  const consent = useYouTubeConsent();

  useEffect(() => onChange(state), [state, onChange]);

  if (phase === "finished") {
    return (
      <TapGuard screen={phase}>
        <Ranking state={state} onRestart={onRestart} onLeave={onLeave} />
      </TapGuard>
    );
  }

  const song = state.queue[0];
  const dj = currentDj(state);
  const djName = players[dj];
  const total = totalTurns(players.length);
  const video = findVideo(song);

  const ownUrl = tracks.urlOf(song);
  // Der Song läuft in BeatRush, niemand muss die App verlassen.
  const hasPlayer =
    ownUrl !== undefined || (video !== undefined && consent === "granted");

  const songPanel = (
    <SongPanel
      djName={djName}
      song={song}
      video={video}
      ownUrl={ownUrl}
      onOwnError={() => tracks.drop(song)}
      showsPlayer={
        ownUrl !== undefined || (video !== undefined && consent !== "declined")
      }
      guessUntil={phase === "guessing" ? state.guessUntil : null}
    />
  );

  const screens: Record<typeof phase, { panel: ReactNode; actions: ReactNode }> = {
    handover: {
      panel: (
        <>
          <h1 className={nameClass}>{t.dj.handover(djName)}</h1>
          <p className="text-lg font-semibold tablet:text-2xl">
            {t.dj.handoverHint(djName)}
          </p>
        </>
      ),
      actions: (
        <>
          <button
            type="button"
            onClick={() => dispatch({ type: "takeDevice" })}
            className={actionClass}
          >
            {t.dj.takeDevice(djName)}
          </button>
          {turn > 0 && <Standings state={state} />}
          <AbortButton onAbort={onLeave} />
        </>
      ),
    },
    secret: {
      panel: songPanel,
      actions: (
        <SecretActions
          key={`${song.title} ${song.artist}`}
          song={song}
          videoId={video?.videoId}
          hasPlayer={hasPlayer}
          isOwn={ownUrl !== undefined}
          onOtherSong={() => dispatch({ type: "otherSong" })}
          onMusicPlays={() =>
            dispatch({ type: "musicPlays", now: Date.now(), djHolds: hasPlayer })
          }
          onAlreadyHeard={() => dispatch({ type: "reveal" })}
        />
      ),
    },
    guessing: {
      panel: djHolds ? songPanel : <GuessClock until={state.guessUntil} />,
      actions: (
        <button
          type="button"
          onClick={() => dispatch({ type: "reveal" })}
          className={actionClass}
        >
          {t.dj.reveal}
        </button>
      ),
    },
    reveal: {
      panel: (
        <>
          <h1 className={panelHeadingClass}>{t.dj.who(djName)}</h1>
          <SongTitle song={song} />
        </>
      ),
      actions: (
        <>
          <Awards
            players={players}
            dj={dj}
            awards={awards}
            onToggle={(category, player) =>
              dispatch({ type: "toggleAward", category, player })
            }
          />
          <button
            type="button"
            onClick={() => dispatch({ type: "next" })}
            className={actionClass}
          >
            {turn === total - 1 ? t.dj.ranking : t.dj.next}
          </button>
        </>
      ),
    },
  };
  const { panel, actions } = screens[phase];

  return (
    <TapGuard screen={`${turn} ${phase}`}>
      <div className="min-h-svh bg-ground">
        <main className={gameScreenClass}>
          <GameBar progress={t.dj.song(turn + 1, total)} />
          <section className={panelClass}>{panel}</section>
          <div className="flex flex-col gap-3 short:gap-2 tablet:gap-5 wide:justify-center">
            {actions}
          </div>
        </main>
      </div>
    </TapGuard>
  );
}

function Standings({ state }: { state: DjGameState }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 font-bold tablet:text-xl">
      {state.players.map((name, player) => (
        <li key={name}>
          {name} {state.scores[player]}
        </li>
      ))}
    </ul>
  );
}
