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
  paymentCountdown?: string;
  createdAt: string;
}

export const STATIC_USER = {
  name: "Andika Tri Prasetya",
  email: "hello@andikatp.dev",
  avatarUrl: "https://github.com/shadcn.png",
};

export const FILTER_TABS: { label: string; value: "ALL" | BookingStatus }[] = [
  { label: "All", value: "ALL" },
  { label: "Waiting Payment", value: "WAITING_FOR_PAYMENT" },
  { label: "Processing", value: "PROCESSING" },
  { label: "Completed", value: "COMPLETED" },
  { label: "Canceled", value: "CANCELED" },
];

export const STATUS_CONFIG: Record<BookingStatus, { label: string; className: string }> = {
  WAITING_FOR_PAYMENT: {
    label: "WAITING PAYMENT",
    className: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200",
  },
  WAITING_FOR_PAYMENT_CONFIRMATION: {
    label: "WAITING CONFIRMATION",
    className: "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-200",
  },
  PROCESSING: {
    label: "PROCESSING",
    className: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-200",
  },
  COMPLETED: {
    label: "COMPLETED",
    className: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200",
  },
  CANCELED: {
    label: "CANCELED",
    className: "bg-muted text-muted-foreground",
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
