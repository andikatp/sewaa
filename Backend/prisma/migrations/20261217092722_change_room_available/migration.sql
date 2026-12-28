/*
  Warnings:

  - You are about to drop the `room_availability` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "room_availability" DROP CONSTRAINT "room_availability_roomId_fkey";

-- DropTable
DROP TABLE "room_availability";

-- CreateTable
CREATE TABLE "room_blocked_dates" (
    "id" TEXT NOT NULL,
    "roomId" TEXT NOT NULL,
    "date" DATE NOT NULL,

    CONSTRAINT "room_blocked_dates_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "room_blocked_dates_roomId_date_key" ON "room_blocked_dates"("roomId", "date");

-- AddForeignKey
ALTER TABLE "room_blocked_dates" ADD CONSTRAINT "room_blocked_dates_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES "rooms"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
