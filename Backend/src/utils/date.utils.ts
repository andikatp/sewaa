export function toUtcDateOnly(date: string | Date): Date {
    const parsed = new Date(date);
    return new Date(
        Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), parsed.getUTCDate())
    );
}


export function addUtcDays(date: Date, days: number): Date {
    return new Date(
        Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() + days)
    );
}

export function getStayDates(checkInDate: Date, duration: number): Date[] {
    return Array.from({ length: duration }, (_, i) => addUtcDays(checkInDate, i));
}