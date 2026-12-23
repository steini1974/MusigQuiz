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
import { currentDj, djGameReducer, totalTurns, type DjGameState } from "@/lib/dj/game";
import { t } from "@/lib/i18n";
import type { Hit } from "@/types";
import AbortButton from "./AbortButton";
import Awards from "./Awards";
import GuessClock from "./GuessClock";
import Ranking from "./Ranking";
import SecretActions from "./SecretActions";

const nameClass =
  "font-display text-5xl leading-none font-black break-words [font-stretch:62%] short:text-4xl tablet:text-8xl wide:short:text-4xl";

function SongTitle({ song }: { song: Hit }) {
  return (
    <div>
      <p className="font-display text-4xl leading-none font-black [font-stretch:62%] hyphens-auto break-words short:text-3xl tablet:text-7xl wide:short:text-3xl">
        {song.title}
      </p>
      <p className="mt-2 text-lg leading-tight font-semibold tablet:text-3xl">
        {song.artist}, {song.year}
      </p>
    </div>
  );
}

export default function DjGame({
  initialState,
  onChange,
  onRestart,
  onLeave,
}: {
  initialState: DjGameState;
  onChange: (state: DjGameState) => void;
  onRestart: () => void;
  onLeave: () => void;
}) {
  const [state, dispatch] = useReducer(djGameReducer, initialState);
  const { phase, players, turn, awards } = state;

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
      panel: (
        <>
          <h1 className={panelHeadingClass}>{t.dj.secret(djName)}</h1>
          <SongTitle song={song} />
          <p className="font-semibold tablet:text-2xl">{t.dj.help}</p>
        </>
      ),
      actions: (
        <SecretActions
          key={`${song.title} ${song.artist}`}
          song={song}
          onOtherSong={() => dispatch({ type: "otherSong" })}
          onMusicPlays={() => dispatch({ type: "musicPlays", now: Date.now() })}
          onAlreadyHeard={() => dispatch({ type: "reveal" })}
        />
      ),
    },
    guessing: {
      panel: <GuessClock until={state.guessUntil} />,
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
