import { YEARS } from "@/lib/config";

/** Alle Jahre der 80er zum Antippen. */
export default function YearGrid({
  chosen = null,
  isDisabled = false,
  onChoose,
}: {
  chosen?: number | null;
  isDisabled?: boolean;
  onChoose: (year: number) => void;
}) {
  return (
    <div className="grid grid-cols-5 gap-2 tablet:gap-3">
      {YEARS.map((year) => (
        <button
          key={year}
          type="button"
          disabled={isDisabled}
          aria-pressed={year === chosen}
          onClick={() => onChoose(year)}
          className={`min-h-14 text-lg font-bold tabular-nums disabled:opacity-40 short:min-h-11 tablet:min-h-18 tablet:text-2xl ${
            year === chosen ? "bg-ink text-lime" : "bg-paper"
          }`}
        >
          {year}
        </button>
      ))}
    </div>
  );
}
