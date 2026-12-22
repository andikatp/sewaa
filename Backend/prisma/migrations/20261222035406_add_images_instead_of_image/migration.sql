/*
  Warnings:

  - You are about to drop the column `picture` on the `properties` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "properties" DROP COLUMN "picture",
ADD COLUMN     "images" TEXT[];

-- AlterTable
ALTER TABLE "rooms" ADD COLUMN     "images" TEXT[];
