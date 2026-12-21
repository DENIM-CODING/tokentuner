import { useEffect, useState } from "react";

type Provider = "openai" | "anthropic" | "deepseek";

type WorkloadLine = {
  provider: Provider;
  model: string;
  monthlyRequests: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType: string;
  qualityRequirement: "frontier" | "balanced" | "budget";
  repeatedPrefixShare: number;
  batchEligibleShare: number;
};

type OptimizationResult = {
  reportId: string;
  currency: string;
  estimates: {
    baselineCostUsd: number;
    optimizedCostUsd: number;
    totalSavingsUsd: number;
    batchSavingsUsd: number;
    cachingSavingsUsd: number;
    batchShareApplied: number;
    cachingShareApplied: number;
    meterlineCostUsd: number;
    meterlineSavingsUsd: number;
  }[];
  totals: {
    baselineCostUsd: number;
    optimizedCostUsd: number;
    totalSavingsUsd: number;
    batchSavingsUsd: number;
    cachingSavingsUsd: number;
    meterlineCostUsd: number;
    meterlineSavingsUsd: number;
  };
  modelRoutingRecommendations: {
    status: "optimized" | "keep_current";
    currentModel: string;
    recommendedModel: string | null;
    currentCostUsd: number;
    recommendedCostUsd: number;
    savingsUsd: number;
    savingsPercent: number;
    reason: string;
  }[];
};

type LeadForm = {
  email: string;
  company: string;
  role: string;
  monthlySpendBand: string;
};

const models: Record<Provider, string[]> = {
  openai: ["gpt-6.1-terra", "gpt-6-luna"],
  anthropic: ["claude-sonnet-5-5"],
  deepseek: ["deepseek-flash", "deepseek-v4-pro"],
};

const createLine = (): WorkloadLine => ({
  provider: "openai",
  model: "gpt-6.1-terra",
  monthlyRequests: 100000,
  avgInputTokens: 1500,
  avgOutputTokens: 500,
  taskType: "chat",
  qualityRequirement: "balanced",
  repeatedPrefixShare: 0.4,
  batchEligibleShare: 0.2,
});

const initialLines = (): WorkloadLine[] => {
  try {
    const saved = localStorage.getItem("tokentuner-workloads");
    if (saved) return JSON.parse(saved);
  } catch {
    // Fall back to a fresh workload.
  }
  return [createLine()];
};

const fieldClass =
  "mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary";

