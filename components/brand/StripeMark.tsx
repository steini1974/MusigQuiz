/** Logo B: Ein B aus sieben Tonspuren. Dieselbe Form wie das App-Symbol. */
const stripes = [
  [16, 0, 60],
  [26, 14, 23],
  [63, 14, 26],
  [26, 28, 23],
  [63, 28, 26],
  [0, 42, 81],
  [26, 56, 23],
  [69, 56, 29],
  [26, 70, 23],
  [69, 70, 29],
  [8, 84, 79],
] as const;

/** Mit `rush` schiessen die drei langen Streifen nach links aus dem Bild. */
export default function StripeMark({
  className = "",
  rush = false,
}: {
  className?: string;
  rush?: boolean;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 98 95.5"
      fill="currentColor"
      className={`overflow-visible ${className}`}
    >
      {stripes.map(([x, y, width]) => {
        const shift = rush && x < 20 ? 400 : 0;

        return (
          <rect
            key={`${x}-${y}`}
            x={x - shift}
            y={y}
            width={width + shift}
            height={11.5}
          />
        );
      })}
    </svg>
  );
}
