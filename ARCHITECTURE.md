# TokenTuner — Architecture

## 1. System Overview

TokenTuner is a TypeScript monorepo with a React frontend, an Express backend, and a shared package for validation and cost calculations.

The architecture separates AI-assisted workload extraction from deterministic optimization. The LLM converts a user's natural-language description into structured workload data; the cost engine performs pricing calculations and recommendations using application code.

### High-level architecture

```mermaid
flowchart TD
    U[User] --> FE[React + Vite Frontend]

    FE -->|Plain-English workload| API[Express API]
    FE -->|Manual or reviewed workload| API

    API --> INTAKE[AI Intake Service]
    INTAKE --> OR[OpenRouter]
    INTAKE --> ZOD[Zod Validation]

    API --> SHARED[Shared Package]
    SHARED --> COST[Deterministic Cost Engine]
    SHARED --> ROUTING[Model Recommendation Logic]

    API --> DB[(Neon PostgreSQL)]
    API --> EMAIL[Resend Email Service]

    COST --> RESULT[Optimization Result]
    ROUTING --> RESULT
    RESULT --> DB
    RESULT --> FE

    FE -->|Public report link| REPORT[Report Page]
    REPORT --> API
    API --> DB
    API --> OG[Dynamic Open Graph Image]
```

## 2. Technology Choices

| Layer | Technology | Reason |
|---|---|---|
| Frontend | React + TypeScript | Component-based UI and type safety |
| Build tool | Vite | Fast development and production builds |
| Styling | Tailwind CSS + shadcn/ui | Flexible styling and reusable accessible UI primitives |
| Backend | Node.js + Express | Familiar, lightweight API layer |
| Validation | Zod | Runtime validation and shared TypeScript schemas |
| Database | Neon PostgreSQL | Managed relational database with persistent storage |
| ORM | Prisma | Typed database access and migration management |
| AI provider integration | OpenRouter | Backend access to language models through a unified API |
| Email | Resend | Transactional email delivery |
| Testing | Vitest + Supertest | Unit and API route testing |
| Monorepo | pnpm workspaces | Shared code and dependency management |

React with Vite was chosen instead of a server-rendered framework because the product is an interactive workload-entry and results application. Its primary user experience is client-side form interaction, optimization visualization, and report viewing.

TypeScript is used across the frontend, backend, and shared package to improve consistency between API contracts and business logic.

## 3. Data Flow

### A. Plain-English workload intake

1. A user describes their LLM usage in natural language.
2. The frontend sends the description to the backend intake endpoint.
3. The backend invokes the configured model through OpenRouter.
4. The model is instructed to return structured workload data.
5. The backend validates the returned data against the shared Zod schema.
6. Validated data is returned to the frontend for review and editing.
7. If the model request fails, times out, or produces invalid data, the application falls back to manual workload entry.

The user reviews the extracted values before optimization. AI extraction is an input convenience, not a source of truth for cost calculations.

### B. Deterministic cost optimization

1. The frontend submits the reviewed workload lines to the optimization API.
2. The backend validates the request.
3. The shared cost engine retrieves the relevant model pricing information from the configured catalogue.
4. It calculates baseline monthly spend from request volume and input/output token usage.
5. It evaluates supported optimization opportunities, including batch processing and prompt caching.
6. Model-routing recommendations are calculated separately from the combined caching and batch estimate.
7. The backend returns the optimization result and persists the report.
8. The frontend displays current spend, optimized spend, savings, and recommendations.

The cost engine does not ask an LLM to calculate prices or savings. This keeps financial calculations deterministic, testable, and reproducible.

### C. Lead capture and report sharing

1. A user can submit their email and optional company information after viewing results.
2. The backend validates and rate-limits the lead request.
3. Lead information is stored in PostgreSQL.
4. Resend is used to send a transactional confirmation email with a report link.
5. A public report endpoint retrieves the report without exposing lead contact information.
6. A share endpoint provides Open Graph and Twitter/X metadata.
7. A dynamic image endpoint generates a report preview image.

## 4. Data Storage

PostgreSQL is used for persistent application data.

The Prisma schema includes the following main entities:

- **Lead:** Contact information and optional company, role, and monthly spend details.
- **Report:** Saved workload and optimization result used to render a shareable report.
- **DailyLlmUsage:** Daily LLM budget accounting and reservation records.

Public report responses are designed to expose workload and optimization information without returning lead email or company details.

## 5. LLM Cost and Latency Controls

AI is restricted to natural-language workload extraction. Cost calculations and optimization decisions are deterministic.

The backend applies several safeguards:

- API-side rate limiting protects lead capture and AI intake endpoints.
- Input validation and maximum input-length checks reduce oversized requests.
- Structured model output is validated using Zod.
- The intake request uses a bounded output-token allowance.
- The OpenRouter request has a 60-second timeout.
- Daily application-level usage reservations are tracked against a $5 budget.
- Failed requests release reservations where the outcome is known.
- Ambiguous outcomes are handled conservatively to avoid incorrectly freeing reserved budget.

The application-level budget is not equivalent to a provider-enforced billing limit. A separate spending limit should also be configured with the LLM provider.

If the daily application budget is exhausted, new AI intake requests should be rejected rather than allowed to exceed the configured application budget. Manual workload entry and deterministic optimization remain available.

## 6. Scaling to 10,000 Reports per Day

The current implementation is designed as a straightforward monolithic API backed by PostgreSQL. This keeps the initial system simple and easy to operate.

At 10,000 reports per day, I would evolve it incrementally:

### API and compute

- Deploy multiple stateless API instances behind a load balancer.
- Keep application instances stateless and store persistent state in PostgreSQL.
- Move expensive report generation or email delivery into background workers.
- Use a queue to decouple report persistence and email delivery from synchronous API requests.

### Database

- Add appropriate indexes for report identifiers, creation timestamps, and lead lookup patterns.
- Use connection pooling to prevent excessive database connections.
- Monitor slow queries and database utilization.
- Introduce read replicas if report-read traffic becomes a bottleneck.
- Apply retention policies to data that no longer needs to be stored.

### Caching and report delivery

- Cache immutable public report responses where appropriate.
- Serve generated Open Graph images through object storage and a CDN.
- Avoid regenerating the same report image for every social crawler request.

### LLM workload

- Keep AI intake separate from report calculation.
- Use a queue for AI requests if traffic becomes bursty.
- Enforce budget reservations atomically across all application instances.
- Add provider-level spend limits, request observability, and alerting.
- Track latency, failures, token usage, and cost per successful intake.

### Reliability and observability

- Add structured logs and request correlation IDs.
- Monitor API latency, error rates, database performance, queue depth, and email delivery failures.
- Add health checks and deployment rollback procedures.
- Use load testing to identify bottlenecks before increasing infrastructure capacity.

The key scaling principle is to preserve the deterministic cost engine as an independently testable component while scaling API, persistence, and asynchronous work separately.

## 7. Current Limitations

The current application is an assignment-scale implementation, not a production system already proven at 10,000 reports per day.

Areas requiring further work include distributed operational monitoring, queue-based processing, automated stale LLM reservation recovery, provider-side budget enforcement, and load testing. These are proposed improvements rather than claims about existing functionality.
