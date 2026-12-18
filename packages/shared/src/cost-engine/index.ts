
import type { Workload } from "../schemas/workload.schema.js";
import type { PricingCatalog } from "../pricing/types.js";
import type {
  CostBreakdown,
  CostEstimate,
  LineCostEstimate,
} from "./types.js";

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
