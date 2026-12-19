
import type { WorkloadLine } from "../schemas/workload.schema.js";

export type ModelPricing = {
  provider: WorkloadLine["provider"];
  model: string;

  // Standard pricing, expressed per 1 million tokens.
  inputPerMillionUsd: number;
  outputPerMillionUsd: number;

  // Optional discounted rates, where officially supported.
  cachedInputPerMillionUsd?: number;
  batchInputPerMillionUsd?: number;
  batchOutputPerMillionUsd?: number;

  // Pricing provenance.
  sourceUrl: string;
  verifiedAt: string;

  qualityTier?: "frontier" | "balanced" | "budget";
  supportedTaskTypes?: WorkloadLine["taskType"][];
};

export type PricingCatalog = {
  currency: "USD";
  version: string;
  models: ModelPricing[];
};
