import { t } from "@/lib/i18n";
import { setYouTubeConsent } from "@/lib/useYouTubeConsent";
import PrivacyLinks from "./PrivacyLinks";

const buttonClass = "min-h-11 px-4 py-1 text-left leading-tight font-bold tablet:text-xl";

/** Fragt einmal, bevor der erste Player lädt. */
export default function ConsentBox() {
  return (
    <div className="flex flex-col gap-2 bg-ink-soft p-3 text-paper tablet:gap-4 tablet:p-6">
      <p className="text-sm leading-snug tablet:text-xl">{t.youtube.consent}</p>
      <PrivacyLinks />
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setYouTubeConsent("granted")}
          className={`bg-lime text-ink ${buttonClass}`}
        >
          {t.youtube.accept}
        </button>
        <button
          type="button"
          onClick={() => setYouTubeConsent("declined")}
          className={`bg-paper text-ink ${buttonClass}`}
        >
          {t.youtube.decline}
        </button>
      </div>
    </div>
  );
}
