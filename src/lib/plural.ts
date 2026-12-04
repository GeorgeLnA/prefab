/**
 * Ukrainian plural form for a count: 1 модель, 2–4 моделі, 5–20 моделей, 21 модель, 22 моделі…
 */
export function pluralUk(count: number, one: string, few: string, many: string): string {
  const n = Math.abs(Math.trunc(count));
  const lastTwo = n % 100;
  const last = n % 10;
  if (lastTwo >= 11 && lastTwo <= 14) return many;
  if (last === 1) return one;
  if (last >= 2 && last <= 4) return few;
  return many;
}

/** "1 модель", "3 моделі", "12 моделей". */
export const modelsCount = (count: number) => `${count} ${pluralUk(count, 'модель', 'моделі', 'моделей')}`;
