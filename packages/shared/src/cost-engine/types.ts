
import type { WorkloadLine } from "../schemas/workload.schema.js";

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
