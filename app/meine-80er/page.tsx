import type { Metadata } from "next";
import Collection from "@/components/collection/Collection";

export const metadata: Metadata = { title: "Meine 80er · BeatRush" };

export default function CollectionPage() {
  return <Collection />;
}
