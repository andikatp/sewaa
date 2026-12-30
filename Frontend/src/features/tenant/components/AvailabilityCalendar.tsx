import { Calendar } from "@/components/ui/calendar";
import type { TenantPeakRate } from "../mock/types";

type Props = Readonly<{
  blockedDates: string[];
  peakRates: TenantPeakRate[];
}>;

function toDate(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function expandRange(start: string, end: string): string[] {
  const out: string[] = [];
  const cur = toDate(start);
  const last = toDate(end);
  while (cur <= last) {
    const y = cur.getFullYear();
    const m = String(cur.getMonth() + 1).padStart(2, "0");
    const d = String(cur.getDate()).padStart(2, "0");
    out.push(`${y}-${m}-${d}`);
    cur.setDate(cur.getDate() + 1);
  }
  return out;
}

export default function AvailabilityCalendar({
  blockedDates,
  peakRates,
}: Props) {
  const peakDates = peakRates.flatMap((r) =>
    expandRange(r.startDate, r.endDate),
  );

  return (
    <Calendar
      mode="single"
      defaultMonth={toDate("2024-12-01")}
      modifiers={{
        blocked: blockedDates.map(toDate),
        peak: peakDates.map(toDate),
      }}
      modifiersClassNames={{
        blocked: "bg-destructive/10 text-destructive line-through",
        peak: "bg-secondary/20 font-semibold",
      }}
    />
  );
}
