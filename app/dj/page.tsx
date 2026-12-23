import type { Metadata } from "next";
import DjMode from "@/components/dj/DjMode";

export const metadata: Metadata = { title: "DJ-Modus · BeatRush" };

export default function DjPage() {
  return <DjMode />;
}
