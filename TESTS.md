# Tests

## Overview

TokenTuner uses Vitest for automated testing and Supertest for API route testing. The current automated test suite contains **28 tests across three test files**, covering cost calculations, optimization constraints, LLM budget management, and lead capture validation.

## Test Files

| Test File | Tests | Coverage |
|---|---:|---|
| `apps/api/src/services/cost-engine.test.ts` | 16 | Baseline cost calculations, token volumes, multi-line aggregation, caching, batch processing, model compatibility, quality constraints, combined savings, double-count prevention, and Meterline commitment calculations. |
| `apps/api/src/services/llm-budget.service.test.ts` | 6 | Daily budget reservations, unavailable budget handling, settlement using actual provider cost, invalid cost rejection, failed settlement, and reservation release. |
| `apps/api/src/routes/lead.routes.test.ts` | 6 | Valid lead creation, invalid or missing email, optional fields, invalid monthly spend band, and database insertion failure. |

## Important Test Scenarios

### 1. Cost Engine

The cost engine tests verify that:

- Input and output token volumes are calculated using monthly request volume.
- Input, output, and total costs are calculated correctly.
- Costs are aggregated across multiple workload lines.
- Caching and batch savings are calculated only when supported.
- Models below the required quality tier or without task compatibility are rejected.
- Caching and batch savings are combined without double-counting.
- Meterline commitment pricing is calculated as a separate 20% list-price option.
- Model recommendations respect quality and task requirements.

### 2. LLM Budget Service

The budget tests verify that:

- Daily budget reservations can be created.
- Reservations are rejected when budget is unavailable.
- Reservations can be settled using actual provider costs.
- Invalid reported costs are rejected.
- Failed settlements are handled.
- Reservations can be released.

### 3. Lead API

The lead route tests verify that:

- Valid lead submissions are accepted.
- Invalid and missing email addresses are rejected.
- Optional fields can be omitted.
- Invalid monthly spend bands are rejected.
- Database insertion failures return a server error.

## Running the Tests

Run all tests from the repository root:

```bash
pnpm test
```

Run the API test suite directly:

```bash
pnpm --filter api test
```

## Current Coverage and Limitations

The current test suite focuses on backend business logic and API validation.

It does not yet include dedicated frontend component tests or isolated tests for AI intake output validation and malformed LLM responses.

The test count represents the current automated test cases, not a percentage-based code coverage measurement.