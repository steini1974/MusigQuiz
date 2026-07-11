"use client";

export default function TestYoutube() {
  return (
    <main className="min-h-screen bg-black flex items-center justify-center p-8">

      <iframe
        width="900"
        height="500"
        src="https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1&mute=1&playsinline=1"
        title="YouTube"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />

    </main>
  );
}