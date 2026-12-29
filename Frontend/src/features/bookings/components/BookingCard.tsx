import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { ChevronRight, Clock, Eye, MapPin, RotateCcw, Star, Upload, X } from "lucide-react";
import { STATUS_CONFIG, formatCurrency, type BookingCardItem } from "../data/mock-bookings";

interface BookingCardProps {
  booking: BookingCardItem;
  onUploadProof?: (booking: BookingCardItem) => void;
  onCancelBooking?: (booking: BookingCardItem) => void;
  onViewProof?: (booking: BookingCardItem) => void;
  onWriteReview?: (booking: BookingCardItem) => void;
}

export function BookingCard({
  booking,
  onUploadProof,
  onCancelBooking,
  onViewProof,
  onWriteReview,
}: Readonly<BookingCardProps>) {
  const status = STATUS_CONFIG[booking.status];

  return (
    <Card className="h-full">
      <CardContent className="flex h-full flex-col gap-4">
        <div
          className={cn(
            "relative flex h-44 w-full items-end overflow-hidden rounded-xl p-3",
            booking.status === "WAITING_FOR_PAYMENT" ? "bg-emerald-900" : "bg-muted-foreground/60",
          )}
        >
          <div className="absolute inset-x-0 bottom-0 h-20 bg-linear-to-t from-black/70 to-transparent" />
          <div className="relative min-w-0 text-white">
            <h2 className="truncate text-lg font-bold leading-snug">{booking.propertyName}</h2>
            <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-white/80">
              <MapPin className="size-3.5 shrink-0" />
              <span>
                {booking.roomType} · {booking.location}
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-xs font-medium text-muted-foreground">
            #{booking.orderNumber}
          </p>
          <Badge
            variant="secondary"
            className={cn(
              "shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
              status.badgeClass,
            )}
          >
            {status.label}
          </Badge>
        </div>

        <div className="grid grid-cols-3 gap-2 text-xs">
          <div>
            <p className="text-muted-foreground">Check-in</p>
            <p className="mt-0.5 text-sm font-bold">{booking.checkInDate}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Durasi</p>
            <p className="mt-0.5 text-sm font-bold">{booking.durationNights} malam</p>
          </div>
          <div>
            <p className="text-muted-foreground">Tamu</p>
            <p className="mt-0.5 text-sm font-bold">{booking.guests} tamu</p>
          </div>
        </div>

        <div>
          <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
            Total Pembayaran
          </p>
          <p className="mt-0.5 text-xl font-extrabold tabular-nums">
            {formatCurrency(booking.totalPrice)}
          </p>
          {booking.paymentCountdown && (
            <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-orange-700 tabular-nums">
              <Clock className="size-3.5 shrink-0" />
              <span>Batas bayar dalam {booking.paymentCountdown}</span>
            </p>
          )}
        </div>

        <div className="mt-auto flex flex-col gap-2">
          {booking.status === "WAITING_FOR_PAYMENT" && (
            <div className="flex gap-2">
              <Button
                size="icon"
                variant="destructive"
                aria-label="Batalkan pesanan"
                className="shrink-0 cursor-pointer"
                onClick={() => onCancelBooking?.(booking)}
              >
                <X />
              </Button>
              <Button
                className="flex-1 cursor-pointer font-bold"
                onClick={() => onUploadProof?.(booking)}
              >
                <Upload />
                Upload Bukti Bayar
              </Button>
            </div>
          )}
          {booking.status === "WAITING_FOR_PAYMENT_CONFIRMATION" && (
            <Button
              variant="outline"
              className="w-full cursor-pointer font-bold"
              onClick={() => onViewProof?.(booking)}
            >
              <Eye />
              Lihat Bukti Bayar
            </Button>
          )}
          {booking.status === "COMPLETED" && (
            <div className="grid grid-cols-2 gap-2">
              <Button
                className="w-full cursor-pointer font-bold"
                onClick={() => onWriteReview?.(booking)}
              >
                <Star />
                Tulis Ulasan
              </Button>
              <Button variant="outline" className="w-full cursor-pointer font-bold">
                <RotateCcw />
                Pesan Lagi
              </Button>
            </div>
          )}
          {booking.status === "CANCELED" && (
            <Button variant="outline" className="w-full cursor-pointer font-bold">
              <RotateCcw />
              Pesan Lagi
            </Button>
          )}
          {booking.status === "PROCESSING" && (
            <Button variant="outline" className="w-full cursor-pointer font-bold">
              Lihat Detail
              <ChevronRight />
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
