import { apiClient } from "@/lib/api-call";
import { SAMPLE_BOOKINGS } from "../data/mock-bookings";
import type { Booking, BookingListData, BookingStatus } from "../types";

export interface CreateBookingPayload {
  roomId: string;
  checkInDate: string;
  durationNights: number;
}

export interface BookingListParams {
  page?: number;
  limit?: number;
  status?: BookingStatus;
  date?: string;
  orderNumber?: string;
}

export interface CreateReviewPayload {
  comment: string;
  rating: number;
}

export const bookingApi = {
  create: (payload: CreateBookingPayload) => apiClient.post<never, Booking>("/bookings", payload),

  getAll: async (params?: BookingListParams, _signal?: AbortSignal): Promise<BookingListData> => {
    // TODO: uncomment when bookings API is ready
    // return apiClient.get<never, BookingListData>("/bookings", {
    //   params,
    //   signal: _signal,
    // });

    await new Promise((resolve) => setTimeout(resolve, 500));

    const filtered = params?.status
      ? SAMPLE_BOOKINGS.filter((item) => item.status === params.status)
      : SAMPLE_BOOKINGS;

    const page = params?.page ?? 1;
    const limit = params?.limit ?? 10;
    const start = (page - 1) * limit;

    const bookings: Booking[] = filtered.slice(start, start + limit).map((item) => ({
      id: item.id,
      orderNumber: item.orderNumber,
      userId: "mock-user",
      roomId: `room-${item.id}`,
      checkInDate: item.checkInDate,
      durationNights: item.durationNights,
      totalPrice: item.totalPrice,
      status: item.status,
      paymentDeadline: item.createdAt,
      checkInReminderSentAt: null,
      createdAt: item.createdAt,
    }));

    return {
      bookings,
      pagination: {
        page,
        limit,
        total: filtered.length,
        totalPages: Math.max(1, Math.ceil(filtered.length / limit)),
      },
    };
  },

  getById: (bookingId: string, signal?: AbortSignal) =>
    apiClient.get<never, Booking>(`/bookings/${bookingId}`, { signal }),

  cancel: (bookingId: string) => apiClient.patch<never, Booking>(`/bookings/${bookingId}/cancel`),

  uploadPaymentProof: (bookingId: string, file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    return apiClient.post<never, Booking>(`/bookings/${bookingId}/payment-proof`, formData);
  },

  createReview: (bookingId: string, payload: CreateReviewPayload) =>
    apiClient.post<never, unknown>(`/bookings/${bookingId}/review`, payload),
};
