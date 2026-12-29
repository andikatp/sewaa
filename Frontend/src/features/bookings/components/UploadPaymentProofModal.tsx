import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useIsMobile } from "@/hooks/use-mobile";
import { ApiError } from "@/lib/api-call";
import { cn } from "@/lib/utils";
import { AlertCircle, Clock, Upload, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { formatCurrency } from "../data/mock-bookings";
import { useUploadPaymentProof } from "../hooks/use-booking";
import { PaymentProofUploadArea } from "./PaymentProofUploadArea";

const MAX_FILE_SIZE = 1 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png"]);

export interface UploadPaymentProofTarget {
  id: string;
  propertyName: string;
  orderNumber: string;
  totalPrice: number;
  paymentDeadline: string;
}

interface UploadPaymentProofModalProps {
  booking: UploadPaymentProofTarget | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function formatCountdown(remainingMs: number) {
  const totalSeconds = Math.max(0, Math.floor(remainingMs / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function UploadPaymentProofModal({
  booking,
  open,
  onOpenChange,
}: Readonly<UploadPaymentProofModalProps>) {
  const isMobile = useIsMobile();
  const uploadMutation = useUploadPaymentProof();

  const [file, setFile] = useState<File | null>(null);
  const [clientError, setClientError] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());

  const previewUrl = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(
    () => () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    },
    [previewUrl],
  );
  useEffect(() => {
    if (!open || !booking) return;
    const interval = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, [open, booking]);

  const handleOpenChange = useCallback(
    (nextOpen: boolean) => {
      if (!nextOpen) {
        setFile(null);
        setClientError(null);
        setServerError(null);
      }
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

  const deadlineMs = new Date(booking.paymentDeadline).getTime();
  const remainingMs = Number.isNaN(deadlineMs) ? 0 : Math.max(0, deadlineMs - now);
  const isExpired = remainingMs <= 0;

  const validateAndSelectFile = (selected: File) => {
    setServerError(null);
    if (!ALLOWED_TYPES.has(selected.type)) {
      setFile(null);
      return setClientError("Format file harus JPG atau PNG.");
    }
    if (selected.size > MAX_FILE_SIZE) {
      setFile(null);
      return setClientError("Ukuran file maksimal 1 MB.");
    }
    setClientError(null);
    setFile(selected);
  };

  const handleSubmit = () => {
    if (!file || isExpired || uploadMutation.isPending) return;
    setServerError(null);
    uploadMutation.mutate(
      { bookingId: booking.id, file },
      {
        onSuccess: () => {
          toast.success("Bukti pembayaran berhasil di-upload.");
          handleOpenChange(false);
        },
        onError: (error) => {
          setServerError(
            error instanceof ApiError
              ? error.message
              : "Gagal meng-upload bukti pembayaran. Silakan coba lagi.",
          );
        },
      },
    );
  };

  const errorMessage = clientError || serverError;

  const content = (
    <div className="flex flex-col gap-4">
      <div className="rounded-xl bg-white border p-3.5 text-sm">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate font-bold">{booking.propertyName}</p>
            <p className="text-xs text-muted-foreground">#{booking.orderNumber}</p>
          </div>
          <div
            className={cn(
              "inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold tabular-nums",
              isExpired ? "bg-red-500/15 text-red-600" : "bg-orange-500/15 text-orange-600",
            )}
          >
            <Clock className="size-3.5" />
            {isExpired ? "Kedaluwarsa" : formatCountdown(remainingMs)}
          </div>
        </div>
        <div className="mt-3 flex items-baseline justify-between border-t border-border/60 pt-2.5">
          <span className="text-xs text-muted-foreground">Total yang harus dibayar</span>
          <span className="text-base font-extrabold tabular-nums">
            {formatCurrency(booking.totalPrice)}
          </span>
        </div>
      </div>

      <PaymentProofUploadArea
        file={file}
        previewUrl={previewUrl}
        onSelectFile={validateAndSelectFile}
        onClearFile={() => {
          setFile(null);
          setClientError(null);
        }}
      />

      {(errorMessage || isExpired) && (
        <div className="flex items-center gap-2 rounded-lg bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive">
          <AlertCircle className="size-4 shrink-0" />
          <span>{errorMessage || "Batas waktu pembayaran sudah habis."}</span>
        </div>
      )}

      <Button
        className="w-full cursor-pointer font-bold"
        disabled={!file || isExpired || uploadMutation.isPending}
        onClick={handleSubmit}
      >
        <Upload />
        {uploadMutation.isPending ? "Meng-upload..." : "Kirim Bukti Pembayaran"}
      </Button>
    </div>
  );

  if (isMobile) {
    return (
      <Sheet open={open} onOpenChange={handleOpenChange}>
        <SheetContent side="bottom" className="max-h-[90vh] overflow-y-auto rounded-t-2xl p-5">
          <SheetHeader className="mb-4 p-0 text-left">
            <SheetTitle>Upload Bukti Pembayaran</SheetTitle>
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
            <h2 className="text-lg font-bold">Upload Bukti Pembayaran</h2>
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
