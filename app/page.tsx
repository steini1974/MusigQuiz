import StartScreen from "@/components/home/StartScreen";
import { songs } from "@/data";
import { ALL_GENRES } from "@/lib/config";
import { sortGenres } from "@/lib/i18n";
import { listGenres } from "@/lib/round";

export default function Home() {
  return <StartScreen genres={[ALL_GENRES, ...sortGenres(listGenres(songs))]} />;
}
