import Link from "next/link";

export default function Home() {
  const genres = [
    "80's Hits",
    "90's Hits",
    "2000er",
    "Rock",
    "Pop",
    "Dance",
  ];

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-900 text-white flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-3xl bg-white/10 backdrop-blur-xl border border-white/10 p-8 shadow-2xl">

        <h1 className="text-5xl font-black text-center">
          🎵 BeatRush
        </h1>

        <p className="text-center text-gray-300 mt-3">
          Erkenne Songs schneller als alle anderen.
        </p>

        <div className="mt-8">
          <label className="block mb-2 text-sm text-gray-300">
            Genre
          </label>

          <select
            className="w-full rounded-xl bg-slate-800 border border-slate-700 p-3"
            defaultValue="80's Hits"
          >
            {genres.map((genre) => (
              <option key={genre} value={genre}>
                {genre}
              </option>
            ))}
          </select>
        </div>

        <Link
          href="/game"
          className="mt-8 block w-full rounded-2xl bg-purple-600 py-4 text-center text-xl font-bold transition hover:bg-purple-500"
        >
          ▶ Spielen
        </Link>

        <div className="mt-8 rounded-2xl bg-black/20 p-5">
          <h2 className="mb-3 text-lg font-bold">Highscore</h2>

          <div className="flex justify-between text-gray-300">
            <span>Markus</span>
            <span>8450</span>
          </div>

          <div className="flex justify-between text-gray-300">
            <span>Lisa</span>
            <span>8200</span>
          </div>

          <div className="flex justify-between text-gray-300">
            <span>Tom</span>
            <span>7980</span>
          </div>
        </div>

      </div>
    </main>
  );
}