function WorkloadPage() {
  const [lines, setLines] = useState<WorkloadLine[]>(initialLines);
  const [result, setResult] = useState<OptimizationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [description, setDescription] = useState("");
  const [intakeLoading, setIntakeLoading] = useState(false);
  const [assumptions, setAssumptions] = useState<string[]>([]);
  const [lead, setLead] = useState<LeadForm>({
    email: "",
    company: "",
    role: "",
    monthlySpendBand: "",
  });
  const [leadLoading, setLeadLoading] = useState(false);
  const [leadMessage, setLeadMessage] = useState("");
  const [leadError, setLeadError] = useState("");
  const [shareMessage, setShareMessage] = useState("");

  const savingsPercentage =
    result && result.totals.baselineCostUsd > 0
      ? (result.totals.totalSavingsUsd /
          result.totals.baselineCostUsd) *
        100
      : 0;

  const annualSavings = result
    ? result.totals.totalSavingsUsd * 12
    : 0;
    
  const ctaType = 
    annualSavings >= 1000
      ? "high"
      : annualSavings < 50
        ? "low"
        : "standard";

  const batchPercentage =
    result && result.totals.totalSavingsUsd > 0
      ? (result.totals.batchSavingsUsd /
          result.totals.totalSavingsUsd) *
        100
      : 0;

  const cachingPercentage =
    result && result.totals.totalSavingsUsd > 0
      ? (result.totals.cachingSavingsUsd /
          result.totals.totalSavingsUsd) *
        100
      : 0;

  useEffect(() => {
    localStorage.setItem("tokentuner-workloads", JSON.stringify(lines));
  }, [lines]);

  function updateLine<K extends keyof WorkloadLine>(
    index: number,
    key: K,
    value: WorkloadLine[K],
  ) {
    setLines((current) =>
      current.map((line, i) =>
        i === index ? { ...line, [key]: value } : line,
      ),
    );
    setResult(null);
  }

  function addLine() {
    setLines((current) => [...current, createLine()]);
    setResult(null);
  }

  function removeLine(index: number) {
    setLines((current) => current.filter((_, i) => i !== index));
    setResult(null);
  }

  async function generateWorkload() {
    setIntakeLoading(true);
    setError("");
    setAssumptions([]);

    try {
      const apiUrl =
        import.meta.env.VITE_API_URL ?? "http://localhost:5001";

      const response = await fetch(`${apiUrl}/api/v1/intake`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description }),
      });

      const payload = await response.json();

      if (!response.ok || !payload.success) {
        throw new Error(payload.message ?? "AI extraction failed");
      }

      const extractedLines = payload.data.lines as WorkloadLine[];

      // Normalize model names to match the pricing catalogue.
      const normalizedLines = extractedLines.map((line) => ({
        ...line,
        model: line.model.toLowerCase().replace(/\s+/g, "-"),
      }));

      setLines(normalizedLines);
      setAssumptions(payload.data.assumptions ?? []);
      setResult(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "AI extraction failed",
      );
    } finally {
      setIntakeLoading(false);
    }
  }

  async function shareReport() {
    if (!result?.reportId) return;
  
    const apiUrl =
      import.meta.env.VITE_API_URL ?? "http://localhost:5001";
  
    const reportUrl = `${apiUrl}/api/v1/reports/share/${result.reportId}`;
  
    try {
      await navigator.clipboard.writeText(reportUrl);
      setShareMessage("Report link copied to clipboard!");
    } catch {
      setShareMessage("Unable to copy automatically. Copy this link: " + reportUrl);
    }
  }

  async function optimize() {
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const apiUrl =
        import.meta.env.VITE_API_URL ?? "http://localhost:5001";

      const response = await fetch(`${apiUrl}/api/v1/optimize`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lines }),
      });

      const payload = await response.json();

      if (!response.ok || !payload.success) {
        throw new Error(payload.message ?? "Optimization failed");
      }

      setResult(payload.data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong",
      );
    } finally {
      setLoading(false);
    }
  }

  const money = (value: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 2,
    }).format(value);

    async function submitLead(e: React.FormEvent<HTMLFormElement>) {
      e.preventDefault();

      setLeadLoading(true);
      setLeadError("");
      setLeadMessage("");

      try {
        const response = await fetch(
          `${import.meta.env.VITE_API_URL ?? "http://localhost:5001"}/api/v1/leads`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              email: lead.email,
              company: lead.company || undefined,
              role: lead.role || undefined,
              monthlySpendBand: lead.monthlySpendBand || undefined,
            }),
          },
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message ?? "Unable to submit your details.");
        }

        setLeadMessage("Thanks! Your details have been submitted successfully.");
        setLead({
          email: "",
          company: "",
          role: "",
          monthlySpendBand: "",
        });
      } catch (error) {
        setLeadError(
          error instanceof Error
            ? error.message
            : "Something went wrong. Please try again.",
        );
      } finally {
        setLeadLoading(false);
      }
    }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-5xl px-5 py-12">
        <header className="mb-10">
          <p className="mb-2 text-sm font-medium text-primary">
            LLM COST OPTIMIZER
          </p>
          <h1 className="text-4xl font-bold tracking-tight">
            Understand and optimize your LLM spend.
          </h1>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            Add your AI workloads to discover potential savings through
            prompt caching, batch processing and better pricing options.
          </p>
        </header>

        <section className="mb-10 rounded-xl border border-border bg-card p-6 shadow-sm">
          <div className="mb-4">
            <p className="text-sm font-medium text-primary">
              AI-POWERED INTAKE
            </p>
            <h2 className="mt-1 text-xl font-semibold">
              Describe your LLM workload
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Explain how your application uses AI. We'll extract the workload
              details for you to review and edit.
            </p>
          </div>

          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={3000}
            rows={4}
            placeholder="Example: We use OpenAI GPT-6.1 Terra for customer support. We handle around 100,000 requests every month..."
            className={`${fieldClass} resize-y`}
          />

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-muted-foreground">
              {description.length}/3000 characters
            </span>

            <button
              onClick={generateWorkload}
              disabled={intakeLoading || description.trim().length < 10}
              className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {intakeLoading ? "Extracting workload..." : "Generate workload"}
            </button>
          </div>

          {assumptions.length > 0 && (
            <div className="mt-5 rounded-lg border border-border bg-muted/50 p-4">
              <h3 className="mb-2 text-sm font-semibold">
                AI assumptions — please review
              </h3>
              <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                {assumptions.map((assumption, index) => (
                  <li key={index}>{assumption}</li>
                ))}
              </ul>
            </div>
          )}
        </section>

        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-semibold">Your workloads</h2>
          <button
            onClick={addLine}
            className="rounded-lg border border-input px-4 py-2 text-sm font-medium hover:bg-muted"
          >
            + Add workload
          </button>
        </div>

        <div className="space-y-6">
          {lines.map((line, index) => (
            <section
              key={index}
              className="rounded-xl border border-border bg-card p-5 shadow-sm"
            >
              <div className="mb-5 flex items-center justify-between">
                <h3 className="font-semibold">Workload {index + 1}</h3>
                {lines.length > 1 && (
                  <button
                    onClick={() => removeLine(index)}
                    className="text-sm text-destructive hover:underline"
                  >
                    Remove
                  </button>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <label className="text-sm font-medium">
                  Provider
                  <select
                    className={fieldClass}
                    value={line.provider}
                    onChange={(e) => {
                      const provider = e.target.value as Provider;
                      updateLine(index, "provider", provider);
                      updateLine(index, "model", models[provider][0]);
                    }}
                  >
                    <option value="openai">OpenAI</option>
                    <option value="anthropic">Anthropic</option>
                    <option value="deepseek">DeepSeek</option>
                  </select>
                </label>

                <label className="text-sm font-medium">
                  Model
                  <select
                    className={fieldClass}
                    value={line.model}
                    onChange={(e) =>
                      updateLine(index, "model", e.target.value)
                    }
                  >
                    {models[line.provider].map((model) => (
                      <option key={model} value={model}>
                        {model}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="text-sm font-medium">
                  Monthly requests
                  <input
                    className={fieldClass}
                    type="number"
                    min="1"
                    value={line.monthlyRequests}
                    onChange={(e) =>
                      updateLine(index, "monthlyRequests", Number(e.target.value))
                    }
                  />
                </label>

                <label className="text-sm font-medium">
                  Average input tokens
                  <input
                    className={fieldClass}
                    type="number"
                    min="0"
                    value={line.avgInputTokens}
                    onChange={(e) =>
                      updateLine(index, "avgInputTokens", Number(e.target.value))
                    }
                  />
                </label>

                <label className="text-sm font-medium">
                  Average output tokens
                  <input
                    className={fieldClass}
                    type="number"
                    min="0"
                    value={line.avgOutputTokens}
                    onChange={(e) =>
                      updateLine(index, "avgOutputTokens", Number(e.target.value))
                    }
                  />
                </label>

                <label className="text-sm font-medium">
                  Task type
                  <select
                    className={fieldClass}
                    value={line.taskType}
                    onChange={(e) =>
                      updateLine(index, "taskType", e.target.value)
                    }
                  >
                    {[
                      "chat",
                      "code",
                      "summarization",
                      "classification",
                      "extraction",
                      "reasoning",
                      "other",
                    ].map((task) => (
                      <option key={task} value={task}>
                        {task}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="text-sm font-medium">
                  Quality requirement
                  <select
                    className={fieldClass}
                    value={line.qualityRequirement}
                    onChange={(e) =>
                      updateLine(
                        index,
                        "qualityRequirement",
                        e.target.value as WorkloadLine["qualityRequirement"],
                      )
                    }
                  >
                    <option value="frontier">Frontier</option>
                    <option value="balanced">Balanced</option>
                    <option value="budget">Budget</option>
                  </select>
                </label>

                <label className="text-sm font-medium">
                  Repeated prefix share (%)
                  <input
                    className={fieldClass}
                    type="number"
                    min="0"
                    max="100"
                    value={line.repeatedPrefixShare * 100}
                    onChange={(e) =>
                      updateLine(
                        index,
                        "repeatedPrefixShare",
                        Number(e.target.value) / 100,
                      )
                    }
                  />
                </label>

                <label className="text-sm font-medium">
                  Batch eligible share (%)
                  <input
                    className={fieldClass}
                    type="number"
                    min="0"
                    max="100"
                    value={line.batchEligibleShare * 100}
                    onChange={(e) =>
                      updateLine(
                        index,
                        "batchEligibleShare",
                        Number(e.target.value) / 100,
                      )
                    }
                  />
                </label>
              </div>
            </section>
          ))}
        </div>

        <button
          onClick={optimize}
          disabled={loading}
          className="mt-8 w-full rounded-lg bg-primary px-5 py-3 font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50 sm:w-auto"
        >
          {loading ? "Analyzing workloads..." : "Analyze and optimize"}
        </button>

        {error && (
          <p className="mt-4 text-sm text-destructive">{error}</p>
        )}

        {result && (
          <section className="mt-12 space-y-6">
            {/* Dashboard heading */}
            <div>
              <p className="text-sm font-semibold tracking-wider text-primary">
                OPTIMIZATION REPORT
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                Your potential monthly savings
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Based on {lines.length} workload{lines.length !== 1 ? "s" : ""} and
                the current pricing catalogue.
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <button
                  onClick={shareReport}
                  className="rounded-lg border border-input px-4 py-2 text-sm font-medium hover:bg-muted"
                >
                  Share report
                </button>

                {shareMessage && (
                  <p className="text-sm text-muted-foreground">{shareMessage}</p>
                )}
              </div>
            </div>

            {/* KPI cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl border border-border bg-card p-5">
                <p className="text-sm text-muted-foreground">Current monthly cost</p>
                <p className="mt-2 text-2xl font-bold">
                  {money(result.totals.baselineCostUsd)}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">Baseline estimate</p>
              </div>

              <div className="rounded-xl border border-border bg-card p-5">
                <p className="text-sm text-muted-foreground">Optimized monthly cost</p>
                <p className="mt-2 text-2xl font-bold">
                  {money(result.totals.optimizedCostUsd)}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  After provider optimizations
                </p>
              </div>

              <div className="rounded-xl border border-border bg-card p-5">
                <p className="text-sm text-muted-foreground">Monthly savings</p>
                <p className="mt-2 text-2xl font-bold text-primary">
                  {money(result.totals.totalSavingsUsd)}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {savingsPercentage.toFixed(1)}% reduction
                </p>
              </div>

              <div className="rounded-xl border border-border bg-card p-5">
                <p className="text-sm text-muted-foreground">Annual savings</p>
                <p className="mt-2 text-2xl font-bold">
                  {money(result.totals.totalSavingsUsd * 12)}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Projected at current usage
                </p>
              </div>
            </div>

            {/* Savings breakdown */}
            <div className="rounded-xl border border-border bg-card p-6">
              <h3 className="text-lg font-semibold">Where your savings come from</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Breakdown of savings from the supported optimization strategies.
              </p>

              <div className="mt-6 space-y-5">
                <div>
                  <div className="mb-2 flex justify-between gap-3 text-sm">
                    <span className="font-medium">Batch processing</span>
                    <span className="font-semibold">
                      {money(result.totals.batchSavingsUsd)}
                    </span>
                  </div>
                  <div className="h-3 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${Math.min(100, batchPercentage)}%` }}
                    />
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {batchPercentage.toFixed(1)}% of total savings
                  </p>
                </div>

                <div>
                  <div className="mb-2 flex justify-between gap-3 text-sm">
                    <span className="font-medium">Prompt caching</span>
                    <span className="font-semibold">
                      {money(result.totals.cachingSavingsUsd)}
                    </span>
                  </div>
                  <div className="h-3 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary/50"
                      style={{ width: `${Math.min(100, cachingPercentage)}%` }}
                    />
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {cachingPercentage.toFixed(1)}% of total savings
                  </p>
                </div>
              </div>

              <div className="mt-6 flex justify-between border-t border-border pt-4 text-sm">
                <span className="font-medium">Total optimization savings</span>
                <span className="font-bold text-primary">
                  {money(result.totals.totalSavingsUsd)}
                </span>
              </div>
            </div>

            {/* Provider vs Meterline */}
            <div className="rounded-xl border border-border bg-card p-6">
              <h3 className="text-lg font-semibold">Compare your pricing options</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Meterline's committed-capacity estimate is shown as a separate
                alternative, not stacked on top of provider optimizations.
              </p>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="rounded-lg border border-border p-4">
                  <p className="text-sm text-muted-foreground">
                    Optimized provider pricing
                  </p>
                  <p className="mt-2 text-2xl font-bold">
                    {money(result.totals.optimizedCostUsd)}
                  </p>
                  <p className="mt-1 text-sm text-primary">
                    Save {money(result.totals.totalSavingsUsd)}
                  </p>
                </div>

                <div className="rounded-lg border border-primary/40 bg-primary/5 p-4">
                  <p className="text-sm text-muted-foreground">
                    Meterline alternative
                  </p>
                  <p className="mt-2 text-2xl font-bold">
                    {money(result.totals.meterlineCostUsd)}
                  </p>
                  <p className="mt-1 text-sm text-primary">
                    Save {money(result.totals.meterlineSavingsUsd)} (20%)
                  </p>
                </div>
              </div>
            </div>


            
            {/* Savings-based conversion CTA */}
            <div className="rounded-xl border border-border bg-card p-6">
              {ctaType === "high" ? (
                <>
                  <p className="text-sm font-semibold text-primary">
                    SIGNIFICANT SAVINGS OPPORTUNITY
                  </p>
                  <h3 className="mt-2 text-xl font-semibold">
                    You could save {money(annualSavings)} annually.
                  </h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Your workload shows substantial optimization potential.
                    Explore Meterline's committed-capacity pricing to see
                    whether you can unlock even greater savings.
                  </p>
                </>
              ) : ctaType === "low" ? (
                <>
                  <p className="text-sm font-semibold text-primary">
                    YOUR STACK IS ALREADY EFFICIENT
                  </p>
                  <h3 className="mt-2 text-xl font-semibold">
                    No major optimization opportunity right now.
                  </h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Your estimated savings are relatively small. We don't
                    recommend changing providers just for marginal savings.
                    You can leave your email to hear about meaningful
                    pricing improvements.
                  </p>
                </>
              ) : (
                <>
                  <h3 className="text-lg font-semibold">
                    Explore additional savings with Meterline
                  </h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Your workload has some optimization potential.
                    Leave your details if you'd like to explore
                    committed-capacity pricing.
                  </p>
                </>
              )}

              <form onSubmit={submitLead} className="mt-5 space-y-4">
                <div>
                  <label className="text-sm font-medium">Work email *</label>
                  <input
                    type="email"
                    required
                    maxLength={254}
                    value={lead.email}
                    onChange={(e) =>
                      setLead({ ...lead, email: e.target.value })
                    }
                    placeholder="you@company.com"
                    className={fieldClass}
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="text-sm font-medium">Company</label>
                    <input
                      value={lead.company}
                      maxLength={120}
                      onChange={(e) =>
                        setLead({ ...lead, company: e.target.value })
                      }
                      placeholder="Company name"
                      className={fieldClass}
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium">Role</label>
                    <input
                      value={lead.role}
                      maxLength={100}
                      onChange={(e) =>
                        setLead({ ...lead, role: e.target.value })
                      }
                      placeholder="e.g. Engineering Lead"
                      className={fieldClass}
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium">
                    Monthly LLM spend
                  </label>
                  <select
                    value={lead.monthlySpendBand}
                    onChange={(e) =>
                      setLead({ ...lead, monthlySpendBand: e.target.value })
                    }
                    className={fieldClass}
                  >
                    <option value="">Prefer not to say</option>
                    <option value="under_50">Under $50</option>
                    <option value="50_250">$50–$250</option>
                    <option value="250_1000">$250–$1,000</option>
                    <option value="1000_5000">$1,000–$5,000</option>
                    <option value="5000_plus">$5,000+</option>
                  </select>
                </div>

                {leadError && (
                  <p className="text-sm text-destructive">{leadError}</p>
                )}

                {leadMessage && (
                  <p className="text-sm text-primary">{leadMessage}</p>
                )}

                <button
                  type="submit"
                  disabled={leadLoading}
                  className="w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {leadLoading
                    ? "Submitting..."
                    : ctaType === "low"
                      ? "Notify me about price drops"
                      : ctaType === "high"
                        ? "Explore Meterline savings"
                        : "Request a Meterline consultation"}
                </button>

                <p className="text-xs text-muted-foreground">
                  Your details will only be used to respond to your enquiry.
                </p>
              </form>
            </div>



            {/* Individual workload breakdown */}
            <div className="rounded-xl border border-border bg-card p-6">
              <h3 className="text-lg font-semibold">Workload breakdown</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                See how each workload contributes to your estimated savings.
              </p>

              <div className="mt-5 space-y-4">
                {result.estimates.map((estimate, index) => (
                  <div
                    key={index}
                    className="rounded-lg border border-border p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold">Workload {index + 1}</p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {lines[index]?.provider} / {lines[index]?.model}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-primary">
                          {money(estimate.totalSavingsUsd)} saved
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {estimate.baselineCostUsd > 0
                            ? (
                                (estimate.totalSavingsUsd /
                                  estimate.baselineCostUsd) *
                                100
                              ).toFixed(1)
                            : "0.0"}
                          % reduction
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                      <div>
                        <p className="text-xs text-muted-foreground">Baseline</p>
                        <p className="mt-1 font-medium">
                          {money(estimate.baselineCostUsd)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Optimized</p>
                        <p className="mt-1 font-medium">
                          {money(estimate.optimizedCostUsd)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Batch savings</p>
                        <p className="mt-1 font-medium">
                          {money(estimate.batchSavingsUsd)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Caching savings</p>
                        <p className="mt-1 font-medium">
                          {money(estimate.cachingSavingsUsd)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Model routing recommendations */}
            <div className="rounded-xl border border-border bg-card p-6">
              <h3 className="text-lg font-semibold">Model routing opportunities</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Potential savings from switching to a cheaper model that meets your
                selected quality requirement. These estimates are separate from batch
                and caching savings.
              </p>

              <div className="mt-5 space-y-3">
                {result.modelRoutingRecommendations.map((recommendation, index) => (
                  <div
                    key={index}
                    className="rounded-lg border border-border p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold">Workload {index + 1}</p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          Current: {recommendation.currentModel}
                        </p>
                      </div>

                      {recommendation.status === "optimized" ? (
                        <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                          Potential savings: {money(recommendation.savingsUsd)}
                        </span>
                      ) : (
                        <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                          Keep current model
                        </span>
                      )}
                    </div>

                    {recommendation.status === "optimized" && (
                      <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                        <div>
                          <p className="text-xs text-muted-foreground">
                            Recommended model
                          </p>
                          <p className="mt-1 font-medium">
                            {recommendation.recommendedModel}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-muted-foreground">
                            Estimated reduction
                          </p>
                          <p className="mt-1 font-medium text-primary">
                            {recommendation.savingsPercent.toFixed(1)}%
                          </p>
                        </div>
                      </div>
                    )}

                    <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                      {recommendation.reason}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <p className="text-xs leading-relaxed text-muted-foreground">
              Estimates are based on the pricing catalogue and workload assumptions
              provided. Actual costs may vary based on provider pricing changes,
              usage patterns, cache eligibility and batch availability.
            </p>
          </section>
        )}
      </div>
    </main>
  );
}

export default WorkloadPage;
