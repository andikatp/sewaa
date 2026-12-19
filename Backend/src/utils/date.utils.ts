export function toUtcDateOnly(date: string | Date): Date {
  const parsed = new Date(date);
  return new Date(Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), parsed.getUTCDate()));
}

export function addUtcDays(date: Date, days: number): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() + days));
}

export function getStayDates(checkInDate: Date, duration: number): Date[] {
  return Array.from({ length: duration }, (_, i) => addUtcDays(checkInDate, i));
}

const WIB_OFFSET_MS = 7 * 60 * 60 * 1000;

export function toWibDateOnly(date: string | Date): Date {
  const shifted = new Date(new Date(date).getTime() + WIB_OFFSET_MS);
  return new Date(Date.UTC(shifted.getUTCFullYear(), shifted.getUTCMonth(), shifted.getUTCDate()));
}
