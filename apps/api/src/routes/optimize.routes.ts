import { Router, type Router as ExpressRouter } from "express";
import {
  workloadSchema,
  pricingCatalog,
  calculateCombinedOptimization,
  recommendModelRoute,
} from "@tokentuner/shared";
import { Prisma } from "../generated/prisma/client.js";
import { prisma } from "../lib/prisma.js";


const router: ExpressRouter = Router();

router.post("/", async (req, res) => {
  const parsed = workloadSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid workload data",
      errors: parsed.error.issues,
    });
  }

  try {
    const estimates = parsed.data.lines.map((line) => {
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

    const modelRoutingRecommendations = parsed.data.lines.map((line) => {
      const currentPricing = pricingCatalog.models.find(
        (model) =>
          model.provider === line.provider &&
          model.model === line.model,
      );
    
      if (!currentPricing) {
        throw new Error(
          `Pricing unavailable for ${line.provider}/${line.model}`,
        );
      }
    
      return recommendModelRoute(line, currentPricing, pricingCatalog);
    });

    const totals = estimates.reduce(
      (acc, estimate) => ({
        baselineCostUsd: acc.baselineCostUsd + estimate.baselineCostUsd,
        optimizedCostUsd: acc.optimizedCostUsd + estimate.optimizedCostUsd,
        totalSavingsUsd: acc.totalSavingsUsd + estimate.totalSavingsUsd,
        meterlineCostUsd: acc.meterlineCostUsd + estimate.meterlineCostUsd,
        meterlineSavingsUsd: acc.meterlineSavingsUsd + estimate.meterlineSavingsUsd,
        batchSavingsUsd: acc.batchSavingsUsd + estimate.batchSavingsUsd,
        cachingSavingsUsd: acc.cachingSavingsUsd + estimate.cachingSavingsUsd,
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

    const reportData = {
      currency: "USD",
      estimates,
      totals,
      modelRoutingRecommendations,
    };

    const report = await prisma.report.create({
      data: {
        workloads: parsed.data as unknown as Prisma.InputJsonValue,
        result: reportData as unknown as Prisma.InputJsonValue,
      },
      select: { id: true },
    });

    return res.status(200).json({
      success: true,
      data: {
        reportId: report.id,
        ...reportData,
      },
    });
  } catch (error) {
    console.error("Optimization failed:", error);

    return res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Unable to calculate optimization",
    });
  }
});

export default router;
