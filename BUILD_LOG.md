# Build Log

## Day 1 — 2026-12-16

**Hours worked:** 3

**Shipped today:**
- Reviewed the assignment requirements and broke the work into implementation, documentation, and deployment tasks.
- Finalized the TokenTuner product direction and visual approach.
- Set up the pnpm monorepo with separate web, API, and shared packages.
- Initialized the React, TypeScript, Vite, and Express applications.
- Configured the shared package and initial development environment.

**Learned:**
- How to structure a TypeScript monorepo using pnpm workspaces.
- The importance of defining shared schemas and contracts between frontend and backend early.

**Stuck on:**
- Workspace configuration and package linking.
- Resolving initial development environment and dependency setup issues.

**Tomorrow:**
- Implement the shared workload schema and start building the deterministic cost calculation engine.

---

## Day 2 — 2026-12-17

**Hours worked:** 3

**Shipped today:**
- Implemented the initial shared workload validation schema using Zod.
- Built the Express API foundation and health endpoint.
- Started implementing the deterministic cost engine.
- Added baseline cost calculations using input tokens, output tokens, request volume, and model pricing.
- Started organizing model pricing and capability information.

**Learned:**
- How to separate deterministic business logic from AI-generated output.
- Why cost calculations should remain predictable and independently testable.

**Stuck on:**
- Designing the cost calculation logic to support multiple workload lines.
- Handling model pricing and capability differences consistently.

**Tomorrow:**
- Extend the cost engine with optimization strategies such as prompt caching and batch processing.

---

## Day 3 — 2026-12-18

**Hours worked:** 4

**Shipped today:**
- Extended the cost engine with prompt caching and batch processing calculations.
- Added model compatibility and quality-tier constraints.
- Implemented optimization logic to avoid double-counting caching and batch savings.
- Started integrating the optimization API with the frontend.
- Continued building the dashboard experience.

**Learned:**
- How optimization strategies can interact and why their savings must be calculated carefully.
- Why a cheaper model is not necessarily a suitable recommendation if it fails the required quality or task constraints.

**Stuck on:**
- Combining multiple optimization strategies without overstating savings.
- Representing cost breakdowns and optimization recommendations clearly in the UI.

**Tomorrow:**
- Implement AI-assisted workload intake and improve model recommendations.

---

## Day 4 — 2026-12-19

**Hours worked:** 5

**Shipped today:**
- Integrated OpenRouter for natural-language workload intake.
- Added structured AI extraction and Zod validation.
- Implemented model normalization and model recommendation logic.
- Improved the dashboard with baseline cost, optimized cost, savings, and workload-level breakdowns.
- Added Meterline commitment pricing as a separate optimization option.

**Learned:**
- How to use an LLM to convert unstructured user input into structured application data.
- Why AI-generated data must be validated before being used by deterministic business logic.
- How to keep AI-assisted features separate from the core calculation engine.

**Stuck on:**
- Handling inconsistent or incomplete AI-generated structured data.
- Ensuring model recommendations respect quality and task compatibility.

**Tomorrow:**
- Implement lead capture, database persistence, and LLM usage budget controls.

---

## Day 5 — 2026-12-20

**Hours worked:** 8

**Shipped today:**
- Implemented lead capture with database persistence.
- Integrated transactional email functionality using Resend.
- Added rate limiting to the lead capture endpoint.
- Implemented daily LLM budget reservation and settlement logic with a $5 application-level budget.
- Added database tracking for LLM usage.
- Implemented shareable report persistence and public report access without exposing lead information.
- Added dynamic Open Graph image generation and social sharing metadata.

**Learned:**
- Why LLM usage needs explicit budget controls rather than relying only on application-level request limits.
- How to design public shareable reports while keeping lead information private.
- How database transactions and atomic reservations help manage concurrent usage.

**Stuck on:**
- Handling budget reservations safely when provider requests fail or return ambiguous outcomes.
- Generating social sharing metadata and preview images dynamically.

**Tomorrow:**
- Complete testing, fix integration issues, improve documentation, and prepare the project for deployment.

---

## Day 6 — 2026-12-21

**Hours worked:** 7

**Shipped today:**
- Added and refined automated tests for the cost engine, LLM budget service, and lead API.
- Fixed ESLint configuration issues in the API package.
- Verified linting, TypeScript checks, tests, and production builds.
- Confirmed that all 28 automated tests pass.
- Prepared the project README and architecture documentation.
- Started documenting testing strategy and implementation decisions.
- Reviewed remaining assignment requirements and deployment readiness.

**Learned:**
- The importance of testing business-critical calculations and edge cases.
- How CI checks help catch integration and code-quality issues.
- Why technical documentation should explain architectural trade-offs and known limitations, not just describe features.

**Stuck on:**
- Balancing feature completeness with the remaining time.
- Identifying and prioritizing gaps between the implemented MVP and the full assignment requirements.

**Tomorrow:**
- N/A — Final day of the assignment. Focus on completing documentation, deployment verification, screenshots, demo recording, and final submission today.

---

## Final Reflection

Building TokenTuner involved more than implementing a cost calculator. The project required combining deterministic pricing logic, AI-assisted workload intake, model recommendations, database-backed lead capture, usage controls, and shareable reports into one application.

One of the most important engineering decisions was keeping the core cost engine deterministic while using the LLM only for interpreting natural-language input. This made the calculations easier to validate, test, and reason about.

The biggest challenge was managing scope and prioritizing the most important functionality within the assignment timeline.