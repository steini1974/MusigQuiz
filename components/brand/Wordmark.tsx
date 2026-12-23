/** Logo A: Der Name wird Buchstabe für Buchstabe enger. */
const letters = [
  ["B", 150],
  ["E", 138],
  ["A", 124],
  ["T", 110],
  ["R", 96],
  ["U", 82],
  ["S", 68],
  ["H", 54],
] as const;

export default function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span
      role="img"
      aria-label="BeatRush"
      className={`block font-display leading-[0.8] font-black whitespace-nowrap ${className}`}
    >
      {letters.map(([letter, width]) => (
        <span key={letter} style={{ fontStretch: `${width}%` }}>
          {letter}
        </span>
      ))}
    </span>
  );
}
