
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  queryRaw: vi.fn(),
  executeRaw: vi.fn(),
}));

vi.mock("../lib/prisma.js", () => ({
  prisma: {
    $queryRaw: mocks.queryRaw,
    $executeRaw: mocks.executeRaw,
  },
}));

import {
  reserveDailyBudget,
  settleDailyBudget,
  releaseDailyBudget,
} from "./llm-budget.service.js";

describe("LLM budget service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("reserves the daily budget successfully", async () => {
    mocks.queryRaw.mockResolvedValue([{ date: "2026-12-20" }]);

    const reservation = await reserveDailyBudget();

    expect(reservation).not.toBeNull();
    expect(reservation?.date).toBe(
      new Date().toISOString().slice(0, 10),
    );
    expect(reservation?.reservationId).toBeTruthy();
    expect(mocks.queryRaw).toHaveBeenCalledOnce();
  });

  it("rejects a reservation when the budget is unavailable", async () => {
    mocks.queryRaw.mockResolvedValue([]);

    const reservation = await reserveDailyBudget();

    expect(reservation).toBeNull();
  });

  it("settles a reservation with actual provider cost", async () => {
    mocks.executeRaw.mockResolvedValue(1);

    await expect(
      settleDailyBudget(
        { date: "2026-12-20", reservationId: "test-reservation" },
        0.25,
      ),
    ).resolves.toBeUndefined();

    expect(mocks.executeRaw).toHaveBeenCalledOnce();
  });

  it("rejects invalid reported costs", async () => {
    await expect(
      settleDailyBudget(
        { date: "2026-12-20", reservationId: "test-reservation" },
        -1,
      ),
    ).rejects.toThrow("Invalid reported LLM cost");

    expect(mocks.executeRaw).not.toHaveBeenCalled();
  });

  it("throws when the reservation cannot be settled", async () => {
    mocks.executeRaw.mockResolvedValue(0);

    await expect(
      settleDailyBudget(
        { date: "2026-12-20", reservationId: "unknown-reservation" },
        0.25,
      ),
    ).rejects.toThrow("Unable to reconcile LLM budget reservation");
  });

  it("releases a reservation", async () => {
    mocks.executeRaw.mockResolvedValue(1);

    await expect(
      releaseDailyBudget({
        date: "2026-12-20",
        reservationId: "test-reservation",
      }),
    ).resolves.toBeUndefined();

    expect(mocks.executeRaw).toHaveBeenCalledOnce();
  });
});
