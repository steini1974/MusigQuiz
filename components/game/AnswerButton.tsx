import { t } from "@/lib/i18n";

type AnswerButtonProps = {
  text: string;
  onClick: () => void;
  disabled: boolean;
  /** `null`, solange die Frage offen ist oder die Antwort keine Rolle spielt. */
  mark: "correct" | "missed" | "wrong" | null;
};

const colors = {
  correct: "bg-ink text-lime",
  missed: "bg-lime text-ink",
  wrong: "bg-ground text-ink",
};

export default function AnswerButton({
  text,
  onClick,
  disabled,
  mark,
}: AnswerButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`flex min-h-14 w-full short:min-h-12 short:py-1 short:text-base tablet:min-h-20 tablet:px-6 tablet:text-2xl wide:tablet:min-h-18 wide:tablet:text-[1.35rem] items-center justify-between gap-3 px-4 py-2 text-left text-lg leading-tight font-bold ${
        mark ? colors[mark] : "bg-paper text-ink"
      }`}
    >
      <span>{text}</span>
      {mark && (
        <span className="shrink-0 text-base tablet:text-lg">
          {mark === "wrong" ? t.game.markSelected : t.game.markCorrect}
        </span>
      )}
    </button>
  );
}
