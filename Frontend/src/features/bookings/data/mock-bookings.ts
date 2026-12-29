import type { BookingStatus } from "../types";

export interface BookingCardItem {
  id: string;
  propertyName: string;
  roomType: string;
  location: string;
  checkInDate: string;
  durationNights: number;
  guests: number;
  orderNumber: string;
  totalPrice: number;
  status: BookingStatus;
  paymentDeadline?: string;
  paymentProofUrl?: string | null;
  paymentCountdown?: string;
  createdAt: string;
}

export const STATIC_USER = {
  name: "Andika Tri Prasetya",
  email: "hello@andikatp.dev",
  avatarUrl: "https://github.com/shadcn.png",
};

export const FILTER_TABS: { label: string; value: "ALL" | BookingStatus }[] = [
  { label: "Semua", value: "ALL" },
  { label: "Menunggu Pembayaran", value: "WAITING_FOR_PAYMENT" },
  { label: "Diproses", value: "PROCESSING" },
  { label: "Selesai", value: "COMPLETED" },
  { label: "Dibatalkan", value: "CANCELED" },
];

export const STATUS_CONFIG: Record<BookingStatus, { label: string; badgeClass: string }> = {
  WAITING_FOR_PAYMENT: {
    label: "Menunggu Pembayaran",
    badgeClass: "border-transparent bg-orange-500/15 text-orange-600 dark:text-orange-400",
  },
  WAITING_FOR_PAYMENT_CONFIRMATION: {
    label: "Sedang Ditinjau",
    badgeClass: "border-transparent bg-blue-500/15 text-blue-600 dark:text-blue-400",
  },
  PROCESSING: {
    label: "Diproses",
    badgeClass: "border-transparent bg-indigo-500/15 text-indigo-600 dark:text-indigo-400",
  },
  COMPLETED: {
    label: "Selesai",
    badgeClass: "border-transparent bg-green-500/15 text-green-600 dark:text-green-400",
  },
  CANCELED: {
    label: "Dibatalkan",
    badgeClass: "border-transparent bg-red-500/15 text-red-600 dark:text-red-400",
  },
};

export const SAMPLE_BOOKINGS: BookingCardItem[] = [
  {
    id: "1",
    propertyName: "Villa Kayu Manis",
    roomType: "Deluxe Room",
    location: "Ubud, Bali",
    checkInDate: "2 Jan 2027",
    durationNights: 3,
    guests: 2,
    orderNumber: "ORD-20261228-001",
    totalPrice: 1850000,
    status: "WAITING_FOR_PAYMENT",
    paymentCountdown: "01:42:10",
    createdAt: "2026-12-28T10:00:00Z",
  },
  {
    id: "2",
    propertyName: "Hotel Arunika",
    roomType: "Standard Room",
    location: "Jakarta",
    checkInDate: "20 Dec 2026",
    durationNights: 1,
    guests: 1,
    orderNumber: "ORD-20261218-004",
    totalPrice: 620000,
    status: "WAITING_FOR_PAYMENT_CONFIRMATION",
    createdAt: "2026-12-18T09:00:00Z",
  },
  {
    id: "3",
    propertyName: "Guesthouse Cemara",
    roomType: "Family Room",
    location: "Bandung",
    checkInDate: "10 Dec 2026",
    durationNights: 2,
    guests: 4,
    orderNumber: "ORD-20261208-002",
    totalPrice: 980000,
    status: "COMPLETED",
    createdAt: "2026-12-08T08:00:00Z",
  },
  {
    id: "4",
    propertyName: "Kos Melati",
    roomType: "Single Room",
    location: "Yogyakarta",
    checkInDate: "5 Dec 2026",
    durationNights: 5,
    guests: 1,
    orderNumber: "ORD-20261201-007",
    totalPrice: 750000,
    status: "CANCELED",
    createdAt: "2026-12-01T07:00:00Z",
  },
];

export function formatCurrency(amount: number) {
  return `Rp${amount.toLocaleString("id-ID")}`;
}
