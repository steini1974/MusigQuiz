"use client";

import { t } from "@/lib/i18n";
import { setYouTubeConsent, useYouTubeConsent } from "@/lib/useYouTubeConsent";

/** Zeigt den Stand der Zustimmung und lässt sie widerrufen. */
export default function ConsentSetting() {
  const consent = useYouTubeConsent();

  return (
    <div className="flex flex-col items-start gap-2">
      <p role="status" className="font-bold">
        {t.privacy.consent[consent]}
      </p>
      {consent === "granted" && (
        <button
          type="button"
          onClick={() => setYouTubeConsent("unknown")}
          className="min-h-12 bg-ink px-5 font-bold text-paper"
        >
          {t.privacy.revoke}
        </button>
      )}
    </div>
  );
}
