/** Auflösung mit Punkten. */
export default function Verdict({
  title,
  detail,
  points,
}: {
  title: string;
  detail: string;
  points: number;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <p className="leading-tight font-bold tablet:text-2xl">
        {title}
        <br />
        {detail}
      </p>
      <p
        className={`shrink-0 font-display text-5xl leading-none font-black whitespace-nowrap tablet:text-8xl ${
          points > 0 ? "text-lime" : "text-blush"
        }`}
      >
        +{points}
      </p>
    </div>
  );
}
