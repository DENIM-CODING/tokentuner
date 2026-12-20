-- CreateTable
CREATE TABLE "DailyLlmUsage" (
    "date" TEXT NOT NULL,
    "spentUsd" DECIMAL(12,6) NOT NULL DEFAULT 0,
    "reservedUsd" DECIMAL(12,6) NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DailyLlmUsage_pkey" PRIMARY KEY ("date")
);
