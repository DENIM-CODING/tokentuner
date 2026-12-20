import { Router, type Router as ExpressRouter } from "express";
import {
  workloadSchema,
  pricingCatalog,
  calculateCombinedOptimization,
} from "@tokentuner/shared";

const router: ExpressRouter = Router();

router.post("/", (req, res) => {
  const result = workloadSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid workload data",
      errors: result.error.issues,
    });
  }

  try {
    const estimates = result.data.lines.map((line) => {
      const pricing = pricingCatalog.models.find(
        (model) =>
          model.provider === line.provider &&
          model.model === line.model,
      );

      if (!pricing) {
        throw new Error(
          `Pricing unavailable for ${line.provider}/${line.model}`,
        );
      }

      return calculateCombinedOptimization(line, pricing);
    });

    const totals = estimates.reduce(
      (acc, estimate) => ({
        baselineCostUsd:
          acc.baselineCostUsd + estimate.baselineCostUsd,
        optimizedCostUsd:
          acc.optimizedCostUsd + estimate.optimizedCostUsd,
        totalSavingsUsd:
          acc.totalSavingsUsd + estimate.totalSavingsUsd,
        meterlineCostUsd:
          acc.meterlineCostUsd + estimate.meterlineCostUsd,
        meterlineSavingsUsd:
          acc.meterlineSavingsUsd + estimate.meterlineSavingsUsd,
        batchSavingsUsd:
          acc.batchSavingsUsd + estimate.batchSavingsUsd,
        cachingSavingsUsd:
          acc.cachingSavingsUsd + estimate.cachingSavingsUsd,
      }),
      {
        baselineCostUsd: 0,
        optimizedCostUsd: 0,
        totalSavingsUsd: 0,
        meterlineCostUsd: 0,
        meterlineSavingsUsd: 0,
        batchSavingsUsd: 0,
        cachingSavingsUsd: 0,
      },
    );

    return res.status(200).json({
      success: true,
      data: {
        currency: "USD",
        estimates,
        totals,
      },
    });
  } catch (error) {
    return res.status(422).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Unable to calculate optimization",
    });
  }
});

export default router;