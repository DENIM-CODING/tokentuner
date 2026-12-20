
import { beforeEach, describe, expect, it, vi } from "vitest";
import request from "supertest";

const mocks = vi.hoisted(() => ({
  createLead: vi.fn(),
}));

vi.mock("express-rate-limit", () => ({
    rateLimit: () => (_req: unknown, _res: unknown, next: () => void) => next(),
  }));

vi.mock("../lib/prisma.js", () => ({
  prisma: {
    lead: {
      create: mocks.createLead,
    },
  },
}));

import app from "../app.js";

describe("POST /api/v1/leads", () => {
    let requestCounter = 0;

    function postLead() {
        requestCounter++;

        return request(app)
        .post("/api/v1/leads")
    }
  beforeEach(() => {
    vi.clearAllMocks();

    mocks.createLead.mockResolvedValue({
      id: "test-lead-id",
      createdAt: new Date("2026-12-20T12:00:00.000Z"),
    });
  });

  it("creates a lead with valid data", async () => {
    const response = await postLead()
      .send({
        email: "developer@example.com",
        company: "Example Inc",
        role: "Developer",
        monthlySpendBand: "250_1000",
      });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.id).toBe("test-lead-id");

    expect(mocks.createLead).toHaveBeenCalledWith({
      data: {
        email: "developer@example.com",
        company: "Example Inc",
        role: "Developer",
        monthlySpendBand: "250_1000",
      },
      select: {
        id: true,
        createdAt: true,
      },
    });
  });

  it("rejects an invalid email", async () => {
    const response = await postLead()
      .send({ email: "invalid-email" });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(mocks.createLead).not.toHaveBeenCalled();
  });

  it("rejects a missing email", async () => {
    const response = await postLead()
      .send({ company: "Example Inc" });

    expect(response.status).toBe(400);
    expect(mocks.createLead).not.toHaveBeenCalled();
  });

  it("accepts optional fields being omitted", async () => {
    const response = await postLead()
      .send({ email: "developer@example.com" });

    expect(response.status).toBe(201);
    expect(mocks.createLead).toHaveBeenCalledWith({
      data: { email: "developer@example.com" },
      select: { id: true, createdAt: true },
    });
  });

  it("rejects an invalid monthly spend band", async () => {
    const response = await postLead()
      .send({
        email: "developer@example.com",
        monthlySpendBand: "invalid_band",
      });

    expect(response.status).toBe(400);
    expect(mocks.createLead).not.toHaveBeenCalled();
  });

  it("returns a server error when database insertion fails", async () => {
    mocks.createLead.mockRejectedValueOnce(
      new Error("Database connection failed"),
    );

    const consoleSpy = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});

    const response = await postLead()
      .send({ email: "developer@example.com" });

    expect(response.status).toBe(500);
    expect(response.body.success).toBe(false);

    consoleSpy.mockRestore();
  });
});
