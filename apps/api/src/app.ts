import express from "express";
import cors from "cors";
import helmet from "helmet";
import { prisma } from "./lib/prisma.js";
import workloadRoutes from "./routes/workload.routes.js";
import optimizeRoutes from "./routes/optimize.routes.js";
import intakeRoutes from "./routes/intake.routes.js";
import leadRoutes from "./routes/lead.routes.js";
import reportsRoutes from "./routes/reports.routes.js";

const app: express.Express = express();
app.set("trust proxy", 1);

app.use(helmet());

app.use(
  cors({
    origin: process.env.CLIENT_URL ?? "http://localhost:5173",
    credentials: true,
  }),
);

app.use(express.json({ limit: "100kb" }));

app.use("/api/v1/workloads", workloadRoutes);
app.use("/api/v1/optimize", optimizeRoutes);
app.use("/api/v1/intake", intakeRoutes);
app.use("/api/v1/leads", leadRoutes);
app.use("/api/v1/reports", reportsRoutes);

app.get("/api/v1/health", (_req, res) => {
  res.status(200).json({
    status: "ok",
    service: "tokentuner-api",
    timestamp: new Date().toISOString(),
  });
});

app.get("/api/v1/health/db", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    res.status(200).json({
      status: "ok",
      database: "connected",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Database health check failed:", error);

    res.status(503).json({
      status: "error",
      database: "disconnected",
    });
  }
});

export default app;
