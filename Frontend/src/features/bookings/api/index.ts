import { apiClient } from "@/lib/api-call";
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
  create: (payload: CreateBookingPayload) =>
    apiClient.post<never, Booking>("/bookings", payload),

  getAll: (params?: BookingListParams, signal?: AbortSignal) =>
    apiClient.get<never, BookingListData>("/bookings", {
      params,
      signal,
    }),

  getById: (bookingId: string, signal?: AbortSignal) =>
    apiClient.get<never, Booking>(`/bookings/${bookingId}`, { signal }),

  cancel: (bookingId: string) =>
    apiClient.patch<never, Booking>(`/bookings/${bookingId}/cancel`),

  uploadPaymentProof: (bookingId: string, file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    return apiClient.post<never, Booking>(
      `/bookings/${bookingId}/payment-proof`,
      formData,
    );
  },

  createReview: (bookingId: string, payload: CreateReviewPayload) =>
    apiClient.post<never, unknown>(`/bookings/${bookingId}/review`, payload),
};
