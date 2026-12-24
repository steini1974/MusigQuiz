# BeatRush

Musikquiz fürs Handy: Melodie hören, schnell antworten, Punkte sammeln.

Live: https://musig-quiz.vercel.app

## Entwickeln

```bash
npm install
npm run dev     # http://localhost:3000
npm test        # Spiellogik
npm run lint
npm run build
```

Es braucht keine Zugangsdaten und keine externen Dienste.

## Wo ändere ich was?

| Was | Wo |
| --- | --- |
| Farben und Schriften | `app/globals.css`, `app/layout.tsx` |
| Logo und App-Symbol | `components/brand/`, `public/icons/`, `app/*icon*` |
| Texte (Deutsch, Englisch) | `messages/` |
| Fragen pro Runde, Hördauer, Punkte | `lib/config.ts` |
| Melodien | `data/songs.json`, Tondateien in `public/audio/` |

## Eigene 80er-Songs

Unter «Meine 80er» wählt man Musikdateien vom Gerät. Sie liegen nur im Speicher des Browsers (IndexedDB) und werden nie übertragen. Der Code dazu liegt in `lib/collection/` und `components/collection/`. Die Listen in `data/knownHits.ts` helfen beim Erkennen der Songs, auch bei Aufnahmen mit unsauberen Angaben. Warum es keine eingebauten Hits gibt, steht in [docs/80er-entscheid.md](docs/80er-entscheid.md).

## Weitere 80er-Spiele

| Spiel | Seite | Code | Daten |
| --- | --- | --- | --- |
| Jahr raten | `/jahr-raten` | `lib/yearRound.ts`, `components/year/` | `data/jahr-raten.json` |
| Original raten | `/original` | `lib/originalRound.ts`, `components/original/` | `data/original-raten.json` |
| Titel raten | `/titel-raten` | `lib/titleGame.ts`, `lib/youtubeApi.ts`, `components/title/` | `data/youtube-videos.json` |
| Zeitstrahl | `/zeitstrahl` | `lib/timeline.ts`, `components/timeline/` | `data/jahr-raten.json` |
| Emoji-80er | `/emoji-80er` | `lib/emojiRound.ts`, `components/emoji/` | `data/emoji-80er.json` |
| DJ-Modus | `/dj` | `lib/dj/`, `components/dj/` | `data/hits-80er.json` |
| Radio-Quiz | `/radio-quiz` | `lib/radio/`, `components/radio/` | `data/hits-80er.json`, `data/jahr-raten.json` |

«Jahr raten», «Zeitstrahl» und der DJ-Modus spielen einen Song aus «Meine 80er», wenn er dort liegt (`lib/collection/useOwnTracks.ts`, `components/song/OwnPlayer.tsx`). Eigene Songs kommen zuerst dran und brauchen keine Zustimmung.

Sonst liefert den Ton ein eingebetteter YouTube-Player (`components/youtube/`). Er lädt erst nach einer Zustimmung, die auf dem Gerät bleibt und unter `/datenschutz` widerrufen werden kann. Die Videos stehen in `data/youtube-videos.json`. Ohne Video oder ohne Zustimmung bleibt ein Link auf YouTube. Das Skript der IFrame Player API steuert ihn (`components/youtube/useYouTubePlayer.ts`). Das iPhone gibt Ton nur frei, wenn der Player schon geladen ist und der Start direkt aus einem Tipp kommt. Darum behält jedes Spiel denselben Player und wechselt das Video mit `flushSync` noch im Tipp. Regeln für den Player: [docs/youtube-player.md](docs/youtube-player.md).

Beim Radio-Quiz läuft das Radio auf einem anderen Gerät. BeatRush spielt nichts ab, hört nicht mit und nennt keinen Sender. Den Song erkennt das iPhone selbst, gesucht wird er danach in unseren Listen. Es zählt das Jahr aus `data/knownHits.ts`. Dort kommen die Songs aus `data/weitere-hits.json` dazu. Sie dienen nur dem Erkennen, auch in «Meine 80er», und kommen in keiner Frage vor. Ihre Jahre sind ungefähr und nicht einzeln nachgeschlagen.

«Jahr raten», das Radio-Quiz und der DJ-Modus speichern jeden Schritt auf dem Gerät, damit der Wechsel zu YouTube den Stand nicht löscht. Weitere Ideen: [docs/weitere-ideen.md](docs/weitere-ideen.md).

## Neue Melodie

1. Tondatei mit neutralem Namen nach `public/audio/` legen, zum Beispiel `t41.mp3`.
2. Eintrag in `data/songs.json` ergänzen, mit Schutzstatus im Feld `rights`.

Ein neues Genre erscheint automatisch in der Auswahl. Sein Name gehört in `messages/`.
Nur Aufnahmen verwenden, deren Rechte geklärt sind. Die Seite «Musik & Rechte» entsteht aus denselben Daten.

Mehr zum Aufbau steht in [docs/architecture.md](docs/architecture.md).
