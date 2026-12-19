import type { WorkloadLine } from "../schemas/workload.schema.js";
import type { ModelPricing, PricingCatalog } from "../pricing/types.js";
import { calculateBaselineCost, findCheapestCompatibleModel } from "./index.js";

export type ModelRoutingRecommendation =
  | {
      status: "optimized";
      currentModel: string;
      recommendedModel: string;
      currentCostUsd: number;
      recommendedCostUsd: number;
      savingsUsd: number;
      savingsPercent: number;
      reason: string;
    }
  | {
      status: "keep_current";
      currentModel: string;
      recommendedModel: null;
      currentCostUsd: number;
      recommendedCostUsd: number;
      savingsUsd: 0;
      savingsPercent: 0;
      reason: string;
    };

export function recommendModelRoute(
  line: WorkloadLine,
  currentPricing: ModelPricing,
  catalog: PricingCatalog,
): ModelRoutingRecommendation {
  const recommendation = findCheapestCompatibleModel(
    line,
    currentPricing,
    catalog,
  );

  const currentCostUsd = calculateBaselineCost(
    { lines: [line] },
    {
        currency: "USD",
        version: catalog.version,
        models: [currentPricing],
    },
    ).total.totalCostUsd;

  if (!recommendation) {
    return {
      status: "keep_current",
      currentModel: currentPricing.model,
      recommendedModel: null,
      currentCostUsd,
      recommendedCostUsd: currentCostUsd,
      savingsUsd: 0,
      savingsPercent: 0,
      reason:
        "No cheaper model meets the workload's quality and task requirements.",
    };
  }

  const savingsPercent =
    currentCostUsd > 0
      ? (recommendation.savingsUsd / currentCostUsd) * 100
      : 0;

  return {
    status: "optimized",
    currentModel: recommendation.currentModel,
    recommendedModel: recommendation.recommendedModel,
    currentCostUsd,
    recommendedCostUsd: recommendation.optimizedCostUsd,
    savingsUsd: recommendation.savingsUsd,
    savingsPercent,
    reason:
      `${recommendation.recommendedModel} is a cheaper compatible model ` +
      `that meets the ${line.qualityRequirement} quality requirement ` +
      `for ${line.taskType} tasks.`,
  };
}