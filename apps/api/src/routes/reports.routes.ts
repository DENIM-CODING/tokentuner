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



router.get("/share/:id", async (req, res) => {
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

    const apiUrl = process.env.API_URL ?? "http://localhost:5001";
    const clientUrl = process.env.CLIENT_URL ?? "http://localhost:5173";

    const shareUrl = `${apiUrl}/api/v1/reports/share/${encodeURIComponent(id)}`;
    const imageUrl = `${apiUrl}/api/v1/reports/${encodeURIComponent(id)}/og.png`;
    const reportUrl = `${clientUrl}/report/${encodeURIComponent(id)}`;

    const safe = (value: string) =>
      value.replace(/[&<>"']/g, (char) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[char] ?? char);

    const title = `Save ${money(savings)} per month with TokenTuner`;
    const description =
      `This LLM optimization report reduces estimated monthly costs ` +
      `from ${money(baseline)} to ${money(optimized)}.`;

    res.setHeader("Cache-Control", "public, max-age=300");

    return res.status(200).type("html").send(`
      <!DOCTYPE html>
      <html lang="en">
        <head>
          <meta charset="UTF-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <title>${safe(title)}</title>
          <meta name="description" content="${safe(description)}" />

          <meta property="og:type" content="website" />
          <meta property="og:title" content="${safe(title)}" />
          <meta property="og:description" content="${safe(description)}" />
          <meta property="og:url" content="${safe(shareUrl)}" />
          <meta property="og:image" content="${safe(imageUrl)}" />
          <meta property="og:image:width" content="1200" />
          <meta property="og:image:height" content="630" />

          <meta name="twitter:card" content="summary_large_image" />
          <meta name="twitter:title" content="${safe(title)}" />
          <meta name="twitter:description" content="${safe(description)}" />
          <meta name="twitter:image" content="${safe(imageUrl)}" />

          <meta http-equiv="refresh" content="0;url=${safe(reportUrl)}" />
        </head>
        <body>
          <p>Opening your TokenTuner report...</p>
          <a href="${safe(reportUrl)}">View report</a>
        </body>
      </html>
    `);
  } catch (error) {
    console.error("Social preview generation failed:", error);
    return res.status(500).send("Unable to generate report preview");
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
