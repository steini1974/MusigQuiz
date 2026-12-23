/** Ein Emoji ist je nach Gerät bis zu 1,35-mal so breit wie die Schriftgrösse. */
const EMOJI_WIDTH = 1.35;

function countEmojis(text: string): number {
  return [...new Intl.Segmenter().segment(text)].length;
}

/** Zeigt alle Emojis in einer Zeile, so gross wie der Platz erlaubt. */
export default function EmojiRow({ emoji }: { emoji: string }) {
  const share = 100 / (countEmojis(emoji) * EMOJI_WIDTH);

  return (
    <div className="w-full [--size:5rem] [container-type:inline-size] short:[--size:4rem] tablet:[--size:8rem] wide:[--size:min(8rem,28svh)]">
      <p
        className="text-center leading-tight whitespace-nowrap"
        style={{ fontSize: `min(var(--size), ${share.toFixed(2)}cqw)` }}
      >
        {emoji}
      </p>
    </div>
  );
}
