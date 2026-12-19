import type { WorkloadLine } from "../schemas/workload.schema.js";
import type { ModelPricing } from "../pricing/types.js";

export type CostBreakdown = {
  inputCostUsd: number;
  outputCostUsd: number;
  totalCostUsd: number;
};

export type LineCostEstimate = {
  lineIndex: number;
  provider: WorkloadLine["provider"];
  model: string;

  monthlyRequests: number;
  monthlyInputTokens: number;
  monthlyOutputTokens: number;

  breakdown: CostBreakdown;
};

export type CostEstimate = {
  currency: "USD";
  lines: LineCostEstimate[];
  total: CostBreakdown;
};

export type CachingEstimate = {
  standardInputTokens: number;
  cachedInputTokens: number;
  inputCostUsd: number;
  outputCostUsd: number;
  totalCostUsd: number;
  savingsUsd: number;
};

export type BatchEstimate = {
  standardInputTokens: number;
  batchInputTokens: number;
  standardOutputTokens: number;
  batchOutputTokens: number;
  inputCostUsd: number;
  outputCostUsd: number;
  totalCostUsd: number;
  savingsUsd: number;
};

export type ModelDowngradeEstimate = {
  currentModel: string;
  recommendedModel: string;
  currentPricing: ModelPricing;
  recommendedPricing: ModelPricing;
  baselineCostUsd: number;
  optimizedCostUsd: number;
  savingsUsd: number;
};
