type AnswerButtonProps = {
  text: string;
  onClick: () => void;
  disabled?: boolean;
  isCorrect?: boolean;
  isWrong?: boolean;
};

export default function AnswerButton({
  text,
  onClick,
  disabled = false,
  isCorrect = false,
  isWrong = false,
}: AnswerButtonProps) {
  let colorClass = "bg-slate-800 hover:bg-purple-700";

  if (isCorrect) {
    colorClass = "bg-green-600";
  }

  if (isWrong) {
    colorClass = "bg-red-600";
  }

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`rounded-2xl p-5 text-left transition ${colorClass}`}
    >
      {text}
    </button>
  );
}