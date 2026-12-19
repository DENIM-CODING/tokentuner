import { describe, expect, it } from "vitest";
import {
  calculateBaselineCost,
  calculateBatchEstimate,
  calculateCachingEstimate,
  findCheapestCompatibleModel,
  type ModelPricing,
  type PricingCatalog,
  type Workload,
} from "@tokentuner/shared";
import { calculateCombinedOptimization } from "@tokentuner/shared";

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

  it("calculates prompt caching savings correctly", () => {
    const pricing = {
      ...catalog.models[0],
      cachedInputPerMillionUsd: 0.5,
    };

    const result = calculateCachingEstimate(
      workload.lines[0],
      pricing,
    );

    expect(result.cachedInputTokens).toBe(60_000_000);
    expect(result.standardInputTokens).toBe(90_000_000);
    expect(result.inputCostUsd).toBe(210);
    expect(result.outputCostUsd).toBe(400);
    expect(result.savingsUsd).toBe(90);
  });

  it("does not claim caching savings when unsupported", () => {
    const result = calculateCachingEstimate(
      workload.lines[0],
      catalog.models[0],
    );

    expect(result.cachedInputTokens).toBe(0);
    expect(result.savingsUsd).toBe(0);
    expect(result.totalCostUsd).toBe(700);
  });

  it("calculates batch processing savings correctly", () => {
    const pricing = {
      ...catalog.models[0],
      batchInputPerMillionUsd: 1,
      batchOutputPerMillionUsd: 4,
    };

    const result = calculateBatchEstimate(
      workload.lines[0],
      pricing,
    );

    expect(result.batchInputTokens).toBe(30_000_000);
    expect(result.standardInputTokens).toBe(120_000_000);
    expect(result.batchOutputTokens).toBe(10_000_000);
    expect(result.standardOutputTokens).toBe(40_000_000);

    expect(result.inputCostUsd).toBe(270);
    expect(result.outputCostUsd).toBe(360);
    expect(result.totalCostUsd).toBe(630);
    expect(result.savingsUsd).toBe(70);
  });

  it("does not claim batch savings when unsupported", () => {
    const result = calculateBatchEstimate(
      workload.lines[0],
      catalog.models[0],
    );

    expect(result.batchInputTokens).toBe(0);
    expect(result.batchOutputTokens).toBe(0);
    expect(result.savingsUsd).toBe(0);
    expect(result.totalCostUsd).toBe(700);
  });

  it("selects the cheapest compatible model", () => {
    const currentPricing: ModelPricing = {
      ...catalog.models[0],
      qualityTier: "frontier",
      supportedTaskTypes: ["chat"],
    };

    const cheaperModel: ModelPricing = {
      ...catalog.models[0],
      model: "cheaper-model",
      inputPerMillionUsd: 1,
      outputPerMillionUsd: 4,
      qualityTier: "balanced",
      supportedTaskTypes: ["chat"],
    };

    const testCatalog: PricingCatalog = {
      ...catalog,
      models: [currentPricing, cheaperModel],
    };

    const result = findCheapestCompatibleModel(
      workload.lines[0],
      currentPricing,
      testCatalog,
    );

    expect(result?.recommendedModel).toBe("cheaper-model");
    expect(result?.baselineCostUsd).toBe(700);
    expect(result?.optimizedCostUsd).toBe(350);
    expect(result?.savingsUsd).toBe(350);
  });

  it("rejects models below the required quality tier", () => {
    const currentPricing: ModelPricing = {
      ...catalog.models[0],
      qualityTier: "frontier",
      supportedTaskTypes: ["chat"],
    };

    const budgetModel: ModelPricing = {
      ...catalog.models[0],
      model: "budget-model",
      inputPerMillionUsd: 0.5,
      outputPerMillionUsd: 1,
      qualityTier: "budget",
      supportedTaskTypes: ["chat"],
    };

    const result = findCheapestCompatibleModel(
      workload.lines[0],
      currentPricing,
      {
        ...catalog,
        models: [currentPricing, budgetModel],
      },
    );

    expect(result).toBeNull();
  });

  it("combines caching and batch savings without double-counting", () => {
    const line = workload.lines[0];

    const pricing: ModelPricing = {
      ...catalog.models[0],
      cachedInputPerMillionUsd: 0.5,
      batchInputPerMillionUsd: 1,
      batchOutputPerMillionUsd: 4,
    };

    const result = calculateCombinedOptimization(line, pricing);

    expect(result.batchShareApplied).toBe(0.2);
    expect(result.cachingShareApplied).toBeCloseTo(0.32);
    expect(result.optimizedCostUsd).toBeLessThan(result.baselineCostUsd);
    expect(result.totalSavingsUsd).toBeCloseTo(
      result.batchSavingsUsd + result.cachingSavingsUsd,
    );
  });

  it("does not apply unsupported caching or batch pricing", () => {
    const result = calculateCombinedOptimization(
      workload.lines[0],
      catalog.models[0],
    );

    expect(result.batchShareApplied).toBe(0);
    expect(result.cachingShareApplied).toBe(0);
    expect(result.totalSavingsUsd).toBe(0);
  });

  it("calculates Meterline commitment as a separate 20% list-price option", () => {
    const result = calculateCombinedOptimization(
      workload.lines[0],
      catalog.models[0],
    );

    expect(result.meterlineCostUsd).toBeCloseTo(
      result.baselineCostUsd * 0.8,
    );
    expect(result.meterlineSavingsUsd).toBeCloseTo(
      result.baselineCostUsd * 0.2,
    );
  });

});
