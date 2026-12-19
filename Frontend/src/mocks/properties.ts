export type Property = {
  id: string;
  name: string;
  city: string;
  picture: string | null;
  minPrice: number;
};

const u = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=800&q=70`;

export const MOCK_PROPERTIES: Property[] = [
  {
    id: "p1",
    name: "Villa Ubud Serenity",
    city: "Ubud, Bali",
    picture: u("1613490493576-7fde63acd811"),
    minPrice: 1250000,
  },
  {
    id: "p2",
    name: "The Seminyak Beach House",
    city: "Seminyak, Bali",
    picture: u("1600585154340-be6161a56a0c"),
    minPrice: 2100000,
  },
  {
    id: "p3",
    name: "Canggu Surf Loft",
    city: "Canggu, Bali",
    picture: u("1600596542815-ffad4c1539a9"),
    minPrice: 890000,
  },
  {
    id: "p4",
    name: "Jakarta Sky Residence",
    city: "Jakarta Selatan",
    picture: u("1600607687939-ce8a6c25118c"),
    minPrice: 750000,
  },
  {
    id: "p5",
    name: "Bandung Hills Retreat",
    city: "Lembang, Bandung",
    picture: u("1618773928121-c32242e63f39"),
    minPrice: 620000,
  },
  {
    id: "p6",
    name: "Yogyakarta Heritage House",
    city: "Yogyakarta",
    picture: u("1568605114967-8130f3a36994"),
    minPrice: 480000,
  },
  {
    id: "p7",
    name: "Lombok Cliff Villa",
    city: "Lombok",
    picture: u("1580587771525-78b9dba3b914"),
    minPrice: 1750000,
  },
  {
    id: "p8",
    name: "Surabaya City Apartment",
    city: "Surabaya",
    picture: u("1560448204-e02f11c3d0e2"),
    minPrice: 550000,
  },
  {
    id: "p9",
    name: "Bromo Mountain Lodge",
    city: "Malang",
    picture: u("1520250497591-112f2f40a3f4"),
    minPrice: 720000,
  },
  {
    id: "p10",
    name: "Nusa Dua Ocean Suite",
    city: "Nusa Dua, Bali",
    picture: u("1571896349842-33c89424de2d"),
    minPrice: 2400000,
  },
  {
    id: "p11",
    name: "Raja Ampat Dive Resort",
    city: "Raja Ampat",
    picture: u("1571003123894-1f0594d2b5d9"),
    minPrice: 3100000,
  },
  {
    id: "p12",
    name: "Medan Riverside Inn",
    city: "Medan",
    picture: u("1566073771259-6a8506099945"),
    minPrice: 390000,
  },
];
