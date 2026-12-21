import type { PricingCatalog } from "./types.js";

const budgetTasks = [
  "chat",
  "summarization",
  "classification",
  "extraction",
] as const;

const balancedTasks = [
  ...budgetTasks,
  "code",
  "reasoning",
] as const;

const frontierTasks = [
  ...balancedTasks,
  "other",
] as const;

export const pricingCatalog: PricingCatalog = {
  currency: "USD",
  version: "2026-12-19",
  models: [
    {
      provider: "openai",
      model: "gpt-6.1-terra",
      inputPerMillionUsd: 1,
      outputPerMillionUsd: 5,
      cachedInputPerMillionUsd: 0.05,
      batchInputPerMillionUsd: 0.5,
      batchOutputPerMillionUsd: 2.5,
      qualityTier: "frontier",
      supportedTaskTypes: [...frontierTasks],
      sourceUrl: "https://developers.openai.com/api/docs/pricing",
      verifiedAt: "2026-12-19",
    },
    {
      provider: "openai",
      model: "gpt-6-luna",
      inputPerMillionUsd: 0.1,
      outputPerMillionUsd: 0.5,
      cachedInputPerMillionUsd: 0.01,
      batchInputPerMillionUsd: 0.05,
      batchOutputPerMillionUsd: 0.25,
      qualityTier: "budget",
      supportedTaskTypes: [...budgetTasks],
      sourceUrl: "https://developers.openai.com/api/docs/pricing",
      verifiedAt: "2026-12-19",
    },
    {
      provider: "anthropic",
      model: "claude-sonnet-5-5",
      inputPerMillionUsd: 2,
      outputPerMillionUsd: 10,
      cachedInputPerMillionUsd: 0.1,
      batchInputPerMillionUsd: 1,
      batchOutputPerMillionUsd: 5,
      qualityTier: "frontier",
      supportedTaskTypes: [...frontierTasks],
      sourceUrl: "https://platform.claude.com/docs/en/about-claude/pricing",
      verifiedAt: "2026-12-19",
    },
    {
      provider: "deepseek",
      model: "deepseek-flash",
      inputPerMillionUsd: 0.15,
      outputPerMillionUsd: 0.6,
      cachedInputPerMillionUsd: 0.003,
      qualityTier: "budget",
      supportedTaskTypes: [...budgetTasks],
      sourceUrl: "https://api-docs.deepseek.com/quick_start/pricing/",
      verifiedAt: "2026-12-19",
    },
    {
      provider: "deepseek",
      model: "deepseek-v4-pro",
      inputPerMillionUsd: 0.66,
      outputPerMillionUsd: 1.98,
      cachedInputPerMillionUsd: 0.022,
      qualityTier: "balanced",
      supportedTaskTypes: [...balancedTasks],
      sourceUrl: "https://api-docs.deepseek.com/quick_start/pricing/",
      verifiedAt: "2026-12-19",
    },
  ],
};
