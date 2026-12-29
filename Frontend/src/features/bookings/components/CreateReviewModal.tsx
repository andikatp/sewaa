import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useIsMobile } from "@/hooks/use-mobile";
import { ApiError } from "@/lib/api-call";
import { cn } from "@/lib/utils";
import { AlertCircle, Star, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { useCreateReview } from "../hooks/use-booking";

export interface ReviewTarget {
  id: string;
  propertyName: string;
  orderNumber: string;
}

interface CreateReviewModalProps {
  booking: ReviewTarget | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const MAX_COMMENT_LENGTH = 1000;

export function CreateReviewModal({ booking, open, onOpenChange }: Readonly<CreateReviewModalProps>) {
  const isMobile = useIsMobile();
  const reviewMutation = useCreateReview();

  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [serverError, setServerError] = useState<string | null>(null);

  const handleOpenChange = useCallback(
    (nextOpen: boolean) => {
      if (!nextOpen) {
        setRating(0);
        setHoverRating(0);
        setComment("");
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

  const trimmedComment = comment.trim();
  const canSubmit = rating >= 1 && trimmedComment.length > 0 && !reviewMutation.isPending;
  const activeStars = hoverRating || rating;

  const handleSubmit = () => {
    if (!canSubmit) return;
    setServerError(null);
    reviewMutation.mutate(
      { bookingId: booking.id, payload: { rating, comment: trimmedComment } },
      {
        onSuccess: () => {
          toast.success("Ulasan berhasil dikirim.");
          handleOpenChange(false);
        },
        onError: (error) => {
          setServerError(
            error instanceof ApiError ? error.message : "Gagal mengirim ulasan. Silakan coba lagi.",
          );
        },
      },
    );
  };

  const content = (
    <div className="flex flex-col gap-4">
      <div className="rounded-xl border border-border bg-card p-3.5 text-sm">
        <p className="truncate font-bold">{booking.propertyName}</p>
        <p className="text-xs text-muted-foreground">#{booking.orderNumber}</p>
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-sm font-semibold">Rating</span>
        <div
          className="flex items-center gap-1"
          onMouseLeave={() => setHoverRating(0)}
          role="group"
          aria-label="Pilih rating"
        >
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              type="button"
              aria-label={`${value} bintang`}
              onMouseEnter={() => setHoverRating(value)}
              onClick={() => setRating(value)}
              className="cursor-pointer rounded-md p-1 transition-transform hover:scale-110"
            >
              <Star
                className={cn(
                  "size-7 transition-colors",
                  value <= activeStars
                    ? "fill-amber-400 text-amber-400"
                    : "text-muted-foreground/40",
                )}
              />
            </button>
          ))}
          {rating > 0 && (
            <span className="ml-2 text-xs font-semibold text-muted-foreground">{rating}/5</span>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between text-sm">
          <label htmlFor="review-comment" className="font-semibold">
            Komentar
          </label>
          <span className="text-xs text-muted-foreground tabular-nums">
            {comment.length}/{MAX_COMMENT_LENGTH}
          </span>
        </div>
        <textarea
          id="review-comment"
          rows={4}
          maxLength={MAX_COMMENT_LENGTH}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Ceritakan pengalaman menginap kamu..."
          className="w-full resize-none rounded-xl border border-input bg-transparent px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        />
      </div>

      {serverError && (
        <div className="flex items-center gap-2 rounded-lg bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive">
          <AlertCircle className="size-4 shrink-0" />
          <span>{serverError}</span>
        </div>
      )}

      <Button
        className="w-full cursor-pointer font-bold"
        disabled={!canSubmit}
        onClick={handleSubmit}
      >
        {reviewMutation.isPending ? "Mengirim..." : "Kirim Ulasan"}
      </Button>
    </div>
  );

  if (isMobile) {
    return (
      <Sheet open={open} onOpenChange={handleOpenChange}>
        <SheetContent side="bottom" className="max-h-[90vh] overflow-y-auto rounded-t-2xl p-5">
          <SheetHeader className="mb-4 p-0 text-left">
            <SheetTitle>Tulis Ulasan</SheetTitle>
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
            <h2 className="text-lg font-bold">Tulis Ulasan</h2>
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
