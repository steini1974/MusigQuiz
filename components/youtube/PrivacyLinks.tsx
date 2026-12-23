import Link from "next/link";
import { t } from "@/lib/i18n";
import { GOOGLE_PRIVACY_URL, YOUTUBE_TERMS_URL } from "@/lib/youtube";

const linkClass =
  "inline-flex min-h-8 items-center text-sm font-semibold underline underline-offset-4 tablet:text-lg";

export default function PrivacyLinks({ showsOwn = true }: { showsOwn?: boolean }) {
  return (
    <p className="flex flex-wrap gap-x-4">
      <a href={YOUTUBE_TERMS_URL} target="_blank" rel="noopener" className={linkClass}>
        {t.youtube.terms}
      </a>
      <a href={GOOGLE_PRIVACY_URL} target="_blank" rel="noopener" className={linkClass}>
        {t.youtube.googlePrivacy}
      </a>
      {showsOwn && (
        <Link href="/datenschutz" className={linkClass}>
          {t.privacy.title}
        </Link>
      )}
    </p>
  );
}
