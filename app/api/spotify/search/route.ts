import { NextResponse } from "next/server";
import { searchSpotifyPreviews } from "@/lib/spotify";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const q = url.searchParams.get("q");

  if (!q) {
    return NextResponse.json({ error: "Missing q" }, { status: 400 });
  }

    try {
    const tracks = await searchSpotifyPreviews(q, 10);

    console.log("Spotify Tracks:");
    console.dir(tracks, { depth: null });

    return NextResponse.json({ tracks });
    } catch (error) {
    console.error(error);

    return NextResponse.json(
        { error: "Spotify search failed" },
        { status: 500 }
    );
    }
}