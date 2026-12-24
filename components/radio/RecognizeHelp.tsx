import { t } from "@/lib/i18n";

/** Erklärt die Songerkennung des iPhones. BeatRush hört selbst nicht mit. */
export default function RecognizeHelp() {
  return (
    <details className="bg-paper px-4 tablet:px-6">
      <summary className="min-h-12 cursor-pointer py-3 font-bold tablet:text-xl">
        {t.radio.help}
      </summary>
      <ol className="flex list-decimal flex-col gap-1 pb-4 pl-5 leading-snug tablet:text-xl">
        {t.radio.helpSteps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
    </details>
  );
}
