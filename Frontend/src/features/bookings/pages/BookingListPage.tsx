import { Card, CardContent } from "@/components/ui/card";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useMemo, useState } from "react";
import { BookingCard } from "../components/BookingCard";
import { BookingCardSkeleton } from "../components/BookingCardSkeleton";
import { BookingSidebar } from "../components/BookingSidebar";
import {
  UploadPaymentProofModal,
  type UploadPaymentProofTarget,
} from "../components/UploadPaymentProofModal";
import { CreateReviewModal, type ReviewTarget } from "../components/CreateReviewModal";
import {
  ViewPaymentProofModal,
  type PaymentProofPreviewTarget,
} from "../components/ViewPaymentProofModal";
import { CancelBookingModal, type CancelBookingTarget } from "../components/CancelBookingModal";
import { FILTER_TABS, SAMPLE_BOOKINGS, type BookingCardItem } from "../data/mock-bookings";
import { useBookings } from "../hooks/use-booking";
import type { BookingStatus } from "../types";

type StatusFilter = "ALL" | BookingStatus;

function BookingListPage() {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [page, setPage] = useState(1);
  const [uploadTarget, setUploadTarget] = useState<UploadPaymentProofTarget | null>(null);
  const [reviewTarget, setReviewTarget] = useState<ReviewTarget | null>(null);
  const [proofPreviewTarget, setProofPreviewTarget] = useState<PaymentProofPreviewTarget | null>(
    null,
  );
  const [cancelTarget, setCancelTarget] = useState<CancelBookingTarget | null>(null);

  const { data, isLoading } = useBookings({
    page,
    status: statusFilter === "ALL" ? undefined : statusFilter,
  });

  const filteredBookings = useMemo<BookingCardItem[]>(() => {
    const bookings = data?.bookings ?? [];
    const items = bookings.map((booking) => {
      const mockMeta = SAMPLE_BOOKINGS.find((m) => m.id === booking.id);
      return {
        id: booking.id,
        propertyName: mockMeta?.propertyName ?? `Booking #${booking.orderNumber}`,
        roomType: mockMeta?.roomType ?? "Standard Room",
        location: mockMeta?.location ?? "-",
        checkInDate: booking.checkInDate,
        durationNights: booking.durationNights,
        guests: mockMeta?.guests ?? 1,
        orderNumber: booking.orderNumber,
        totalPrice: booking.totalPrice,
        status: booking.status,
        paymentDeadline: booking.paymentDeadline,
        paymentCountdown: mockMeta?.paymentCountdown,
        createdAt: booking.createdAt,
      };
    });

    return items;
  }, [data]);

  return (
    <div className="flex flex-col w-full max-w-6xl gap-6 px-4 py-8 mx-auto md:flex-row md:px-8">
      <BookingSidebar />

      <main className="flex flex-col flex-1 min-w-0 gap-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Pesanan Saya</h1>
          <p className="text-sm text-muted-foreground">Riwayat pemesanan kamu</p>
        </div>

        <ToggleGroup
          value={[statusFilter]}
          onValueChange={(values) => {
            const next = values[0] as StatusFilter | undefined;
            if (next) {
              setStatusFilter(next);
              setPage(1);
            }
          }}
          variant="outline"
          size="sm"
          spacing={2}
          className="flex-wrap"
        >
          {FILTER_TABS.map((tab) => (
            <ToggleGroupItem
              key={tab.value}
              value={tab.value}
              className="cursor-pointer rounded-full px-4 text-muted-foreground data-pressed:border-primary data-pressed:bg-primary data-pressed:text-primary-foreground"
            >
              {tab.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <BookingCardSkeleton key={i} />
            ))}
          </div>
        ) : filteredBookings.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-sm text-center text-muted-foreground">
              Belum ada pesanan untuk status ini.
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredBookings.map((booking) => (
              <BookingCard
                key={booking.id}
                booking={booking}
                onUploadProof={(item) =>
                  setUploadTarget({
                    id: item.id,
                    propertyName: item.propertyName,
                    orderNumber: item.orderNumber,
                    totalPrice: item.totalPrice,
                    paymentDeadline: item.paymentDeadline ?? "",
                  })
                }
                onCancelBooking={(item) =>
                  setCancelTarget({
                    id: item.id,
                    propertyName: item.propertyName,
                    orderNumber: item.orderNumber,
                    totalPrice: item.totalPrice,
                  })
                }
                onViewProof={(item) =>
                  setProofPreviewTarget({
                    propertyName: item.propertyName,
                    orderNumber: item.orderNumber,
                    totalPrice: item.totalPrice,
                    paymentProofUrl: item.paymentProofUrl,
                  })
                }
                onWriteReview={(item) =>
                  setReviewTarget({
                    id: item.id,
                    propertyName: item.propertyName,
                    orderNumber: item.orderNumber,
                  })
                }
              />
            ))}
          </div>
        )}

        <Pagination className="pt-2">
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  setPage((p) => Math.max(1, p - 1));
                }}
                aria-disabled={page === 1}
                className={page === 1 ? "pointer-events-none opacity-50" : ""}
              />
            </PaginationItem>
            {[1, 2, 3].map((pageNum) => (
              <PaginationItem key={pageNum}>
                <PaginationLink
                  href="#"
                  isActive={page === pageNum}
                  onClick={(e) => {
                    e.preventDefault();
                    setPage(pageNum);
                  }}
                >
                  {pageNum}
                </PaginationLink>
              </PaginationItem>
            ))}
            <PaginationItem>
              <PaginationNext
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  setPage((p) => Math.min(3, p + 1));
                }}
                aria-disabled={page === 3}
                className={page === 3 ? "pointer-events-none opacity-50" : ""}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </main>

      <UploadPaymentProofModal
        booking={uploadTarget}
        open={Boolean(uploadTarget)}
        onOpenChange={(open) => {
          if (!open) setUploadTarget(null);
        }}
      />

      <CreateReviewModal
        booking={reviewTarget}
        open={Boolean(reviewTarget)}
        onOpenChange={(open) => {
          if (!open) setReviewTarget(null);
        }}
      />

      <ViewPaymentProofModal
        booking={proofPreviewTarget}
        open={Boolean(proofPreviewTarget)}
        onOpenChange={(open) => {
          if (!open) setProofPreviewTarget(null);
        }}
      />

      <CancelBookingModal
        booking={cancelTarget}
        open={Boolean(cancelTarget)}
        onOpenChange={(open) => {
          if (!open) setCancelTarget(null);
        }}
      />
    </div>
  );
}

export default BookingListPage;
