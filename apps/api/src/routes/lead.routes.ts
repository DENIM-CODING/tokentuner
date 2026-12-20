import { Router, type Router as ExpressRouter } from "express";
import { leadSchema } from "@tokentuner/shared";
import { prisma } from "../lib/prisma.js";
import { rateLimit } from "express-rate-limit";
import { sendLeadConfirmation } from "../services/email.service.js";

const router: ExpressRouter = Router();

const leadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many submissions. Please try again later.",
  },
});

router.post("/", leadLimiter, async (req, res) => {
  const result = leadSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid lead data",
      errors: result.error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      })),
    });
  }

  try {
    const lead = await prisma.lead.create({
      data: result.data,
      select: {
        id: true,
        createdAt: true,
      },
    });

    await sendLeadConfirmation({
      email: result.data.email,
    });

    return res.status(201).json({
      success: true,
      message: "Lead submitted successfully",
      data: lead,
    });
  } catch (error) {
    console.error("Lead creation failed:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to submit your details right now.",
    });
  }
});

export default router;
