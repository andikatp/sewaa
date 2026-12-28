import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { STATUS_CONFIG, formatCurrency, type BookingCardItem } from "../data/mock-bookings";

interface BookingCardProps {
  booking: BookingCardItem;
}

export function BookingCard({ booking }: BookingCardProps) {
  const badge = STATUS_CONFIG[booking.status];

  return (
    <Card className="overflow-hidden">
      <CardContent className="flex flex-col gap-3">
        <div
          className={cn(
            "flex h-36 w-full items-end rounded-lg p-3 text-xs text-white/80",
            booking.status === "WAITING_FOR_PAYMENT" ? "bg-emerald-900" : "bg-muted-foreground/60",
          )}
        >
          property photo
        </div>

        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h2 className="text-base font-bold truncate">{booking.propertyName}</h2>
            <p className="text-xs text-muted-foreground">
              {booking.roomType} · {booking.location}
            </p>
          </div>
          <Badge
            variant="secondary"
            className={cn(
              "shrink-0 rounded-full text-[10px] font-semibold tracking-wide",
              badge.className,
            )}
          >
            {badge.label}
          </Badge>
        </div>

        <div className="space-y-0.5 text-xs text-muted-foreground">
          <p>
            Check-in {booking.checkInDate} · {booking.durationNights}{" "}
            {booking.durationNights === 1 ? "night" : "nights"} · {booking.guests}{" "}
            {booking.guests === 1 ? "guest" : "guests"}
          </p>
          <p>Order #{booking.orderNumber}</p>
        </div>

        <div className="flex items-baseline justify-between gap-2">
          <p className="text-base font-bold">
            {formatCurrency(booking.totalPrice)}{" "}
            <span className="text-xs font-normal text-muted-foreground">total</span>
          </p>
          {booking.paymentCountdown && (
            <span className="text-xs font-medium text-amber-600 dark:text-amber-400">
              Pay within {booking.paymentCountdown}
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          {booking.status === "WAITING_FOR_PAYMENT" && (
            <>
              <Button size="sm" className="rounded-full">
                Upload Payment Proof
              </Button>
              <Button size="sm" variant="outline" className="rounded-full">
                Cancel
              </Button>
            </>
          )}
          {booking.status === "WAITING_FOR_PAYMENT_CONFIRMATION" && (
            <Button size="sm" variant="outline" className="rounded-full">
              View Payment Proof
            </Button>
          )}
          {booking.status === "COMPLETED" && (
            <>
              <Button size="sm" className="rounded-full">
                Write Review
              </Button>
              <Button size="sm" variant="outline" className="rounded-full">
                Book Again
              </Button>
            </>
          )}
          {booking.status === "CANCELED" && (
            <Button size="sm" variant="outline" className="rounded-full">
              Book Again
            </Button>
          )}
          {booking.status === "PROCESSING" && (
            <Button size="sm" variant="outline" className="rounded-full">
              View Details
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
