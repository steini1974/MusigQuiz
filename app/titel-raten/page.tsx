import type { Metadata } from "next";
import TitleGame from "@/components/title/TitleGame";

export const metadata: Metadata = { title: "Titel raten · BeatRush" };

export default function Page() {
  return <TitleGame />;
}
