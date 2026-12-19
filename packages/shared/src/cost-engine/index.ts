import type { Workload } from "../schemas/workload.schema.js";
import type { PricingCatalog } from "../pricing/types.js";
import type {
  BatchEstimate,
  CostBreakdown,
  CostEstimate,
  LineCostEstimate,
} from "./types.js";
import type { WorkloadLine } from "../schemas/workload.schema.js";
import type { ModelPricing } from "../pricing/types.js";
import type { CachingEstimate } from "./types.js";
import type { ModelDowngradeEstimate } from "./types.js";

function calculateBreakdown(
  inputTokens: number,
  outputTokens: number,
  inputRate: number,
  outputRate: number,
): CostBreakdown {
  const inputCostUsd = (inputTokens / 1_000_000) * inputRate;
  const outputCostUsd = (outputTokens / 1_000_000) * outputRate;

  return {
    inputCostUsd,
    outputCostUsd,
    totalCostUsd: inputCostUsd + outputCostUsd,
  };
}

export function calculateBaselineCost(
  workload: Workload,
  catalog: PricingCatalog,
): CostEstimate {
  const lines: LineCostEstimate[] = workload.lines.map(
    (line, index) => {
      const pricing = catalog.models.find(
        (model) =>
          model.provider === line.provider &&
          model.model === line.model,
      );

      if (!pricing) {
        throw new Error(
          `Pricing not found for ${line.provider}/${line.model}`,
        );
      }

      const monthlyInputTokens =
        line.monthlyRequests * line.avgInputTokens;

      const monthlyOutputTokens =
        line.monthlyRequests * line.avgOutputTokens;

      const breakdown = calculateBreakdown(
        monthlyInputTokens,
        monthlyOutputTokens,
        pricing.inputPerMillionUsd,
        pricing.outputPerMillionUsd,
      );

      return {
        lineIndex: index,
        provider: line.provider,
        model: line.model,
        monthlyRequests: line.monthlyRequests,
        monthlyInputTokens,
        monthlyOutputTokens,
        breakdown,
      };
    },
  );

  const total: CostBreakdown = lines.reduce(
    (accumulator, line) => ({
      inputCostUsd:
        accumulator.inputCostUsd + line.breakdown.inputCostUsd,
      outputCostUsd:
        accumulator.outputCostUsd + line.breakdown.outputCostUsd,
      totalCostUsd:
        accumulator.totalCostUsd + line.breakdown.totalCostUsd,
    }),
    {
      inputCostUsd: 0,
      outputCostUsd: 0,
      totalCostUsd: 0,
    },
  );

  return {
    currency: "USD",
    lines,
    total,
  };
}

export function calculateCachingEstimate(
  line: WorkloadLine,
  pricing: ModelPricing,
): CachingEstimate {
  if (
    line.provider !== pricing.provider ||
    line.model !== pricing.model
  ) {
    throw new Error("Workload and pricing model do not match");
  }

  const monthlyInputTokens =
    line.monthlyRequests * line.avgInputTokens;

  const cachedInputTokens =
    pricing.cachedInputPerMillionUsd === undefined
      ? 0
      : monthlyInputTokens * line.repeatedPrefixShare;

  const standardInputTokens =
    monthlyInputTokens - cachedInputTokens;

  const standardInputRate = pricing.inputPerMillionUsd;
  const cachedInputRate =
    pricing.cachedInputPerMillionUsd ?? standardInputRate;

  const standardInputCost =
    (standardInputTokens / 1_000_000) * standardInputRate;

  const cachedInputCost =
    (cachedInputTokens / 1_000_000) * cachedInputRate;

  const inputCostUsd = standardInputCost + cachedInputCost;

  const monthlyOutputTokens =
    line.monthlyRequests * line.avgOutputTokens;

  const outputCostUsd =
    (monthlyOutputTokens / 1_000_000) *
    pricing.outputPerMillionUsd;

  const baselineInputCostUsd =
    (monthlyInputTokens / 1_000_000) * standardInputRate;

  return {
    standardInputTokens,
    cachedInputTokens,
    inputCostUsd,
    outputCostUsd,
    totalCostUsd: inputCostUsd + outputCostUsd,
    savingsUsd: baselineInputCostUsd - inputCostUsd,
  };
}


