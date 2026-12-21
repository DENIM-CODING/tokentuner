# TokenTuner

TokenTuner is an LLM cost analysis and optimization tool for developers and engineering teams that want to understand and reduce their model API spending. It analyzes workload patterns, estimates potential savings from pricing optimizations, and generates shareable reports with recommendations.

## Live Demo

- **Application:** 
- **Demo video:** 
- **GitHub repository:** https://github.com/DENIM-CODING/tokentuner

> Deployment and demo links will be added after production deployment.

## Screenshots

Add at least three screenshots of the deployed application here.

| Dashboard / Workload Input | Optimization Results |
|---|---|
| ![Workload input](docs/screenshots/workload-input.png) | ![Optimization results](docs/screenshots/results.png) |

| Shareable Report |
|---|
| ![Shareable report](docs/screenshots/shareable-report.png) |

> Replace these paths with actual screenshots before submission. Do not use localhost screenshots as evidence of a deployed application.

## Features

- **Workload analysis:** Enter multiple LLM workloads, including request volume, token usage, task type, and optimization preferences.
- **AI-assisted intake:** Describe workloads in plain English and convert them into structured inputs for review.
- **Cost estimation:** Calculate estimated monthly costs using the configured model pricing catalogue.
- **Optimization analysis:** Estimate savings from supported pricing optimizations such as prompt caching and batch processing.
- **Model recommendations:** Compare current model choices with alternatives that meet the configured quality requirements.
- **Lead capture:** Save interested users' contact details through the backend.
- **Shareable reports:** Generate public report links with social sharing metadata and dynamically generated Open Graph images.
- **Meterline opportunity:** Present a committed-capacity alternative using an assumed 20% discount against list pricing.

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Styling | Tailwind CSS, shadcn/ui |
| Backend | Node.js, Express, TypeScript |
| Validation | Zod |
| Database | PostgreSQL, Neon |
| ORM | Prisma |
| AI integration | OpenRouter |
| Email | Resend |
| Testing | Vitest, Supertest |
| Monorepo | pnpm workspaces |

## Architecture

The project uses a pnpm monorepo:

```text
tokentuner/
├── apps/
│   ├── web/             # React frontend
│   └── api/             # Express API
├── packages/
│   └── shared/          # Shared schemas and cost-engine logic
├── PRICING_SOURCES.md
├── package.json
└── pnpm-workspace.yaml
```

The frontend communicates with the Express API. The API handles AI intake, workload validation, optimization requests, report persistence, lead capture, and email delivery. Shared validation and cost-engine code lives in the shared workspace package.

## Quick Start

### Prerequisites

- Node.js 22 or later
- pnpm 12.29.0
- PostgreSQL database (Neon or local PostgreSQL)
- OpenRouter API key for AI-assisted intake
- Resend API key for transactional email

### 1. Clone the repository

```bash
git clone https://github.com/DENIM-CODING/tokentuner.git
cd tokentuner
```

### 2. Install dependencies

```bash
pnpm install
```

### 3. Configure environment variables

Create `apps/api/.env`:

```env
DATABASE_URL="your_postgresql_connection_string"
OPENROUTER_API_KEY="your_openrouter_api_key"
RESEND_API_KEY="your_resend_api_key"
EMAIL_FROM="your_verified_sender_email"
CLIENT_URL="http://localhost:5173"
API_URL="http://localhost:5001"
```

Create `apps/web/.env`:

```env
VITE_API_URL="http://localhost:5001"
```

Never commit environment files or expose server-side secrets in frontend variables.

### 4. Apply database migrations

From the repository root:

```bash
pnpm --filter api exec prisma migrate deploy --config prisma7.config.ts
```

Ensure the Prisma client has been generated for the deployment environment.

### 5. Start the application

```bash
pnpm dev
```

The local services are available at:

- Frontend: http://localhost:5173
- API: http://localhost:5001

### 6. Run checks

```bash
pnpm lint
pnpm type-check
pnpm test
pnpm build
```

## Deployment

The planned deployment architecture is:

- **Frontend:** Vercel, using `apps/web`
- **Backend:** Render, using `apps/api`
- **Database:** Neon PostgreSQL

Configure the production environment variables in the respective hosting dashboards. In particular, set `VITE_API_URL` to the deployed API URL, and configure `CLIENT_URL` and `API_URL` on the backend to use the deployed frontend and API URLs.

Apply database migrations before serving production traffic. Configure CORS to allow the deployed frontend origin.

> Add the actual production URLs and verified deployment instructions after deployment.

## Decisions

1. **React + Vite instead of Next.js:** The application is primarily an interactive dashboard and form-driven tool. Vite provides a straightforward client-side development and build workflow without introducing server-rendering complexity that the current product does not require.

2. **TypeScript across the application:** Shared types and schemas reduce inconsistencies between frontend inputs, API payloads, and cost-engine calculations.

3. **Deterministic cost calculations:** LLMs are used for natural-language workload extraction, not financial calculations. Cost estimation and optimization logic remain deterministic and testable.

4. **Shared workspace package:** Common schemas and cost-engine functionality are maintained in `packages/shared` to avoid duplicating business logic between the frontend and backend.

5. **PostgreSQL with Prisma:** A relational database provides persistent storage for leads, usage-budget reservations, and shareable reports, while Prisma provides typed database access and migrations.

## Cost and Security Considerations

- AI requests are handled by the backend; provider credentials are not exposed to the browser.
- Structured AI output is validated before being used by the application.
- Lead and AI endpoints have rate-limiting protections.
- The backend tracks daily LLM usage against an application-level budget.
- Public reports exclude lead contact information.
- Pricing assumptions and source links are documented in [PRICING_SOURCES.md](./PRICING_SOURCES.md).

The application-level budget is a safeguard, not a substitute for configuring an independent provider-side spending limit.

## Project Status

TokenTuner was built as a six-day web development assignment for Meterline, a fictional company focused on LLM API cost optimization.

The project is undergoing final documentation, deployment, and production verification.
