import type { Metadata } from "next";
import TimelineGame from "@/components/timeline/TimelineGame";

export const metadata: Metadata = { title: "Zeitstrahl · BeatRush" };

export default function Page() {
  return <TimelineGame />;
}
