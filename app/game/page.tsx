import CatalogGame from "@/components/game/CatalogGame";
import { songs } from "@/data";
import { buildRound, resolveGenre } from "@/lib/round";

export default async function GamePage({ searchParams }: PageProps<"/game">) {
  const { genre: requested } = await searchParams;
  const genre = resolveGenre(songs, typeof requested === "string" ? requested : undefined);

  // Die Runde entsteht auf dem Server, damit Server und Browser dasselbe anzeigen.
  return <CatalogGame genre={genre} firstRound={buildRound(songs, genre)} />;
}
