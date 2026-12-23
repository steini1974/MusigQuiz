import type { Metadata } from "next";
import OriginalGame from "@/components/original/OriginalGame";

export const metadata: Metadata = { title: "Original raten · BeatRush" };

export default function OriginalPage() {
  return <OriginalGame />;
}
