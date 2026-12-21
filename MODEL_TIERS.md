# MODEL_TIERS.md

## 1. Overview

TokenTuner uses three model quality tiers to help identify lower-cost alternatives while respecting workload requirements.

The tiers are:

- **Budget:** Intended for workloads where cost efficiency is the primary consideration.
- **Balanced:** Intended for workloads requiring a broader range of capabilities.
- **Frontier:** Intended for workloads where higher capability requirements take priority over minimizing cost.

These classifications are maintained in the shared pricing catalogue at:

`packages/shared/src/pricing/catalog.ts`

The current tier assignments are product-level heuristics. They are not claims of independently verified benchmark superiority.

## 2. Current Model Catalogue

The catalogue currently contains five models across three providers.

| Provider | Model | Assigned tier | Supported task types |
|---|---|---|---|
| OpenAI | gpt-6.1-terra | Frontier | Chat, code, summarization, classification, extraction, reasoning, other |
| OpenAI | gpt-6-luna | Budget | Chat, summarization, classification, extraction |
| Anthropic | claude-sonnet-5-5 | Frontier | Chat, code, summarization, classification, extraction, reasoning, other |
| DeepSeek | deepseek-flash | Budget | Chat, summarization, classification, extraction |
| DeepSeek | deepseek-v4-pro | Balanced | Chat, code, summarization, classification, extraction, reasoning |

## 3. Tier Assignment Methodology

The current implementation uses explicit catalogue metadata rather than dynamically asking an LLM to rank models.

### Budget

Budget models are assigned to workloads involving:

- Chat
- Summarization
- Classification
- Extraction

The intention is to provide lower-cost candidates for workloads where these task types are sufficient.

Current models:
- OpenAI — gpt-6-luna
- DeepSeek — deepseek-flash

### Balanced

Balanced models support the budget task categories and additionally:

- Code
- Reasoning

Current model:
- DeepSeek — deepseek-v4-pro

### Frontier

Frontier models support all task categories in the current schema, including:

- Chat
- Code
- Summarization
- Classification
- Extraction
- Reasoning
- Other

Current models:
- OpenAI — gpt-6.1-terra
- Anthropic — claude-sonnet-5-5

## 4. Optimization Compatibility Rules

The catalogue stores two important pieces of metadata:

- `qualityTier`: The model's assigned quality category.
- `supportedTaskTypes`: The task categories for which the model is considered eligible.

The recommendation logic uses these fields to avoid recommending models that do not meet the workload's configured quality requirement or supported task type.

The intended compatibility order is:

`budget < balanced < frontier`

A cheaper model should not be recommended solely because it has a lower token price. It must also satisfy the workload's quality and task-type requirements.

## 5. Pricing Sources and Provenance

Every catalogue entry includes an official provider pricing URL and a verification date.

| Provider | Official pricing source | Verified |
|---|---|---|
| OpenAI | https://developers.openai.com/api/docs/pricing | 2026-12-19 |
| Anthropic | https://platform.claude.com/docs/en/about-claude/pricing | 2026-12-19 |
| DeepSeek | https://api-docs.deepseek.com/quick_start/pricing/ | 2026-12-19 |

Pricing provenance is separate from quality-tier provenance. Official pricing pages establish the pricing inputs; they do not establish comparative model quality.

## 6. Current Judgment and Limitations

The current tier assignments are intentionally simple and deterministic.

They provide an initial framework for filtering potential alternatives without introducing unpredictable LLM-based decisions into the cost engine.

However, there are limitations:

- Tier assignments are currently maintained manually.
- The catalogue does not yet include independent benchmark scores.
- Task compatibility is based on configured metadata, not exhaustive task-specific evaluations.
- The current catalogue covers only three providers and five models.
- Model quality can vary significantly depending on the actual workload, prompt, and evaluation criteria.

A future version should incorporate benchmark results, task-specific evaluations, quality thresholds, and a broader provider catalogue.

The goal is to make model recommendations based on measurable quality and cost trade-offs rather than treating a single tier label as a universal measure of model performance.