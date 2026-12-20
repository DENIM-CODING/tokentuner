
import { Router, type Router as ExpressRouter } from "express";
import { prisma } from "../lib/prisma.js";

const router: ExpressRouter = Router();

router.get("/:id", async (req, res) => {
  const { id } = req.params;

  if (typeof id !== "string" || !id.trim()) {
    return res.status(400).json({
      success: false,
      message: "Invalid report ID",
    });
  }

  try {
    const report = await prisma.report.findUnique({
      where: { id },
      select: {
        id: true,
        workloads: true,
        result: true,
        createdAt: true,
      },
    });

    if (!report) {
      return res.status(404).json({
        success: false,
        message: "Report not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: report,
    });
  } catch (error) {
    console.error("Report retrieval failed:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve report",
    });
  }
});

export default router;
