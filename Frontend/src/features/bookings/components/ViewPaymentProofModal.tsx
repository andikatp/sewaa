import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useIsMobile } from "@/hooks/use-mobile";
import { ExternalLink, ImageOff, X } from "lucide-react";
import { useEffect } from "react";
import { formatCurrency } from "../data/mock-bookings";

export interface PaymentProofPreviewTarget {
  propertyName: string;
  orderNumber: string;
  totalPrice: number;
  paymentProofUrl?: string | null;
}

interface ViewPaymentProofModalProps {
  booking: PaymentProofPreviewTarget | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ViewPaymentProofModal({ booking, open, onOpenChange }: Readonly<ViewPaymentProofModalProps>) {
  const isMobile = useIsMobile();

  useEffect(() => {
    if (!open || isMobile) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onOpenChange(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, isMobile, onOpenChange]);

  if (!booking) return null;

  const content = (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2 rounded-xl border border-border bg-card p-3.5 text-sm">
        <div className="min-w-0">
          <p className="truncate font-bold">{booking.propertyName}</p>
          <p className="text-xs text-muted-foreground">#{booking.orderNumber}</p>
        </div>
        <span className="shrink-0 font-extrabold tabular-nums">
          {formatCurrency(booking.totalPrice)}
        </span>
      </div>

      {booking.paymentProofUrl ? (
        <div className="flex flex-col gap-3">
          <div className="overflow-hidden rounded-xl border border-border bg-muted/30">
            <img
              src={booking.paymentProofUrl}
              alt="Bukti pembayaran"
              className="max-h-80 w-full object-contain"
            />
          </div>
          <Button
            variant="outline"
            className="w-full cursor-pointer font-bold"
            onClick={() => window.open(booking.paymentProofUrl!, "_blank", "noopener,noreferrer")}
          >
            <ExternalLink />
            Buka Gambar Penuh
          </Button>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border py-10 text-center text-muted-foreground">
          <ImageOff className="size-8" />
          <p className="text-sm font-medium">Bukti pembayaran belum tersedia.</p>
        </div>
      )}
    </div>
  );

  if (isMobile) {
    return (
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent side="bottom" className="max-h-[90vh] overflow-y-auto rounded-t-2xl p-5">
          <SheetHeader className="mb-4 p-0 text-left">
            <SheetTitle>Bukti Pembayaran</SheetTitle>
          </SheetHeader>
          {content}
        </SheetContent>
      </Sheet>
    );
  }

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px] animate-in fade-in duration-150"
    >
      <button
        type="button"
        aria-label="Tutup modal"
        tabIndex={-1}
        className="absolute inset-0 cursor-default"
        onClick={() => onOpenChange(false)}
      />
      <Card className="relative z-10 w-full max-w-md shadow-xl animate-in fade-in zoom-in-95 duration-150">
        <CardContent className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-bold">Bukti Pembayaran</h2>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Tutup modal"
              className="cursor-pointer"
              onClick={() => onOpenChange(false)}
            >
              <X />
            </Button>
          </div>
          {content}
        </CardContent>
      </Card>
    </div>
  );
}
