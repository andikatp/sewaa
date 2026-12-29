import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { ChevronRight, Clock, Eye, MapPin, RotateCcw, Star, Upload, X } from "lucide-react";
import { STATUS_CONFIG, formatCurrency, type BookingCardItem } from "../data/mock-bookings";

interface BookingCardProps {
  booking: BookingCardItem;
}

export function BookingCard({ booking }: BookingCardProps) {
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
            <p className="text-muted-foreground">Duration</p>
            <p className="mt-0.5 text-sm font-bold">
              {booking.durationNights} {booking.durationNights === 1 ? "night" : "nights"}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">Guests</p>
            <p className="mt-0.5 text-sm font-bold">
              {booking.guests} {booking.guests === 1 ? "guest" : "guests"}
            </p>
          </div>
        </div>

        <div>
          <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
            Total Payment
          </p>
          <p className="mt-0.5 text-xl font-extrabold tabular-nums">
            {formatCurrency(booking.totalPrice)}
          </p>
          {booking.paymentCountdown && (
            <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-orange-700 tabular-nums">
              <Clock className="size-3.5 shrink-0" />
              <span>Payment expires in {booking.paymentCountdown}</span>
            </p>
          )}
        </div>

        <div className="mt-auto flex flex-col gap-2">
          {booking.status === "WAITING_FOR_PAYMENT" && (
            <div className="flex gap-2">
              <Button
                size="icon"
                variant="destructive"
                aria-label="Cancel booking"
                className="shrink-0 cursor-pointer rounded-lg"
              >
                <X className="size-4" />
              </Button>
              <Button className="flex-1 cursor-pointer rounded-lg font-bold">
                <Upload className="size-4" />
                Upload Payment Proof
              </Button>
            </div>
          )}
          {booking.status === "WAITING_FOR_PAYMENT_CONFIRMATION" && (
            <Button variant="outline" className="w-full cursor-pointer rounded-lg font-bold">
              <Eye className="size-4" />
              View Payment Proof
            </Button>
          )}
          {booking.status === "COMPLETED" && (
            <div className="grid grid-cols-2 gap-2">
              <Button className="w-full cursor-pointer rounded-lg font-bold">
                <Star className="size-4" />
                Write Review
              </Button>
              <Button variant="outline" className="w-full cursor-pointer rounded-lg font-bold">
                <RotateCcw className="size-4" />
                Book Again
              </Button>
            </div>
          )}
          {booking.status === "CANCELED" && (
            <Button variant="outline" className="w-full cursor-pointer rounded-lg font-bold">
              <RotateCcw className="size-4" />
              Book Again
            </Button>
          )}
          {booking.status === "PROCESSING" && (
            <Button variant="outline" className="w-full cursor-pointer rounded-lg font-bold">
              View Details
              <ChevronRight className="size-4" />
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
