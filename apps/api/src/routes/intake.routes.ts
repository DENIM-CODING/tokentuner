
import { Router, type Router as ExpressRouter } from "express";
import { z } from "zod";
import { extractWorkload } from "../services/intake.service.js";

const router: ExpressRouter = Router();

const requestSchema = z.object({
  description: z.string().trim().min(10).max(3000),
});

router.post("/", async (req, res) => {
  const input = requestSchema.safeParse(req.body);

  if (!input.success) {
    return res.status(400).json({
      success: false,
      message: "Please provide a description between 10 and 3000 characters.",
    });
  }

  try {
    const result = await extractWorkload(input.data.description);

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error(
      "AI intake failed:",
      error instanceof Error ? error.message : "Unknown error",
    );

    return res.status(502).json({
      success: false,
      message: "AI extraction failed. Please enter your workload manually.",
    });
  }
});

export default router;
