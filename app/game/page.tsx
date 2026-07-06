"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

type Question = {
  song: string;
  options: string[];
  correct: string;
};

const questions: Question[] = [
  {
    song: "🎵 Hier läuft jetzt ein Schnipsel von Billie Jean",
    options: ["Billie Jean", "Take On Me", "Africa", "Sweet Dreams"],
    correct: "Billie Jean",
  },
  {
    song: "🎵 Hier läuft jetzt ein Schnipsel von Take On Me",
    options: ["Billie Jean", "Take On Me", "Like a Virgin", "Eye of the Tiger"],
    correct: "Take On Me",
  },
  {
    song: "🎵 Hier läuft jetzt ein Schnipsel von Africa",
    options: ["Africa", "Girls Just Want to Have Fun", "Blue Monday", "Wonderwall"],
    correct: "Africa",
  },
  {
    song: "🎵 Hier läuft jetzt ein Schnipsel von Sweet Dreams",
    options: ["Sweet Dreams", "Mr Brightside", "Blinding Lights", "Thriller"],
    correct: "Sweet Dreams",
  },
];

export default function GamePage() {
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [message, setMessage] = useState("Wähle die richtige Antwort so schnell wie möglich.");

  const question = questions[index];

  const shuffledOptions = useMemo(() => {
    return [...question.options].sort(() => Math.random() - 0.5);
  }, [index]);

  function handleAnswer(option: string) {
    if (selected) return;

    setSelected(option);

    if (option === question.correct) {
      setScore((s) => s + 100);
      setMessage("Richtig! +100 Punkte");
    } else {
      setMessage(`Falsch. Richtig wäre: ${question.correct}`);
    }
  }

  function nextQuestion() {
    setSelected(null);
    setMessage("Wähle die richtige Antwort so schnell wie möglich.");
    setIndex((i) => (i + 1) % questions.length);
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white p-6 flex items-center justify-center">
      <div className="w-full max-w-xl">
        <div className="mb-6 flex items-center justify-between">
          <Link href="/" className="text-sm text-purple-300 hover:text-purple-200">
            ← Zurück
          </Link>

          <div className="text-sm text-gray-400">Punkte: {score}</div>
        </div>

        <div className="rounded-3xl bg-white/10 border border-white/10 backdrop-blur-xl p-8 shadow-2xl">
          <p className="text-purple-300 font-bold">80's Hits</p>
          <h1 className="text-3xl font-black mt-2">Frage {index + 1} von 10</h1>

          <div className="mt-8 rounded-3xl bg-black/20 p-10 text-center">
            <div className="text-6xl mb-6">🎧</div>
            <p className="text-gray-300 text-lg">{question.song}</p>
          </div>

          <div className="grid gap-4 mt-8">
            {shuffledOptions.map((option) => (
              <button
                key={option}
                onClick={() => handleAnswer(option)}
                className={`rounded-2xl p-5 text-left transition ${
                  selected === option
                    ? option === question.correct
                      ? "bg-green-600"
                      : "bg-red-600"
                    : "bg-slate-800 hover:bg-purple-700"
                }`}
              >
                {option}
              </button>
            ))}
          </div>

          <div className="mt-6 rounded-2xl bg-black/20 p-4 text-center text-gray-300">
            {message}
          </div>

          <button
            onClick={nextQuestion}
            className="mt-6 w-full rounded-2xl bg-purple-600 py-4 text-xl font-bold hover:bg-purple-500 transition"
          >
            Nächste Frage
          </button>
        </div>
      </div>
    </main>
  );
}