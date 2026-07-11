"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import AnswerButton from "@/components/quiz/AnswerButton";
import AudioPlayer from "@/components/audio/AudioPlayer";

type YouTubeQuestion = {
  videoId: string;
  startSeconds: number;
  endSeconds: number;
  muted: boolean;
};

type Question = {
  prompt: string;
  options: string[];
  correct: string;
  searchQuery?: string;
  youtube?: YouTubeQuestion;
};

type SpotifyApiResponse = {
  tracks?: Array<{
    id: string;
    title: string;
    artist: string;
    previewUrl: string | null;
    spotifyUrl: string;
    imageUrl: string | null;
  }>;
};

const questions: Question[] = [
  {
    prompt: "Welcher Song gehört zu diesem Musikvideo?",
    options: ["Never Gonna Give You Up", "Take On Me", "Beat It", "Africa"],
    correct: "Never Gonna Give You Up",
    youtube: {
      videoId: "dQw4w9WgXcQ",
      startSeconds: 0,
      endSeconds: 7,
      muted: true,
    },
  },
  {
    prompt: "Welcher Song wird gespielt?",
    searchQuery: "Billie Jean Michael Jackson",
    options: ["Billie Jean", "Take On Me", "Africa", "Sweet Dreams"],
    correct: "Billie Jean",
  },
  {
    prompt: "Welcher Song wird gespielt?",
    searchQuery: "Take On Me a-ha",
    options: ["Billie Jean", "Take On Me", "Like a Virgin", "Eye of the Tiger"],
    correct: "Take On Me",
  },
  {
    prompt: "Welcher Song wird gespielt?",
    searchQuery: "Africa Toto",
    options: ["Africa", "Girls Just Want to Have Fun", "Blue Monday", "Wonderwall"],
    correct: "Africa",
  },
];

function shuffleOptions(options: string[]) {
  const shuffled = [...options];

  for (let currentIndex = shuffled.length - 1; currentIndex > 0; currentIndex--) {
    const randomIndex = Math.floor(Math.random() * (currentIndex + 1));

    [shuffled[currentIndex], shuffled[randomIndex]] = [
      shuffled[randomIndex],
      shuffled[currentIndex],
    ];
  }

  return shuffled;
}

export default function GamePage() {
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [videoStarted, setVideoStarted] = useState(false);

  const [message, setMessage] = useState(
    "Starte den Ausschnitt und wähle die richtige Antwort."
  );

  const [audioSrc, setAudioSrc] = useState("/audio/test.mp3");
  const [isAudioLoading, setIsAudioLoading] = useState(false);

  /*
   * Wichtig:
   * Beim ersten Rendern verwenden Server und Browser dieselbe Reihenfolge.
   * Deshalb entsteht kein Hydration-Fehler durch Math.random().
   */
  const [shuffledOptions, setShuffledOptions] = useState<string[]>([
    ...questions[0].options,
  ]);

  const question = questions[index];

  useEffect(() => {
    let cancelled = false;

    if (question.youtube || !question.searchQuery) {
      setIsAudioLoading(false);
      return;
    }

    async function loadSpotifyPreview() {
      setIsAudioLoading(true);
      setAudioSrc("/audio/test.mp3");

      try {
        const response = await fetch(
          `/api/spotify/search?q=${encodeURIComponent(
            question.searchQuery ?? ""
          )}`
        );

        if (!response.ok) {
          throw new Error("Spotify-Suche fehlgeschlagen.");
        }

        const data = (await response.json()) as SpotifyApiResponse;

        const trackWithPreview = data.tracks?.find(
          (track) => track.previewUrl !== null
        );

        if (!cancelled) {
          setAudioSrc(trackWithPreview?.previewUrl ?? "/audio/test.mp3");
        }
      } catch (error) {
        console.error("Audio konnte nicht geladen werden:", error);

        if (!cancelled) {
          setAudioSrc("/audio/test.mp3");
        }
      } finally {
        if (!cancelled) {
          setIsAudioLoading(false);
        }
      }
    }

    loadSpotifyPreview();

    return () => {
      cancelled = true;
    };
  }, [question.searchQuery, question.youtube]);

  useEffect(() => {
    setShuffledOptions(shuffleOptions(question.options));
  }, [question.options, index]);

  function handleAnswer(option: string) {
    if (selected !== null) {
      return;
    }

    setSelected(option);

    if (option === question.correct) {
      setScore((currentScore) => currentScore + 100);
      setMessage("Richtig! +100 Punkte");
    } else {
      setMessage(`Falsch. Richtig wäre: ${question.correct}`);
    }
  }

  function nextQuestion() {
    const nextIndex = (index + 1) % questions.length;
    const nextQuestionData = questions[nextIndex];

    setSelected(null);
    setVideoStarted(false);
    setMessage("Starte den Ausschnitt und wähle die richtige Antwort.");

    setShuffledOptions(shuffleOptions(nextQuestionData.options));
    setIndex(nextIndex);
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 p-6 text-white">
      <div className="w-full max-w-xl">
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/"
            className="text-sm text-purple-300 transition hover:text-purple-200"
          >
            ← Zurück
          </Link>

          <div className="text-sm text-gray-400">Punkte: {score}</div>
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/10 p-8 shadow-2xl backdrop-blur-xl">
          <p className="font-bold text-purple-300">Music & Video Challenge</p>

          <h1 className="mt-2 text-3xl font-black">
            Frage {index + 1} von {questions.length}
          </h1>

          <div className="mt-8">
          {question.youtube ? (
            <div>
              {!videoStarted ? (
                <button
                  type="button"
                  onClick={() => setVideoStarted(true)}
                  className="w-full rounded-2xl bg-purple-600 py-4 text-xl font-bold transition hover:bg-purple-500"
                >
                  Video starten
                </button>
              ) : (
                <div className="overflow-hidden rounded-2xl border border-white/10 bg-black">
                  <iframe
                    width="100%"
                    height="420"
                    src={`https://www.youtube.com/embed/${question.youtube.videoId}?autoplay=1&mute=1&playsinline=1&controls=1&rel=0`}
                    title="YouTube Quiz"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="block w-full"
                  />
                </div>
              )}
            </div>
          ) : (
            <div>
              {isAudioLoading && (
                <p className="mb-3 text-sm text-gray-400">Musik wird geladen ...</p>
              )}

              <AudioPlayer
                key={`${index}-${audioSrc}`}
                src={audioSrc}
                autoStopAfterSeconds={5}
              />

              {audioSrc === "/audio/test.mp3" && !isAudioLoading && (
                <p className="mt-3 text-xs text-amber-300">
                  Für diesen Song ist kein Spotify-Preview verfügbar. Die lokale Testdatei wird verwendet.
                </p>
              )}
            </div>
          )}
          </div>

          <div className="mt-4 rounded-2xl bg-black/20 p-4 text-center text-lg text-gray-200">
            {question.prompt}
          </div>

          <div className="mt-8 grid gap-4">
            {shuffledOptions.map((option) => (
              <AnswerButton
                key={option}
                text={option}
                onClick={() => handleAnswer(option)}
                disabled={selected !== null}
                isCorrect={selected !== null && option === question.correct}
                isWrong={selected === option && option !== question.correct}
              />
            ))}
          </div>

          <div className="mt-6 rounded-2xl bg-black/20 p-4 text-center text-gray-300">
            {message}
          </div>

          <button
            type="button"
            onClick={nextQuestion}
            className="mt-6 w-full rounded-2xl bg-purple-600 py-4 text-xl font-bold transition hover:bg-purple-500"
          >
            Nächste Frage
          </button>
        </div>
      </div>
    </main>
  );
}