# TokenTuner

TokenTuner is an LLM cost analysis and optimization platform for developers and engineering teams. It helps teams understand their model API spending, identify optimization opportunities, compare model pricing, and generate shareable cost optimization reports.

## Live Demo

- **Application:** https://tokentuner-dun.vercel.app/
- **Backend API:** https://tokentuner-api.onrender.com/
- **API Health:** https://tokentuner-api.onrender.com/api/v1/health
- **Demo video:** https://drive.google.com/file/d/1kdkNYMI_uaPBanC5YpUh18y5vjQ625qX/view?usp=sharing
- **GitHub repository:** https://github.com/DENIM-CODING/tokentuner

## Screenshots

### Workload Input
![Workload Input](docs/screenshots/workload-input.png)

### Optimization Results
![Optimization Results](docs/screenshots/results.png)

### Pricing Options
![Pricing Options](docs/screenshots/pricing-options.png)

### Model Recommendations
![Model Recommendations](docs/screenshots/recommendations.png)

### Shareable Report
![Shareable Report](docs/screenshots/shareable-reports.png)

## Features

- **Workload analysis:** Enter multiple LLM workloads, including request volume, token usage, task type, and optimization preferences.
- **AI-assisted intake:** Convert plain-English workload descriptions into structured inputs for review.
- **Cost estimation:** Calculate estimated monthly costs using the configured model pricing catalogue.
- **Optimization analysis:** Estimate potential savings from prompt caching and batch processing.
- **Model recommendations:** Compare model choices with alternatives that meet configured quality and task requirements.
- **Lead capture:** Collect consultation enquiries through the backend.
- **Shareable reports:** Generate public report links with social sharing metadata and dynamically generated Open Graph images.
- **Meterline alternative:** Present a committed-capacity pricing scenario using an assumed 20% discount against list pricing.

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
├── docs/
├── PRICING_SOURCES.md
├── package.json
└── pnpm-workspace.yaml
```

The frontend communicates with the Express API. The backend handles AI intake, workload validation, optimization requests, report persistence, lead capture, and email delivery.

Shared validation schemas and cost-engine functionality live in the shared workspace package.

## Quick Start

### Prerequisites

- Node.js 22 or later
- pnpm 12.29.0
- PostgreSQL database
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
OPENROUTER_DEFAULT_MODEL="your_openrouter_model"
RESEND_API_KEY="your_resend_api_key"
EMAIL_FROM="your_verified_sender_email"
CLIENT_URL="http://localhost:5173"
API_URL="http://localhost:5001"
```

Create `apps/web/.env`:

```env
VITE_API_URL="http://localhost:5001"
```

Never commit environment files or expose server-side credentials in frontend variables.

### 4. Apply database migrations

From the repository root:

```bash
pnpm --filter api exec prisma migrate deploy --config prisma7.config.ts
```

### 5. Start the application

```bash
pnpm dev
```

Local services:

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

TokenTuner is deployed using the following architecture:

| Component | Platform |
|---|---|
| Frontend | Vercel |
| Backend API | Render |
| Database | Neon PostgreSQL |

Production URLs:

- Frontend: https://tokentuner-dun.vercel.app/
- Backend: https://tokentuner-api.onrender.com/

The frontend uses `VITE_API_URL` to communicate with the deployed backend. The backend uses `CLIENT_URL` for frontend origin configuration and `API_URL` for its public API address.

Production secrets and environment variables are configured through the respective hosting dashboards.

## Key Engineering Decisions

1. **React + Vite instead of Next.js:** The product is primarily an interactive dashboard and form-driven application. Vite provides a straightforward client-side development and build workflow.
2. **TypeScript across the application:** Shared types and schemas reduce inconsistencies between frontend inputs, API payloads, and cost calculations.
3. **Deterministic cost calculations:** AI is used for natural-language workload extraction, not financial calculations. Cost