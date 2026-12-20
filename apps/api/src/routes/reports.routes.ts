import { Router, type Router as ExpressRouter } from "express";
import { prisma } from "../lib/prisma.js";
import { Resvg } from "@resvg/resvg-js";

const router: ExpressRouter = Router();


function escapeXml(value: string): string {
  return value.replace(/[<>&'"]/g, (char) => {
    const entities: Record<string, string> = {
      "<": "&lt;",
      ">": "&gt;",
      "&": "&amp;",
      "'": "&apos;",
      '"': "&quot;",
    };

    return entities[char] ?? char;
  });
}

router.get("/:id/og.png", async (req, res) => {
  const { id } = req.params;

  if (typeof id !== "string" || !id.trim()) {
    return res.status(400).send("Invalid report ID");
  }

  try {
    const report = await prisma.report.findUnique({
      where: { id },
      select: { result: true },
    });

    if (!report) {
      return res.status(404).send("Report not found");
    }

    const result = report.result as {
      totals?: {
        baselineCostUsd?: number;
        optimizedCostUsd?: number;
        totalSavingsUsd?: number;
      };
    };

    const totals = result.totals;

    const savings = Number(totals?.totalSavingsUsd ?? 0);
    const baseline = Number(totals?.baselineCostUsd ?? 0);
    const optimized = Number(totals?.optimizedCostUsd ?? 0);

    const money = (value: number) =>
      `$${value.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`;

    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg"
           width="1200" height="630" viewBox="0 0 1200 630">
        <defs>
          <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#101827"/>
            <stop offset="100%" stop-color="#172554"/>
          </linearGradient>
        </defs>

        <rect width="1200" height="630" fill="url(#bg)"/>

        <text x="80" y="105" fill="#ffffff"
              font-family="Arial" font-size="38" font-weight="bold">
          TokenTuner
        </text>

        <text x="80" y="190" fill="#cbd5e1"
              font-family="Arial" font-size="30">
          Your LLM cost optimization report
        </text>

        <text x="80" y="330" fill="#ffffff"
              font-family="Arial" font-size="88" font-weight="bold">
          ${escapeXml(money(savings))}
        </text>

        <text x="80" y="390" fill="#86efac"
              font-family="Arial" font-size="30">
          Potential monthly savings
        </text>

        <rect x="80" y="450" width="480" height="105"
              rx="18" fill="#ffffff" fill-opacity="0.09"/>

        <text x="110" y="492" fill="#cbd5e1"
              font-family="Arial" font-size="21">
          Current monthly cost
        </text>
        <text x="110" y="530" fill="#ffffff"
              font-family="Arial" font-size="30" font-weight="bold">
          ${escapeXml(money(baseline))}
        </text>

        <rect x="590" y="450" width="480" height="105"
              rx="18" fill="#ffffff" fill-opacity="0.09"/>

        <text x="620" y="492" fill="#cbd5e1"
              font-family="Arial" font-size="21">
          Optimized monthly cost
        </text>
        <text x="620" y="530" fill="#ffffff"
              font-family="Arial" font-size="30" font-weight="bold">
          ${escapeXml(money(optimized))}
        </text>

        <text x="80" y="595" fill="#94a3b8"
              font-family="Arial" font-size="18">
          Optimize your LLM spend with TokenTuner
        </text>
      </svg>
    `;

    const png = new Resvg(svg, {
      fitTo: { mode: "width", value: 1200 },
    }).render().asPng();

    res.setHeader("Content-Type", "image/png");
    res.setHeader("Cache-Control", "public, max-age=3600");
    return res.status(200).send(png);
  } catch (error) {
    console.error("OG image generation failed:", error);
    return res.status(500).send("Unable to generate report image");
  }
});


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
