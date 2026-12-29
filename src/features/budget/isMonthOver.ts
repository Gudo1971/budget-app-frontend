/** True once the month ("YYYY-MM") lies entirely in the past. */
export function isMonthOver(month: string, now = new Date()) {
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  return month < currentMonth;
}
