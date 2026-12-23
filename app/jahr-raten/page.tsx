import type { Metadata } from "next";
import YearGame from "@/components/year/YearGame";

export const metadata: Metadata = { title: "Jahr raten · BeatRush" };

export default function YearPage() {
  return <YearGame />;
}
