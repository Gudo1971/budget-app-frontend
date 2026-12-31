export function hasValidDecimals(value: number): boolean {
  return Number.isInteger(Number((value * 100).toFixed(6)));
}
