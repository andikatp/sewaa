import type { ApiResponse, PaginationResponse } from "@/types";

export type BookingStatus =
  | "WAITING_FOR_PAYMENT"
  | "WAITING_FOR_PAYMENT_CONFIRMATION"
  | "PROCESSING"
  | "CANCELED"
  | "COMPLETED";

export interface Booking {
  id: string;
  orderNumber: string;
  userId: string;
  roomId: string;
  checkInDate: string;
  durationNights: number;
  totalPrice: number;
  status: BookingStatus;
  paymentDeadline: string;
  checkInReminderSentAt: string | null;
  createdAt: string;
}

export interface BookingListData {
  bookings: Booking[];
  pagination: PaginationResponse;
}

export type BookingListResponse = ApiResponse<BookingListData>;