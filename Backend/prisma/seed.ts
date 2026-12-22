import "dotenv/config";
import { prisma } from "../src/configs/db.config.ts";
import { AdjustmentType, AuthProvider, Role } from "../src/generated/prisma/client.ts";

const SEED_IDS = {
  tenant: "11111111-1111-4111-8111-111111111111",
  user: "22222222-2222-4222-8222-222222222222",
  categoryVilla: "33333333-3333-4333-8333-333333333331",
  categoryHotel: "33333333-3333-4333-8333-333333333332",
  categoryApartment: "33333333-3333-4333-8333-333333333333",
  propertyBali: "44444444-4444-4444-8444-444444444441",
  propertyBandung: "44444444-4444-4444-8444-444444444442",
  roomBaliDeluxe: "55555555-5555-4555-8555-555555555551",
  roomBaliSuite: "55555555-5555-4555-8555-555555555552",
  roomBandungStudio: "55555555-5555-4555-8555-555555555553",
  peakBaliHoliday: "66666666-6666-4666-8666-666666666661",
  peakBandungWeekend: "66666666-6666-4666-8666-666666666662",
} as const;

async function main() {
  const now = new Date();

  const tenant = await prisma.user.upsert({
    where: { email: "tenant.seed@sewaa.test" },
    update: {},
    create: {
      id: SEED_IDS.tenant,
      name: "Sewaa Seed Tenant",
      email: "tenant.seed@sewaa.test",
      passwordHash: null,
      role: Role.TENANT,
      provider: AuthProvider.EMAIL,
      verifiedAt: now,
    },
  });

  const user = await prisma.user.upsert({
    where: { email: "user.seed@sewaa.test" },
    update: {},
    create: {
      id: SEED_IDS.user,
      name: "Sewaa Seed User",
      email: "user.seed@sewaa.test",
      passwordHash: null,
      role: Role.USER,
      provider: AuthProvider.EMAIL,
      verifiedAt: now,
    },
  });

  const [villaCategory, hotelCategory] = await Promise.all([
    prisma.propertyCategory.upsert({
      where: { id: SEED_IDS.categoryVilla },
      update: { name: "Villa" },
      create: { id: SEED_IDS.categoryVilla, name: "Villa" },
    }),
    prisma.propertyCategory.upsert({
      where: { id: SEED_IDS.categoryHotel },
      update: { name: "Hotel" },
      create: { id: SEED_IDS.categoryHotel, name: "Hotel" },
    }),
    prisma.propertyCategory.upsert({
      where: { id: SEED_IDS.categoryApartment },
      update: { name: "Apartment" },
      create: { id: SEED_IDS.categoryApartment, name: "Apartment" },
    }),
  ]);

  const baliProperty = await prisma.property.upsert({
    where: { id: SEED_IDS.propertyBali },
    update: {},
    create: {
      id: SEED_IDS.propertyBali,
      tenantId: tenant.id,
      categoryId: villaCategory.id,
      name: "Villa Indah Ubud",
      description: "Peaceful tropical villa surrounded by rice terraces in Ubud.",
      images: [
        "https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf",
        "https://images.unsplash.com/photo-1564013799919-ab600027ffc6",
      ],
      city: "Bali",
    },
  });

  const bandungProperty = await prisma.property.upsert({
    where: { id: SEED_IDS.propertyBandung },
    update: {},
    create: {
      id: SEED_IDS.propertyBandung,
      tenantId: tenant.id,
      categoryId: hotelCategory.id,
      name: "Dago Highland Stay",
      description: "Cozy mountain-view boutique stay in North Bandung.",
      images: [
        "https://images.unsplash.com/photo-1566073771259-6a8506099945",
        "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa",
      ],
      city: "Bandung",
    },
  });

  const baliDeluxeRoom = await prisma.room.upsert({
    where: { id: SEED_IDS.roomBaliDeluxe },
    update: {},
    create: {
      id: SEED_IDS.roomBaliDeluxe,
      propertyId: baliProperty.id,
      name: "Deluxe Garden Room",
      basePrice: 800_000,
      description: "King bed with private terrace overlooking the tropical garden.",
      capacity: 2,
      images: [
        "https://images.unsplash.com/photo-1611892440504-42a792e24d32",
        "https://images.unsplash.com/photo-1590490360182-c33d57733427",
      ],
    },
  });

  await prisma.room.upsert({
    where: { id: SEED_IDS.roomBaliSuite },
    update: {},
    create: {
      id: SEED_IDS.roomBaliSuite,
      propertyId: baliProperty.id,
      name: "Private Pool Suite",
      basePrice: 1_500_000,
      description: "Spacious suite with plunge pool and outdoor rain shower.",
      capacity: 4,
      images: [
        "https://images.unsplash.com/photo-1578683010236-d716f9a3f461",
        "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b",
      ],
    },
  });

  const bandungStudioRoom = await prisma.room.upsert({
    where: { id: SEED_IDS.roomBandungStudio },
    update: {},
    create: {
      id: SEED_IDS.roomBandungStudio,
      propertyId: bandungProperty.id,
      name: "Mountain View Studio",
      basePrice: 550_000,
      description: "Warm studio room with balcony facing the Bandung hills.",
      capacity: 2,
      images: [
        "https://images.unsplash.com/photo-1591088398332-8a7791972843",
        "https://images.unsplash.com/photo-1595576508898-0ad5c879a061",
      ],
    },
  });

  await prisma.peakSeasonRate.upsert({
    where: { id: SEED_IDS.peakBaliHoliday },
    update: {},
    create: {
      id: SEED_IDS.peakBaliHoliday,
      roomId: baliDeluxeRoom.id,
      startDate: new Date("2027-01-01T00:00:00.000Z"),
      endDate: new Date("2027-01-15T00:00:00.000Z"),
      adjustmentType: AdjustmentType.PERCENTAGE,
      adjustmentValue: 25,
    },
  });

  await prisma.peakSeasonRate.upsert({
    where: { id: SEED_IDS.peakBandungWeekend },
    update: {},
    create: {
      id: SEED_IDS.peakBandungWeekend,
      roomId: bandungStudioRoom.id,
      startDate: new Date("2027-01-08T00:00:00.000Z"),
      endDate: new Date("2027-01-10T00:00:00.000Z"),
      adjustmentType: AdjustmentType.NOMINAL,
      adjustmentValue: 150_000,
    },
  });

  console.log("Seed completed:", {
    tenantId: tenant.id,
    userId: user.id,
    properties: [baliProperty.name, bandungProperty.name],
  });
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
