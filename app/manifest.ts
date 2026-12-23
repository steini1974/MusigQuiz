import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "BeatRush",
    short_name: "BeatRush",
    description: "Das Musikquiz: Erkenne Songs schneller als alle anderen.",
    lang: "de",
    start_url: "/",
    display: "standalone",
    background_color: "#ff5a3c",
    theme_color: "#ff5a3c",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
