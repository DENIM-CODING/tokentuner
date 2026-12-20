import express from "express";
import cors from "cors";
import helmet from "helmet";
import workloadRoutes from "./routes/workload.routes.js";
import optimizeRoutes from "./routes/optimize.routes.js";
import intakeRoutes from "./routes/intake.routes.js";

const app: express.Express = express();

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

app.get("/api/v1/health", (_req, res) => {
  res.status(200).json({
    status: "ok",
    service: "tokentuner-api",
    timestamp: new Date().toISOString(),
  });
});

export default app;
