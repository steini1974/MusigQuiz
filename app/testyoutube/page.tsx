"use client";

import { useState } from "react";

export default function TestYoutube() {
  const [src, setSrc] = useState<string | null>(null);

  function startVideo() {
    setSrc(
      "https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1&playsinline=1&controls=1&rel=0"
    );
  }

  return (
    <main className="min-h-screen bg-black flex items-center justify-center p-8">
      <div className="w-full max-w-4xl">
        <button
          onClick={startVideo}
          className="mb-6 rounded-2xl bg-purple-600 px-6 py-3 font-bold text-white"
        >
          Video starten
        </button>

        <div className="aspect-video w-full overflow-hidden rounded-2xl bg-black">
          {src ? (
            <iframe
              width="100%"
              height="100%"
              src={src}
              title="YouTube Test"
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
              className="h-full w-full"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-gray-300">
              Klick auf den Button, dann sollte das Video mit Ton laden.
            </div>
          )}
        </div>
      </div>
    </main>
  );
}