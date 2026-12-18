import { describe, expect, it } from "vitest";
import {
  calculateBaselineCost,
  type PricingCatalog,
  type Workload,
} from "@tokentuner/shared";

const workload: Workload = {
  lines: [
    {
      provider: "openai",
      model: "test-model",
      monthlyRequests: 100_000,
      avgInputTokens: 1_500,
      avgOutputTokens: 500,
      taskType: "chat",
      qualityRequirement: "balanced",
      repeatedPrefixShare: 0.4,
      batchEligibleShare: 0.2,
    },
  ],
};

const catalog: PricingCatalog = {
  currency: "USD",
  version: "test-v1",
  models: [
    {
      provider: "openai",
      model: "test-model",
      inputPerMillionUsd: 2,
      outputPerMillionUsd: 8,
      sourceUrl: "https://example.com/test-pricing",
      verifiedAt: "2026-12-18",
    },
  ],
};

describe("calculateBaselineCost", () => {
  it("calculates monthly input and output token volumes", () => {
    const result = calculateBaselineCost(workload, catalog);

    expect(result.lines[0].monthlyInputTokens).toBe(150_000_000);
    expect(result.lines[0].monthlyOutputTokens).toBe(50_000_000);
  });

  it("calculates input, output, and total costs correctly", () => {
    const result = calculateBaselineCost(workload, catalog);

    expect(result.total.inputCostUsd).toBe(300);
    expect(result.total.outputCostUsd).toBe(400);
    expect(result.total.totalCostUsd).toBe(700);
  });

  it("throws when pricing for a workload model is missing", () => {
    const emptyCatalog: PricingCatalog = {
      currency: "USD",
      version: "test-v1",
      models: [],
    };

    expect(() =>
      calculateBaselineCost(workload, emptyCatalog),
    ).toThrow("Pricing not found for openai/test-model");
  });

  it("aggregates costs across multiple workload lines", () => {
    const multiLineWorkload: Workload = {
        lines: [
        ...workload.lines,
        {
            ...workload.lines[0],
            model: "second-test-model",
            monthlyRequests: 50_000,
        },
        ],
    };

    const multiLineCatalog: PricingCatalog = {
        ...catalog,
        models: [
        ...catalog.models,
        {
            ...catalog.models[0],
            model: "second-test-model",
        },
        ],
    };

    const result = calculateBaselineCost(
        multiLineWorkload,
        multiLineCatalog,
    );

    expect(result.lines).toHaveLength(2);
    expect(result.total.totalCostUsd).toBe(1050);
  });
});
