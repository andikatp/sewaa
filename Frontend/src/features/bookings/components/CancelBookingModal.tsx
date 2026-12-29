import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useIsMobile } from "@/hooks/use-mobile";
import { ApiError } from "@/lib/api-call";
import { AlertCircle, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { formatCurrency } from "../data/mock-bookings";
import { useCancelBooking } from "../hooks/use-booking";

export interface CancelBookingTarget {
  id: string;
  propertyName: string;
  orderNumber: string;
  totalPrice: number;
}

interface CancelBookingModalProps {
  booking: CancelBookingTarget | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CancelBookingModal({ booking, open, onOpenChange }: Readonly<CancelBookingModalProps>) {
  const isMobile = useIsMobile();
  const cancelMutation = useCancelBooking();
  const [serverError, setServerError] = useState<string | null>(null);

  const handleOpenChange = useCallback(
    (nextOpen: boolean) => {
      if (!nextOpen) setServerError(null);
      onOpenChange(nextOpen);
    },
    [onOpenChange],
  );

  useEffect(() => {
    if (!open || isMobile) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleOpenChange(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, isMobile, handleOpenChange]);

  if (!booking) return null;

  const handleConfirm = () => {
    if (cancelMutation.isPending) return;
    setServerError(null);
    cancelMutation.mutate(booking.id, {
      onSuccess: () => {
        toast.success("Pesanan berhasil dibatalkan.");
        handleOpenChange(false);
      },
      onError: (error) => {
        setServerError(
          error instanceof ApiError
            ? error.message
            : "Gagal membatalkan pesanan. Silakan coba lagi.",
        );
      },
    });
  };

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

      <p className="text-sm text-muted-foreground">
        Yakin ingin membatalkan pesanan ini? Tindakan ini tidak dapat dibatalkan.
      </p>

      {serverError && (
        <div className="flex items-center gap-2 rounded-lg bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive">
          <AlertCircle className="size-4 shrink-0" />
          <span>{serverError}</span>
        </div>
      )}

      <div className="grid grid-cols-2 gap-2">
        <Button
          type="button"
          variant="outline"
          className="w-full cursor-pointer font-bold"
          disabled={cancelMutation.isPending}
          onClick={() => handleOpenChange(false)}
        >
          Kembali
        </Button>
        <Button
          type="button"
          variant="destructive"
          className="w-full cursor-pointer font-bold"
          disabled={cancelMutation.isPending}
          onClick={handleConfirm}
        >
          {cancelMutation.isPending ? "Membatalkan..." : "Ya, Batalkan"}
        </Button>
      </div>
    </div>
  );

  if (isMobile) {
    return (
      <Sheet open={open} onOpenChange={handleOpenChange}>
        <SheetContent side="bottom" className="rounded-t-2xl p-5">
          <SheetHeader className="mb-4 p-0 text-left">
            <SheetTitle>Batalkan Pesanan</SheetTitle>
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
        onClick={() => handleOpenChange(false)}
      />
      <Card className="relative z-10 w-full max-w-md shadow-xl animate-in fade-in zoom-in-95 duration-150">
        <CardContent className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-bold">Batalkan Pesanan</h2>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Tutup modal"
              className="cursor-pointer"
              onClick={() => handleOpenChange(false)}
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
