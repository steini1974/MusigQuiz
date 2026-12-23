import type { Metadata } from "next";
import Link from "next/link";
import ConsentSetting from "@/components/youtube/ConsentSetting";
import PrivacyLinks from "@/components/youtube/PrivacyLinks";
import { t } from "@/lib/i18n";

export const metadata: Metadata = { title: "Datenschutz · BeatRush" };

export default function PrivacyPage() {
  return (
    <main className="screen gap-4">
      <Link href="/" className="flex min-h-11 items-center self-start font-bold">
        {t.music.back}
      </Link>

      <h1 className="font-display text-4xl leading-tight tablet:text-6xl font-extrabold [font-stretch:75%]">
        {t.privacy.title}
      </h1>

      <p>{t.privacy.device}</p>
      <p>{t.privacy.youtube}</p>
      <PrivacyLinks showsOwn={false} />
      <ConsentSetting />
    </main>
  );
}
