"use client";

import { useEffect, useReducer, type ReactNode } from "react";
import SongTitle from "@/components/dj/SongTitle";
import GameBar from "@/components/game/GameBar";
import TapGuard from "@/components/game/TapGuard";
import {
  actionClass,
  gameScreenClass,
  linkButtonClass,
  panelClass,
  panelHeadingClass,
  secondaryActionClass,
} from "@/components/game/styles";
import AbortButton from "@/components/players/AbortButton";
import Ranking from "@/components/players/Ranking";
import { t } from "@/lib/i18n";
import { radioReducer, radioYearPoints, type RadioState } from "@/lib/radio/game";
import Knowers from "./Knowers";
import RadioClock from "./RadioClock";
import RecognizeHelp from "./RecognizeHelp";
import SongSearch from "./SongSearch";
import YearGrid from "./YearGrid";
import YearGuesses from "./YearGuesses";

/**
 * Das Radio läuft auf einem anderen Gerät. BeatRush spielt nichts ab und hört
 * nicht mit, es zählt nur die Zeit und die Punkte.
 */
export default function RadioGame({
  initialState,
  onChange,
  onRestart,
  onLeave,
}: {
  initialState: RadioState;
  onChange: (state: RadioState) => void;
  onRestart: () => void;
  onLeave: () => void;
}) {
  const [state, dispatch] = useReducer(radioReducer, initialState);
  const { players, scores, phase, turn, length, guesses, song, year } = state;

  // Der Weg ins Kontrollzentrum kann die Seite beenden. Darum jeden Schritt speichern.
  useEffect(() => onChange(state), [state, onChange]);

  if (phase === "finished") {
    return (
      <TapGuard screen={phase}>
        <Ranking state={state} onRestart={onRestart} onLeave={onLeave} />
      </TapGuard>
    );
  }

  const skip = (
    <button
      type="button"
      onClick={() => dispatch({ type: "skip" })}
      className={secondaryActionClass}
    >
      {t.radio.ad}
    </button>
  );

  const otherSong = (
    <button
      type="button"
      onClick={() => dispatch({ type: "search" })}
      className={`self-start ${linkButtonClass}`}
    >
      {t.radio.otherSong}
    </button>
  );

  const screens: Record<typeof phase, { panel: ReactNode; actions: ReactNode }> = {
    waiting: {
      panel: (
        <>
          <h1 className={panelHeadingClass}>{t.radio.wait}</h1>
          <ul className="flex flex-col gap-1 text-xl font-bold tablet:text-3xl">
            {players.map((name, player) => (
              <li key={name} className="flex justify-between gap-4">
                <span className="min-w-0 truncate">{name}</span>
                <span className="shrink-0">{t.players.points(scores[player])}</span>
              </li>
            ))}
          </ul>
          <p className="leading-tight font-semibold tablet:text-2xl">
            {t.radio.waitHint}
          </p>
        </>
      ),
      actions: (
        <>
          <button
            type="button"
            onClick={() => dispatch({ type: "songPlays", now: Date.now() })}
            className={actionClass}
          >
            {t.radio.songPlays}
          </button>
          <AbortButton onAbort={onLeave} />
        </>
      ),
    },
    guessing: {
      panel: <RadioClock until={state.guessUntil} />,
      actions: (
        <>
          <YearGuesses
            players={players}
            guesses={guesses}
            onGuess={(player, year) => dispatch({ type: "guess", player, year })}
          />
          <button
            type="button"
            onClick={() => dispatch({ type: "search" })}
            className={actionClass}
          >
            {t.radio.reveal}
          </button>
          {skip}
        </>
      ),
    },
    searching: {
      panel: (
        <>
          <h1 className={panelHeadingClass}>{t.radio.search}</h1>
          <p className="text-lg leading-snug font-semibold tablet:text-3xl">
            {t.radio.searchHint}
          </p>
        </>
      ),
      actions: (
        <>
          <SongSearch onChoose={(chosen) => dispatch({ type: "choose", song: chosen })} />
          {skip}
          <RecognizeHelp />
        </>
      ),
    },
    dating: {
      panel: (
        <>
          <div>
            <h1 className={panelHeadingClass}>{t.radio.unknown}</h1>
            <p className="mt-1 text-lg leading-snug font-semibold tablet:text-3xl">
              {t.radio.whichYear}
            </p>
          </div>
          {otherSong}
        </>
      ),
      actions: (
        <>
          <YearGrid onChoose={(chosen) => dispatch({ type: "date", year: chosen })} />
          <button
            type="button"
            onClick={() => dispatch({ type: "date", year: null })}
            className={secondaryActionClass}
          >
            {t.radio.nobodyKnows}
          </button>
        </>
      ),
    },
    reveal: {
      panel: (
        <>
          {song ? (
            <SongTitle song={song} />
          ) : (
            <div>
              <h1 className={panelHeadingClass}>{t.radio.unknown}</h1>
              <p className="mt-1 leading-tight font-semibold tablet:text-2xl">
                {year === null ? t.radio.unknownHint : t.radio.fromYear(year)}
              </p>
            </div>
          )}
          {year !== null && (
            <ul className="flex flex-col gap-1 font-bold tablet:text-2xl">
              {players.map((name, player) => {
                const points = radioYearPoints(state, player);

                return (
                  <li key={name} className="flex justify-between gap-4">
                    <span className="min-w-0 truncate">{name}</span>
                    <span className={`shrink-0 ${points > 0 ? "text-lime" : ""}`}>
                      {t.radio.yearPoints(guesses[player], points)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
          {otherSong}
        </>
      ),
      actions: (
        <>
          <Knowers
            players={players}
            knew={state.knew}
            onToggle={(category, player) =>
              dispatch({ type: "toggleKnew", category, player })
            }
          />
          <button
            type="button"
            onClick={() => dispatch({ type: "next" })}
            className={actionClass}
          >
            {turn === length - 1 ? t.radio.ranking : t.radio.next}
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
          <GameBar progress={t.radio.song(turn + 1, length)} />
          <section className={panelClass}>{panel}</section>
          <div className="flex flex-col gap-3 short:gap-2 tablet:gap-5 wide:justify-center">
            {actions}
          </div>
        </main>
      </div>
    </TapGuard>
  );
}
