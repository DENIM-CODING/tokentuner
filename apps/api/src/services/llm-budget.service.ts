import { randomUUID } from "node:crypto";
import { prisma } from "../lib/prisma.js";

const DAILY_BUDGET_USD = 5;

export type BudgetReservation = {
  date: string;
  reservationId: string;
};

export async function reserveDailyBudget(): Promise<BudgetReservation | null> {
  const date = new Date().toISOString().slice(0, 10);
  const reservationId = randomUUID();

  const rows = await prisma.$queryRaw<{ date: string }[]>`
    INSERT INTO "DailyLlmUsage"
      ("date", "spentUsd", "reservedUsd", "reservationId", "reservedAt", "updatedAt")
    VALUES
      (${date}, 0, ${DAILY_BUDGET_USD}, ${reservationId}, NOW(), NOW())
    ON CONFLICT ("date")
    DO UPDATE SET
      "reservedUsd" = ${DAILY_BUDGET_USD} - "DailyLlmUsage"."spentUsd",
      "reservationId" = ${reservationId},
      "reservedAt" = NOW(),
      "updatedAt" = NOW()
    WHERE
      "DailyLlmUsage"."reservedUsd" = 0
      AND "DailyLlmUsage"."spentUsd" < ${DAILY_BUDGET_USD}
    RETURNING "date"
  `;

  return rows.length > 0 ? { date, reservationId } : null;
}

export async function settleDailyBudget(
  reservation: BudgetReservation,
  actualCostUsd: number,
): Promise<void> {
  if (!Number.isFinite(actualCostUsd) || actualCostUsd < 0) {
    throw new Error("Invalid reported LLM cost");
  }

  const updated = await prisma.$executeRaw`
    UPDATE "DailyLlmUsage"
    SET
      "spentUsd" = "spentUsd" + ${actualCostUsd},
      "reservedUsd" = 0,
      "reservationId" = NULL,
      "reservedAt" = NULL,
      "updatedAt" = NOW()
    WHERE
      "date" = ${reservation.date}
      AND "reservationId" = ${reservation.reservationId}
  `;

  if (updated !== 1) {
    throw new Error("Unable to reconcile LLM budget reservation");
  }
}

export async function releaseDailyBudget(
  reservation: BudgetReservation,
): Promise<void> {
  await prisma.$executeRaw`
    UPDATE "DailyLlmUsage"
    SET
      "reservedUsd" = 0,
      "reservationId" = NULL,
      "reservedAt" = NULL,
      "updatedAt" = NOW()
    WHERE
      "date" = ${reservation.date}
      AND "reservationId" = ${reservation.reservationId}
  `;
}
