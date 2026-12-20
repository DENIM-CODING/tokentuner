/*
  Warnings:

  - A unique constraint covering the columns `[reservationId]` on the table `DailyLlmUsage` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "DailyLlmUsage" ADD COLUMN     "reservationId" TEXT,
ADD COLUMN     "reservedAt" TIMESTAMP(3);

-- CreateIndex
CREATE UNIQUE INDEX "DailyLlmUsage_reservationId_key" ON "DailyLlmUsage"("reservationId");
