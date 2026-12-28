import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import type { DateRange } from "react-day-picker";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import DateRangeField from "./DateRangeField";
import GuestStepper from "./GuestStepper";
import PropertyCarousel from "./PropertyCarousel";

const HERO_IMAGE =
  "https://plus.unsplash.com/premium_photo-1687995672262-1ed45d6ed3d1?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D";
const DAY_MS = 86_400_000;

const icon = {
  className: "size-5 shrink-0 text-muted-foreground",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  viewBox: "0 0 24 24",
  "aria-hidden": true,
} as const;

const rowCls = "flex min-h-13 items-center gap-3 px-4 py-3";

const ymd = (d: Date) => d.toLocaleDateString("sv-SE");

function LandingPage() {
  const navigate = useNavigate();
  const [destination, setDestination] = useState("");
  const [range, setRange] = useState<DateRange>();
  const [guests, setGuests] = useState(1);
  const [error, setError] = useState("");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const from = range?.from;
    const to = range?.to;

    if (!from || !to) {
      setError("Pilih tanggal check-in dan check-out terlebih dahulu.");
      return;
    }

    const nights = Math.max(
      1,
      Math.round((to.getTime() - from.getTime()) / DAY_MS),
    );
    const q = new URLSearchParams({
      checkIn: ymd(from),
      checkOut: ymd(to),
      duration: String(nights),
      guests: String(guests),
    });

    if (destination.trim()) {
      q.set("city", destination.trim());
    }

    navigate(`/properties?${q}`);
  };

  return (
    <main>
      <section className="relative overflow-hidden px-4 pt-12 pb-10 text-center">
        <img
          src={HERO_IMAGE}
          alt=""
          aria-hidden="true"
          fetchPriority="high"
          className="absolute inset-0 size-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-linear-to-b from-black/70 via-black/50 to-black/80"
        />

        <div className="relative z-10">
          <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-white drop-shadow-sm">
            Cari spot <span className="text-secondary">healing</span> terbaikmu.
          </h1>

          <form onSubmit={submit} className="mt-6">
            <Card className="gap-0 overflow-hidden border-border/60 bg-card/95 py-0 text-left shadow-2xl backdrop-blur-md">
              <div className={rowCls}>
                <svg {...icon}>
                  <path d="M12 21c-4-4-7-7.2-7-11a7 7 0 1114 0c0 3.8-3 7-7 11z" />
                  <circle cx="12" cy="10" r="2.5" />
                </svg>
                <Input
                  type="text"
                  aria-label="Destinasi"
                  placeholder="Destinasi"
                  value={destination}
                  onChange={(e) => {
                    setDestination(e.target.value);
                    if (error) setError("");
                  }}
                  className="h-9 flex-1 border-0 bg-transparent px-0 text-base shadow-none placeholder:text-base placeholder:text-muted-foreground focus-visible:ring-0 md:text-base dark:bg-transparent"
                />
              </div>

              <DateRangeField
                range={range}
                onChange={(r) => {
                  setRange(r);
                  setError("");
                }}
                icon={
                  <svg {...icon}>
                    <rect x="3" y="5" width="18" height="16" rx="2" />
                    <path d="M3 10h18M8 3v4M16 3v4" />
                  </svg>
                }
              />

              <div className={rowCls}>
                <svg {...icon}>
                  <path d="M16 19v-1a4 4 0 00-4-4H8a4 4 0 00-4 4v1M10 11a3 3 0 100-6 3 3 0 000 6zM20 19v-1a3 3 0 00-2-2.8M16 5.2a3 3 0 010 5.6" />
                </svg>
                <span className="flex-1 text-base text-foreground">
                  {guests} tamu
                </span>
                <GuestStepper value={guests} onChange={setGuests} />
              </div>

              <div className="border-t border-border/60 bg-muted/25 p-3.5">
                {error && (
                  <p
                    role="alert"
                    className="mb-2.5 text-xs font-medium text-destructive">
                    {error}
                  </p>
                )}
                <Button
                  type="submit"
                  size="lg"
                  className="h-12 w-full text-base font-semibold shadow-sm">
                  Cari penginapan
                </Button>
              </div>
            </Card>
          </form>
        </div>
      </section>

      <PropertyCarousel />
    </main>
  );
}

export default LandingPage;
