import { Router, type Router as ExpressRouter } from "express";
import { workloadSchema } from "@tokentuner/shared";

const router: ExpressRouter = Router();

router.post("/validate", (req, res) => {
  const result = workloadSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid workload data",
      errors: result.error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      })),
    });
  }

  return res.status(200).json({
    success: true,
    message: "Workload validated successfully",
    data: result.data,
  });
});

export default router;