export function calculateBatchEstimate(
  line: WorkloadLine,
  pricing: ModelPricing,
): BatchEstimate {
  if (
    line.provider !== pricing.provider ||
    line.model !== pricing.model
  ) {
    throw new Error("Workload and pricing model do not match");
  }

  const batchSupported =
    pricing.batchInputPerMillionUsd !== undefined &&
    pricing.batchOutputPerMillionUsd !== undefined;

  const batchShare = batchSupported
    ? line.batchEligibleShare
    : 0;

  const monthlyInputTokens =
    line.monthlyRequests * line.avgInputTokens;

  const monthlyOutputTokens =
    line.monthlyRequests * line.avgOutputTokens;

  const batchInputTokens = monthlyInputTokens * batchShare;
  const standardInputTokens =
    monthlyInputTokens - batchInputTokens;

  const batchOutputTokens = monthlyOutputTokens * batchShare;
  const standardOutputTokens =
    monthlyOutputTokens - batchOutputTokens;

  const inputCostUsd =
    (standardInputTokens / 1_000_000) *
      pricing.inputPerMillionUsd +
    (batchInputTokens / 1_000_000) *
      (pricing.batchInputPerMillionUsd ??
        pricing.inputPerMillionUsd);

  const outputCostUsd =
    (standardOutputTokens / 1_000_000) *
      pricing.outputPerMillionUsd +
    (batchOutputTokens / 1_000_000) *
      (pricing.batchOutputPerMillionUsd ??
        pricing.outputPerMillionUsd);

  const baselineCostUsd =
    (monthlyInputTokens / 1_000_000) *
      pricing.inputPerMillionUsd +
    (monthlyOutputTokens / 1_000_000) *
      pricing.outputPerMillionUsd;

  const totalCostUsd = inputCostUsd + outputCostUsd;

  return {
    standardInputTokens,
    batchInputTokens,
    standardOutputTokens,
    batchOutputTokens,
    inputCostUsd,
    outputCostUsd,
    totalCostUsd,
    savingsUsd: baselineCostUsd - totalCostUsd,
  };
}

export function findCheapestCompatibleModel(
  line: WorkloadLine,
  currentPricing: ModelPricing,
  catalog: PricingCatalog,
): ModelDowngradeEstimate | null {
  const qualityRank = {
    budget: 1,
    balanced: 2,
    frontier: 3,
  };

  const requiredQuality = qualityRank[line.qualityRequirement];

  const inputTokens =
    line.monthlyRequests * line.avgInputTokens;

  const outputTokens =
    line.monthlyRequests * line.avgOutputTokens;

  const calculateCost = (pricing: ModelPricing): number =>
    (inputTokens / 1_000_000) * pricing.inputPerMillionUsd +
    (outputTokens / 1_000_000) * pricing.outputPerMillionUsd;

  const baselineCostUsd = calculateCost(currentPricing);

  const candidates = catalog.models
    .filter((candidate) => {
      if (
        candidate.provider === currentPricing.provider &&
        candidate.model === currentPricing.model
      ) {
        return false;
      }

      if (
        candidate.qualityTier === undefined ||
        qualityRank[candidate.qualityTier] < requiredQuality
      ) {
        return false;
      }

      return candidate.supportedTaskTypes?.includes(line.taskType) ?? false;
    })
    .map((candidate) => ({
      candidate,
      cost: calculateCost(candidate),
    }))
    .filter(({ cost }) => cost < baselineCostUsd)
    .sort((a, b) => a.cost - b.cost);

  const best = candidates[0];

  if (!best) {
    return null;
  }

  return {
    currentModel: currentPricing.model,
    recommendedModel: best.candidate.model,
    currentPricing,
    recommendedPricing: best.candidate,
    baselineCostUsd,
    optimizedCostUsd: best.cost,
    savingsUsd: baselineCostUsd - best.cost,
  };
}


