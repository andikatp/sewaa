export type CategoryName = "Hotel" | "Villa" | "Hostel" | "Glamping";
export type PeakRateType = "NOMINAL" | "PERCENTAGE";

export type OrderStatus =
  | "MENUNGGU_PEMBAYARAN"
  | "MENUNGGU_KONFIRMASI"
  | "DIKONFIRMASI"
  | "SELESAI"
  | "DIBATALKAN";


export const CATEGORIES: readonly CategoryName[] = [
  "Hotel",
  "Villa",
  "Hostel",
  "Glamping",
];

export type TenantRoom = {
  id: string;
  name: string;
  price: number;
  description: string;
  capacity: number;
};

export type TenantProperty = {
  id: string;
  name: string;
  category: CategoryName;
  city: string;
  description: string;
  picture: string | null;
  rooms: TenantRoom[];
};

export type TenantOrder = {
  id: string;
  orderNo: string;
  propertyId: string;
  propertyName: string;
  roomName: string;
  guestName: string;
  guestEmail: string;
  checkIn: string; // YYYY-MM-DD
  checkOut: string;
  guests: number;
  total: number;
  status: OrderStatus;
  paymentProof: string | null;
  createdAt: string;
};

export type TenantReview = {
  id: string;
  guestName: string;
  propertyName: string;
  roomName: string;
  comment: string;
  reply: string | null;
  createdAt: string;
};

export type TenantSummary = {
  properties: number;
  rooms: number;
  pendingConfirmation: number;
  pendingPayment: number;
  revenueThisMonth: number;
};

export type TenantPeakRate = {
  id: string;
  roomId: string;
  startDate: string; // YYYY-MM-DD
  endDate: string;
  type: PeakRateType;
  value: number;
};
