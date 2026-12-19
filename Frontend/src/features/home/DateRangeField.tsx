import { useState, type ReactNode } from "react";
import type { DateRange } from "react-day-picker";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

type Props = {
  range?: DateRange;
  onChange: (r?: DateRange) => void;
  icon: ReactNode;
};

const short = (d?: Date) =>
  d?.toLocaleDateString("id-ID", { day: "numeric", month: "short" }) ?? "";

function DateRangeField({ range, onChange, icon }: Props) {
  const [open, setOpen] = useState(false);

  const label = range?.from
    ? `${short(range.from)}${range.to ? ` — ${short(range.to)}` : ""}`
    : "Pilih tanggal";

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        onClick={() => setOpen(true)}
        className="h-auto w-full justify-start gap-3 rounded-none px-4 py-3 font-normal">
        {icon}
        <span
          className={range?.from ? "text-foreground" : "text-muted-foreground"}>
          {label}
        </span>
      </Button>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="bottom" className="items-center rounded-t-2xl">
          <SheetHeader className="w-full">
            <SheetTitle>Pilih tanggal</SheetTitle>
            <SheetDescription className="sr-only">
              Pilih tanggal check-in dan check-out
            </SheetDescription>
          </SheetHeader>
          <Calendar
            mode="range"
            selected={range}
            onSelect={onChange}
            disabled={{ before: new Date() }}
            min={2}
          />
          <SheetFooter className="w-full flex-row justify-end">
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                onChange(undefined);
                setOpen(false);
              }}>
              Hapus
            </Button>
            <Button type="button" onClick={() => setOpen(false)}>
              Terapkan
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </>
  );
}

export default DateRangeField;
