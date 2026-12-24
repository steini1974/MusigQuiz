import type { Metadata } from "next";
import RadioQuiz from "@/components/radio/RadioQuiz";

export const metadata: Metadata = { title: "Radio-Quiz · BeatRush" };

export default function RadioPage() {
  return <RadioQuiz />;
}
