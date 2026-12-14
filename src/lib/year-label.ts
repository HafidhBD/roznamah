/** The year a 12-month calendar covers, e.g. "2027", or "2027–2028" when it starts after January. */
export function calendarYearLabel(startMonth: string): string {
  const [y, m] = startMonth.split('-').map(Number);
  return m === 1 ? String(y) : `${y}–${y + 1}`;
}
