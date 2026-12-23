export function shuffle<T>(items: readonly T[], random = Math.random): T[] {
  const result = [...items];

  for (let current = result.length - 1; current > 0; current--) {
    const other = Math.floor(random() * (current + 1));
    [result[current], result[other]] = [result[other], result[current]];
  }

  return result;
}
