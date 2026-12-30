import type {
  TenantOrder,
  TenantProperty,
  TenantReview,
  TenantSummary,
  TenantPeakRate,
} from "./types";

const u = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=800&q=70`;

// Properti milik tenant yang login (misal: "Bali Sewa Properti")
export const MOCK_TENANT_PROPERTIES: TenantProperty[] = [
  {
    id: "tp1",
    name: "Villa Ubud Serenity",
    category: "Villa",
    city: "Ubud, Bali",
    description:
      "Villa private dengan kolam renang menghadap sawah, cocok untuk liburan keluarga.",
    picture: u("1613490493576-7fde63acd811"),
    rooms: [
      {
        id: "tr1",
        name: "Deluxe Pool Villa",
        price: 1250000,
        description:
          "1 kamar tidur king, kolam pribadi, sarapan untuk 2 orang.",
        capacity: 2,
      },
      {
        id: "tr2",
        name: "Family Suite",
        price: 1850000,
        description: "2 kamar tidur, ruang keluarga, dapur kecil.",
        capacity: 4,
      },
    ],
  },
  {
    id: "tp2",
    name: "The Seminyak Beach House",
    category: "Villa",
    city: "Seminyak, Bali",
    description:
      "Berjarak 100 meter dari Pantai Seminyak, dengan akses langsung ke jalan utama.",
    picture: u("1600585154340-be6161a56a0c"),
    rooms: [
      {
        id: "tr3",
        name: "Ocean View Room",
        price: 2100000,
        description: "Kamar dengan balkon menghadap laut.",
        capacity: 2,
      },
    ],
  },
  {
    id: "tp3",
    name: "Canggu Surf Loft",
    category: "Hostel",
    city: "Canggu, Bali",
    description:
      "Penginapan bergaya loft, dekat dengan spot surfing Batu Bolong.",
    picture: u("1600596542815-ffad4c1539a9"),
    rooms: [
      {
        id: "tr4",
        name: "Loft Room",
        price: 890000,
        description: "Ruang tidur mezzanine, dapur bersama.",
        capacity: 2,
      },
      {
        id: "tr5",
        name: "Shared Dorm",
        price: 320000,
        description: "Tempat tidur di kamar bersama, kapasitas 4 orang.",
        capacity: 1,
      },
    ],
  },
];

export const MOCK_TENANT_ORDERS: TenantOrder[] = [
  {
    id: "to1",
    orderNo: "SW-2024-0001",
    propertyId: "tp1",
    propertyName: "Villa Ubud Serenity",
    roomName: "Deluxe Pool Villa",
    guestName: "Andi Pratama",
    guestEmail: "andi@mail.com",
    checkIn: "2024-12-28",
    checkOut: "2024-12-30",
    guests: 2,
    total: 2500000,
    status: "MENUNGGU_KONFIRMASI",
    paymentProof: u("1554224155-6726b3ff858f"),
    createdAt: "2024-12-26T10:15:00Z",
  },
  {
    id: "to2",
    orderNo: "SW-2024-0002",
    propertyId: "tp2",
    propertyName: "The Seminyak Beach House",
    roomName: "Ocean View Room",
    guestName: "Siti Lestari",
    guestEmail: "siti@mail.com",
    checkIn: "2024-12-29",
    checkOut: "2024-12-31",
    guests: 2,
    total: 4200000,
    status: "MENUNGGU_PEMBAYARAN",
    paymentProof: null,
    createdAt: "2024-12-26T14:20:00Z",
  },
  {
    id: "to3",
    orderNo: "SW-2024-0003",
    propertyId: "tp3",
    propertyName: "Canggu Surf Loft",
    roomName: "Loft Room",
    guestName: "Budi Santoso",
    guestEmail: "budi@mail.com",
    checkIn: "2024-12-27",
    checkOut: "2024-12-29",
    guests: 2,
    total: 1780000,
    status: "DIKONFIRMASI",
    paymentProof: u("1554224155-6726b3ff858f"),
    createdAt: "2024-12-24T09:00:00Z",
  },
  {
    id: "to4",
    orderNo: "SW-2024-0004",
    propertyId: "tp1",
    propertyName: "Villa Ubud Serenity",
    roomName: "Family Suite",
    guestName: "Rina Wijaya",
    guestEmail: "rina@mail.com",
    checkIn: "2024-12-20",
    checkOut: "2024-12-22",
    guests: 4,
    total: 3700000,
    status: "SELESAI",
    paymentProof: u("1554224155-6726b3ff858f"),
    createdAt: "2024-12-18T11:30:00Z",
  },
  {
    id: "to5",
    orderNo: "SW-2024-0005",
    propertyId: "tp3",
    propertyName: "Canggu Surf Loft",
    roomName: "Shared Dorm",
    guestName: "Dimas Saputra",
    guestEmail: "dimas@mail.com",
    checkIn: "2024-12-25",
    checkOut: "2024-12-26",
    guests: 1,
    total: 320000,
    status: "DIBATALKAN",
    paymentProof: null,
    createdAt: "2024-12-24T16:45:00Z",
  },
];

export const MOCK_TENANT_REVIEWS: TenantReview[] = [
  {
    id: "trv1",
    guestName: "Rina Wijaya",
    propertyName: "Villa Ubud Serenity",
    roomName: "Family Suite",
    comment: "Villa bersih, pemandangan sawah luar biasa. Recommended!",
    reply: "Terima kasih sudah menginap, Bu Rina. Ditunggu kedatangannya lagi.",
    createdAt: "2024-12-23T08:30:00Z",
  },
  {
    id: "trv2",
    guestName: "Andi Pratama",
    propertyName: "Canggu Surf Loft",
    roomName: "Loft Room",
    comment:
      "Dekat sekali dengan pantai, cocok untuk yang ingin belajar surfing.",
    reply: null,
    createdAt: "2024-12-15T10:00:00Z",
  },
];

export const MOCK_TENANT_SUMMARY: TenantSummary = {
  properties: MOCK_TENANT_PROPERTIES.length,
  rooms: MOCK_TENANT_PROPERTIES.reduce((acc, p) => acc + p.rooms.length, 0),
  pendingConfirmation: MOCK_TENANT_ORDERS.filter(
    (o) => o.status === "MENUNGGU_KONFIRMASI",
  ).length,
  pendingPayment: MOCK_TENANT_ORDERS.filter(
    (o) => o.status === "MENUNGGU_PEMBAYARAN",
  ).length,
  revenueThisMonth: MOCK_TENANT_ORDERS.filter(
    (o) => o.status === "DIKONFIRMASI" || o.status === "SELESAI",
  ).reduce((acc, o) => acc + o.total, 0),
};

export const MOCK_TENANT_PEAK_RATES: TenantPeakRate[] = [
  {
    id: "pr1",
    roomId: "tr1",
    startDate: "2024-12-24",
    endDate: "2024-12-26",
    type: "PERCENTAGE",
    value: 25,
  },
  {
    id: "pr2",
    roomId: "tr1",
    startDate: "2024-12-31",
    endDate: "2025-01-01",
    type: "NOMINAL",
    value: 500000,
  },
  {
    id: "pr3",
    roomId: "tr4",
    startDate: "2024-12-20",
    endDate: "2025-01-05",
    type: "PERCENTAGE",
    value: 30,
  },
];

export const MOCK_TENANT_BLOCKED: Record<string, string[]> = {
  tr1: ["2024-12-27", "2024-12-28"],
  tr2: ["2024-12-25"],
  tr4: ["2024-12-30"],
};