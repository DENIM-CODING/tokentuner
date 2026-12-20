import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

type ReportData = {
  id: string;
  workloads: {
    lines: {
      provider: string;
      model: string;
      monthlyRequests: number;
      avgInputTokens: number;
      avgOutputTokens: number;
    }[];
  };
  result: {
    currency: string;
    totals: {
      baselineCostUsd: number;
      optimizedCostUsd: number;
      totalSavingsUsd: number;
      meterlineCostUsd: number;
      meterlineSavingsUsd: number;
      batchSavingsUsd: number;
      cachingSavingsUsd: number;
    };
  };
  createdAt: string;
};

function ReportPage() {
  const { id } = useParams();
  const [report, setReport] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadReport() {
      try {
        const apiUrl =
          import.meta.env.VITE_API_URL ?? "http://localhost:5001";

        const response = await fetch(
          `${apiUrl}/api/v1/reports/${encodeURIComponent(id ?? "")}`,
        );
        const payload = await response.json();

        if (!response.ok || !payload.success) {
          throw new Error(payload.message ?? "Unable to load report");
        }

        setReport(payload.data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Unable to load report",
        );
      } finally {
        setLoading(false);
      }
    }

    void loadReport();
  }, [id]);

  const money = (value: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 2,
    }).format(value);

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background text-foreground">
        Loading report...
      </main>
    );
  }

  if (error || !report) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background px-5 text-foreground">
        <h1 className="text-2xl font-bold">Report unavailable</h1>
        <p className="text-sm text-muted-foreground">
          {error || "This report could not be found."}
        </p>
        <Link to="/" className="text-primary underline">
          Create your own report
        </Link>
      </main>
    );
  }

  const totals = report.result.totals;
  const savingsPercentage =
    totals.baselineCostUsd > 0
      ? (totals.totalSavingsUsd / totals.baselineCostUsd) * 100
      : 0;

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-5xl px-5 py-12">
        <header className="mb-10">
          <p className="text-sm font-semibold tracking-wider text-primary">
            TOKENTUNER · SHARED REPORT
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            LLM cost optimization report
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Generated {new Date(report.createdAt).toLocaleDateString()}
          </p>
        </header>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-border bg-card p-5">
            <p className="text-sm text-muted-foreground">Current monthly cost</p>
            <p className="mt-2 text-2xl font-bold">
              {money(totals.baselineCostUsd)}
            </p>
          </div>
          <div className="rounded-xl border border-border bg-card p-5">
            <p className="text-sm text-muted-foreground">Optimized monthly cost</p>
            <p className="mt-2 text-2xl font-bold">
              {money(totals.optimizedCostUsd)}
            </p>
          </div>
          <div className="rounded-xl border border-border bg-card p-5">
            <p className="text-sm text-muted-foreground">Monthly savings</p>
            <p className="mt-2 text-2xl font-bold text-primary">
              {money(totals.totalSavingsUsd)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {savingsPercentage.toFixed(1)}% reduction
            </p>
          </div>
          <div className="rounded-xl border border-border bg-card p-5">
            <p className="text-sm text-muted-foreground">Annual savings</p>
            <p className="mt-2 text-2xl font-bold">
              {money(totals.totalSavingsUsd * 12)}
            </p>
          </div>
        </section>

        <section className="mt-6 rounded-xl border border-border bg-card p-6">
          <h2 className="text-lg font-semibold">Savings breakdown</h2>
          <div className="mt-5 space-y-4">
            <div className="flex justify-between text-sm">
              <span>Batch processing</span>
              <strong>{money(totals.batchSavingsUsd)}</strong>
            </div>
            <div className="flex justify-between text-sm">
              <span>Prompt caching</span>
              <strong>{money(totals.cachingSavingsUsd)}</strong>
            </div>
          </div>
        </section>

        <section className="mt-6 rounded-xl border border-border bg-card p-6">
          <h2 className="text-lg font-semibold">Workloads analyzed</h2>
          <div className="mt-4 space-y-3">
            {report.workloads.lines.map((line, index) => (
              <div
                key={index}
                className="rounded-lg border border-border p-4"
              >
                <p className="font-medium">
                  {line.provider} / {line.model}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {line.monthlyRequests.toLocaleString()} monthly requests
                  {" · "}
                  {line.avgInputTokens.toLocaleString()} input tokens
                  {" · "}
                  {line.avgOutputTokens.toLocaleString()} output tokens
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-6 rounded-xl border border-primary/30 bg-primary/5 p-6">
          <h2 className="text-lg font-semibold">Explore your own LLM savings</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Analyze your workloads and discover opportunities to reduce
            inference costs.
          </p>
          <Link
            to="/"
            className="mt-4 inline-flex rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90"
          >
            Optimize your workloads
          </Link>
        </section>

        <p className="mt-8 text-xs leading-relaxed text-muted-foreground">
          Estimates are based on the pricing catalogue and workload assumptions
          provided. Actual costs may vary based on provider pricing changes,
          usage patterns, cache eligibility and batch availability.
        </p>
      </div>
    </main>
  );
}

export default ReportPage;
