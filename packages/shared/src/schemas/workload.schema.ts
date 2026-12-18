
import { z } from "zod";

export const workloadLineSchema = z.object({
  provider: z.enum([
    "openai",
    "anthropic",
    "google",
    "mistral",
    "deepseek",
    "groq",
    "other",
  ]),

  model: z.string().trim().min(1).max(100),

  monthlyRequests: z.number().int().positive(),

  avgInputTokens: z.number().int().nonnegative(),

  avgOutputTokens: z.number().int().nonnegative(),

  taskType: z.enum([
    "chat",
    "code",
    "summarization",
    "classification",
    "extraction",
    "reasoning",
    "other",
  ]),

  qualityRequirement: z.enum([
    "frontier",
    "balanced",
    "budget",
  ]),

  repeatedPrefixShare: z.number().min(0).max(1),

  batchEligibleShare: z.number().min(0).max(1),
});

export const workloadSchema = z.object({
  lines: z.array(workloadLineSchema).min(1).max(20),
});

export type WorkloadLine = z.infer<typeof workloadLineSchema>;
export type Workload = z.infer<typeof workloadSchema>;
