# 🎵 BeatRush Architecture

Version: 1.0

---

# Vision

BeatRush ist eine Quiz-Engine.

Musik ist die erste Kategorie.

Die Architektur soll so aufgebaut sein, dass später weitere Kategorien wie Filme, Serien, Sport oder Allgemeinwissen ergänzt werden können, ohne die Quiz-Engine umzubauen.

---

# Grundprinzipien

## 1. Single Responsibility Principle

Jede Datei besitzt genau eine Verantwortung.

Beispiele:

- AnswerButton zeigt Antworten an.
- useSnippet spielt Audio und misst die Zeit.
- useSilentClock misst die Zeit bei Rätseln ohne Ton.
- Score berechnet Punkte.

Keine Komponente übernimmt mehrere Aufgaben.

---

## 2. Separation of Concerns

Wir trennen:

- Darstellung (UI)
- Spiellogik
- Daten
- externe Dienste

---

## 3. Erweiterbarkeit

Neue Medien oder Kategorien sollen ergänzt werden können, ohne bestehende Komponenten zu verändern.

---

# Domänenmodell

Player

↓

Game

↓

Round

↓

Question

↓

Media

↓

Answer

↓

Score

---

# Zentrale Objekte

## Player

Ein Benutzer der App.

## Game

Eine komplette Spielrunde.

Ein Game besteht aus mehreren Runden.

## Round

Eine einzelne Frage.

## Question

Die eigentliche Quizfrage.

Eine Frage besitzt genau ein Medium.

## Media

Das Medium einer Frage.

Media kann sein:

- Audio
- Video
- Bild
- Text

Nicht die Quelle ist wichtig, sondern der Medientyp.

---

# Provider

Media stammt später aus unterschiedlichen Quellen.

Beispiele:

- Local: eigene Einspielungen gemeinfreier Melodien
- Eigene Songs: Dateien, die auf dem Gerät bleiben

Warum keine anderen Quellen in Frage kommen, steht in [musik-und-rechte.md](musik-und-rechte.md) und [80er-entscheid.md](80er-entscheid.md).

Die Quiz-Engine kennt niemals den Provider.

---

# Projektstruktur

app/

Enthält ausschließlich Next.js-Seiten.

---

components/

Wiederverwendbare UI-Komponenten.

Keine Geschäftslogik.

---

data/

Katalog der Melodien.

Kann später durch Datenbank ersetzt werden.

---

lib/

Hilfsfunktionen.

Zum Beispiel:

- round (stellt Fragen zusammen)
- game (Ablauf einer Runde)
- untimed (Runde ohne Uhr, für Jahr raten und Original raten)
- titleGame (Titel raten) und timeline (Zeitstrahl)
- dj/game (Ablauf im DJ-Modus)
- score
- highscore
- i18n

---

messages/

Übersetzungen.

---

types/

Gemeinsame TypeScript-Typen.

---

public/

Bilder

Icons

Audio

Videos

---

docs/

Projekt-Dokumentation.

---

# Architekturregeln

GamePage kennt niemals Spotify.

GamePage kennt niemals YouTube.

GamePage kennt nur Questions.

Questions besitzen Media.

Media kennt den Provider.

---

# Entwicklungsprozess

Neue Funktion

↓

Architektur prüfen

↓

Implementieren

↓

Testen

↓

Commit

↓

Push

↓

Deployment

---

# Ziel

Eine wartbare, erweiterbare Quiz-Plattform.

Nicht nur eine Musik-App.