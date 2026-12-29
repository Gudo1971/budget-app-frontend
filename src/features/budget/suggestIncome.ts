/**
 * Median income of the last three months with income before `month` ("YYYY-MM"),
 * so a single unusual month does not skew the suggestion.
 */
export function suggestIncome(
  transactions: { date: string; amount: number }[],
  month: string,
) {
  const perMonth = new Map<string, number>();
  for (const { date, amount } of transactions) {
    const key = date.slice(0, 7);
    if (amount > 0 && key < month) {
      perMonth.set(key, (perMonth.get(key) ?? 0) + amount);
    }
  }

  const totals = [...perMonth.keys()]
    .sort()
    .slice(-3)
    .map((key) => perMonth.get(key)!)
    .sort((a, b) => a - b);
  if (totals.length === 0) return null;

  const middle = Math.floor(totals.length / 2);
  const median =
    totals.length % 2 ? totals[middle] : (totals[middle - 1] + totals[middle]) / 2;
  return Number(median.toFixed(2));
}
