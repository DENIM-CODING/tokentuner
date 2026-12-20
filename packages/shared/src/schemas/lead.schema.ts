import { z } from "zod";

export const leadSchema = z.object({
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address")
    .max(254),

  company: z.string().trim().max(120).optional(),

  role: z.string().trim().max(100).optional(),

  monthlySpendBand: z.enum([
    "under_50",
    "50_250",
    "250_1000",
    "1000_5000",
    "5000_plus",
    "prefer_not_to_say",
  ]).optional(),

  reportId: z.string().trim().min(1).max(100).optional(),
});

export type LeadInput = z.infer<typeof leadSchema>;
