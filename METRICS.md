# METRICS.md

## 1. North Star Metric

**Weekly Completed Workload Optimization Reports**

This measures the number of workload analyses successfully completed in a week.

It is a better early indicator than website visits or registrations because it reflects users reaching TokenTuner's core value: understanding their LLM spending and identifying potential optimization opportunities.

A completed report indicates that a user has entered workload information, received cost estimates, and explored optimization recommendations.

## 2. Input Metrics

Three supporting metrics will help explain changes in the North Star metric.

### 1. Workload Submission Rate

Percentage of visitors who successfully submit a workload for analysis.

This helps identify friction in the workload input experience, including manual entry and AI-assisted intake.

### 2. Report Completion Rate

Percentage of submitted workloads that successfully generate an optimization report.

This helps identify backend errors, invalid inputs, and failures in the optimization pipeline.

### 3. Report-to-Lead Conversion Rate

Percentage of completed reports that result in a lead submission.

This measures whether the product attracts users with meaningful commercial interest rather than only casual visitors.

## 3. Instrumentation Plan

The current implementation persists generated reports in PostgreSQL and stores lead submissions through the lead capture API.

However, dedicated product analytics and event tracking are not yet implemented.

The proposed instrumentation will capture the following events:

| Event | Trigger |
|---|---|
| `workload_submitted` | User submits workload information |
| `optimization_completed` | Optimization report is successfully generated |
| `report_viewed` | User opens a generated report |
| `lead_submitted` | User submits the lead form |
| `ai_intake_failed` | AI workload extraction fails |

Events should include timestamps, anonymous session identifiers, and relevant non-sensitive metadata.

Do not include email addresses, API keys, proprietary prompts, or other personal or confidential information in analytics events.

The initial implementation could use a lightweight analytics provider or a dedicated event endpoint, with weekly reporting through a dashboard.

## 4. Initial Measurement Targets

The following are proposed targets for the first stage of product validation, not existing performance figures:

- 100 completed workload reports.
- At least 60% workload submission-to-report completion.
- At least 10% report-to-lead conversion.
- Track AI intake failures and manual fallback usage to identify onboarding problems.

These targets should be reassessed after collecting real usage data.

## 5. Pivot Threshold

**Pivot signal: Fewer than 5% of completed reports result in qualified leads after at least 100 completed reports.**

If this happens, the product may be attracting users who are interested in experimenting with cost calculations but do not have a sufficiently urgent or valuable optimization problem.

The next step would be to investigate customer feedback, refine the target audience toward teams with higher LLM spending, and improve how TokenTuner communicates the business value of its recommendations.

The goal is to optimize for meaningful customer demand rather than increasing traffic without commercial intent.