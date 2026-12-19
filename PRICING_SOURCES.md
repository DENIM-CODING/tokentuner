# Pricing Sources & Assumptions

**Last verified:** 2026-12-19  
**Currency:** USD  
**Pricing unit:** USD per 1 million tokens

## 1. Official pricing sources

All prices below are taken from official provider pricing documentation.

### OpenAI

Source: https://developers.openai.com/api/docs/pricing

| Model | Input | Output | Cached input | Batch input | Batch output |
|---|---:|---:|---:|---:|---:|
| gpt-6.1-terra | $1.00 | $5.00 | $0.05 | $0.50 | $2.50 |
| gpt-6-luna | $0.10 | $0.50 | $0.01 | $0.05 | $0.25 |

### Anthropic

Source: https://platform.claude.com/docs/en/about-claude/pricing

| Model | Input | Output | Cache read | Batch input | Batch output |
|---|---:|---:|---:|---:|---:|
| Claude Sonnet 5.5 | $2.00 | $10.00 | $0.10 | $1.00 | $5.00 |

### DeepSeek

Source: https://api-docs.deepseek.com/quick_start/pricing/

| API model ID | Input (cache miss, off-peak) | Output | Cache hit |
|---|---:|---:|---:|
| deepseek-flash | $0.15 | $0.60 | $0.003 |
| deepseek-v4-pro | $0.66 | $1.98 | $0.022 |

**Important:** DeepSeek's listed off-peak rates are not universal rates. Peak rates are 2× the off-peak rates. Peak hours are 01:00–04:00 and 06:00–10:00 UTC, Monday–Friday, excluding Chinese public holidays.

## 2. Calculation assumptions

- Token prices are normalized to a per-million-token basis.
- Monthly token volume is calculated as monthly requests multiplied by average tokens per request.
- Input and output tokens are priced independently.
- Cached input pricing is applied only to the estimated repeated-prefix portion of input tokens.
- Batch pricing is applied only to the batch-eligible portion of traffic.
- In the combined estimate, batch-eligible traffic is allocated first. Caching is applied only to the remaining non-batch traffic. This prevents the same tokens from receiving both discounts.
- Meterline's committed-capacity option is modelled as a separate alternative at 20% below the provider's list-price baseline. It is not stacked with provider caching or batch discounts.

## 3. Known limitations

The current pricing model is an estimate, not a provider billing replica.

- Cache-write charges, cache TTL differences and provider-specific cache eligibility are not modelled.
- Long-context pricing thresholds and other conditional price bands are not modelled.
- DeepSeek peak/off-peak rates are not dynamically selected by request time.
- Provider pricing and product offerings can change. Re-check the official sources before relying on estimates for purchasing decisions.
- Actual costs may also vary due to provider-specific tokenization, request settings, discounts, taxes and other billing rules.

## 4. Verification policy

TokenTuner uses official provider pricing pages as the source of truth for listed prices. Each catalogue entry records its source URL and verification date.

If a price cannot be verified from an official source, it should not be added to the production catalogue as a confirmed price. Any future pricing changes should be reflected in both the catalogue and this document.