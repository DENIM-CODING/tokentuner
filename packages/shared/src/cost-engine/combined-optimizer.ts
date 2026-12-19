import type { WorkloadLine } from "../schemas/workload.schema.js";
import type { ModelPricing } from "../pricing/types.js";

export type CombinedOptimizationEstimate = {
  baselineCostUsd: number;
  optimizedCostUsd: number;
  totalSavingsUsd: number;
  batchSavingsUsd: number;
  cachingSavingsUsd: number;
  batchShareApplied: number;
  cachingShareApplied: number;
  meterlineCostUsd: number;
  meterlineSavingsUsd: number;
};

export function calculateCombinedOptimization(
  line: WorkloadLine,
  pricing: ModelPricing,
): CombinedOptimizationEstimate {
  if (
    line.provider !== pricing.provider ||
    line.model !== pricing.model
  ) {
    throw new Error("Workload and pricing model do not match");
  }

  const inputTokens = line.monthlyRequests * line.avgInputTokens;
  const outputTokens = line.monthlyRequests * line.avgOutputTokens;

  const inputRate = pricing.inputPerMillionUsd;
  const outputRate = pricing.outputPerMillionUsd;

  const baselineInputCost = (inputTokens / 1_000_000) * inputRate;
  const baselineOutputCost = (outputTokens / 1_000_000) * outputRate;
  const baselineCostUsd = baselineInputCost + baselineOutputCost;

  // Batch gets its own mutually exclusive share of the workload.
  const supportsBatch =
    pricing.batchInputPerMillionUsd !== undefined &&
    pricing.batchOutputPerMillionUsd !== undefined;

  const batchShareApplied = supportsBatch ? line.batchEligibleShare : 0;
  const nonBatchShare = 1 - batchShareApplied;

  // Caching is applied only to the non-batch portion.
  const supportsCaching =
    pricing.cachedInputPerMillionUsd !== undefined;

  const cachingShareApplied = supportsCaching
    ? line.repeatedPrefixShare * nonBatchShare
    : 0;

  const uncachedNonBatchShare =
    nonBatchShare - cachingShareApplied;

  const batchInputCost =
    (inputTokens * batchShareApplied / 1_000_000) *
    (pricing.batchInputPerMillionUsd ?? inputRate);

  const batchOutputCost =
    (outputTokens * batchShareApplied / 1_000_000) *
    (pricing.batchOutputPerMillionUsd ?? outputRate);

  const cachedInputCost =
    (inputTokens * cachingShareApplied / 1_000_000) *
    (pricing.cachedInputPerMillionUsd ?? inputRate);

  const regularInputCost =
    (inputTokens * uncachedNonBatchShare / 1_000_000) * inputRate;

  const regularOutputCost =
    (outputTokens * nonBatchShare / 1_000_000) * outputRate;

  const optimizedCostUsd =
    batchInputCost +
    batchOutputCost +
    cachedInputCost +
    regularInputCost +
    regularOutputCost;

  const batchSavingsUsd =
    ((inputTokens * batchShareApplied / 1_000_000) * inputRate +
      (outputTokens * batchShareApplied / 1_000_000) * outputRate) -
    batchInputCost -
    batchOutputCost;

  const cachingSavingsUsd =
    (inputTokens * cachingShareApplied / 1_000_000) * inputRate -
    cachedInputCost;

  // Separate alternative: 20% off list price, not stacked with provider discounts.
  const meterlineCostUsd = baselineCostUsd * 0.8;
  const meterlineSavingsUsd = baselineCostUsd - meterlineCostUsd;

  return {
    baselineCostUsd,
    optimizedCostUsd,
    totalSavingsUsd: baselineCostUsd - optimizedCostUsd,
    batchSavingsUsd,
    cachingSavingsUsd,
    batchShareApplied,
    cachingShareApplied,
    meterlineCostUsd,
    meterlineSavingsUsd,
  };
}