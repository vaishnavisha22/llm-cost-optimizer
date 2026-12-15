# Pricing Sources

## OpenAI
- gpt-6.3-astra (flagship): input $8.00 / output $40.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- gpt-6.2-sol (mid): input $2.00 / output $10.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- gpt-6-luna (smallest): input $0.10 / output $0.50 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16

- Prompt caching (Astra): cache read $0.40, write $10.00 (30 min) per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- Prompt caching (Sol): cache read $0.10, write $2.50 (30 min) per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16

- Batch: 50% off standard input, output and cache rates (Astra batch: $4.00 in / $20.00 out) — https://developers.openai.com/api/docs/pricing — checked 2026-12-16


## Anthropic
- Claude Fable 5.2 (flagship): input $8 / output $40 per 1M tokens — https://claude.com/pricing#api — checked 2026-12-16
- Claude Opus 5.5: input $4 / output $20 per 1M tokens — https://claude.com/pricing#api — checked 2026-12-16
- Claude Sonnet 5.5 (mid): input $2 / output $10 per 1M tokens — https://claude.com/pricing#api — checked 2026-12-16
- Claude Haiku 5.5 (smallest): input $0.10 (prompts ≤100K) / $0.50 (>100K), output $0.50(prompts<100k)/ $2.50 (prompts>100k) per 1M tokens — https://claude.com/pricing#api — checked 2026-12-16

- Prompt caching (Fable): read $0.20 / write $10 per 1M tokens — https://claude.com/pricing#api — checked 2026-12-16
- Prompt caching (Opus): read $0.20 / write $5 per 1M tokens — https://claude.com/pricing#api — checked 2026-12-16
- Prompt caching (Sonnet): read $0.10 / write $2.50 per 1M tokens — https://claude.com/pricing#api — checked 2026-12-16
- Prompt caching (Haiku, ≤100K): read $0.01 / write $0.125 per 1M tokens — https://claude.com/pricing#api — checked 2026-12-16

- Batch: 50% off input and output — https://claude.com/pricing#api — checked 2026-12-16


## Google (Gemini)
- Gemini 4 Carbon (flagship): input $4.00 / output $20.00 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- Gemini 4 Neon: input $3.00 / output $15.00 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- Gemini 4 Hydrogen: input $1.50 / output $7.50 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- Gemini 3.5 Flash-Lite (smallest): input $0.30 / output $2.50 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16


- Prompt caching (Carbon): $0.20 per 1M tokens, implicit caching only — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- Prompt caching (Neon): $0.15 per 1M tokens, implicit caching only — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- Prompt caching (Hydrogen): $0.075 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- Prompt caching (3.5 Flash-Lite): $0.03 per 1M tokens; storage $1.00 per 1M tokens per hour — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16


- Batch (Carbon): input $2.00 / output $10.00 per 1M tokens, cached input $0.10 (50% off standard) — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- Batch (Neon):input $1.50 / output $7.50 per 1M tokens, cached input $0.075(50% off standard)  — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- Batch (Hydrogen): input $0.75 / output $3.75 per 1M tokens, cached input $0.0375 (50% off standard)  — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- Batch (3.5 Flash-Lite): input $0.15 / output $1.25 per 1M tokens, cached input $0.015 (50% off standard)  — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16


## Mistral
- Mistral Large 4 (flagship): input $0.7 / output $2.1 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-16
- Mistral Small 4 (mid): input $0.15 / output $0.6 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-16
- Ministral 3 (3B) (smallest): input $0.1 / output $0.1 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-16

- Prompt caching (Large 4): cached input $0.07 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-16
- Prompt caching (Small 4, Ministral 3 3B): not listed on the official pricing page, treated as unavailable — https://docs.mistral.ai/inference/pricing — checked 2026-12-16

- Batch (Small 4): input $0.075 / output $0.3 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-16
- Batch (Large 4):input $0.35 / output $1.05 per 1M tokens  — https://docs.mistral.ai/inference/pricing — checked 2026-12-16
- Batch (Ministral 3 3B): input $0.05 / output $0.05 per 1M tokens  — https://docs.mistral.ai/inference/pricing — checked 2026-12-16

## DeepSeek
- deepseek-v4-pro (flagship), peak: input cache miss $1.32 / output $3.96 per 1M tokens; off-peak: $0.66 / $1.98 — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-16
- deepseek-flash (smallest), peak: input cache miss $0.30 / output $1.2 per 1M tokens; off-peak: $0.15 / $0.6 — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-16

- Prompt caching (v4-pro): cache hit $0.044 peak / $0.022 off-peak per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-16
- Prompt caching (flash): cache hit $0.006 peak / $0.003 off-peak per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-16

- Batch: not listed on the official pricing page — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-16

- Note: DeepSeek lists only two models, so there is no mid-tier. Engine uses peak price as list price (conservative).

## Open-weight (hosted on Together AI)
- Muse Spark Open 816B A42B (flagship): input $1.25 / output $4.25 per 1M tokens — https://www.together.ai/pricing — checked 2026-12-16
- Muse Glimmer 30B (smallest): input $0.35 / output $1.50 per 1M tokens — https://www.together.ai/pricing — checked 2026-12-16

- Prompt caching (Muse Spark Open): cached input $0.15 per 1M tokens — https://www.together.ai/pricing — checked 2026-12-16
- Prompt caching (Muse Glimmer): cached input $0.04 per 1M tokens — https://www.together.ai/pricing — checked 2026-12-16

- Batch: not checked yet — https://www.together.ai/pricing — checked 2026-12-16

- Note: Groq lists its Llama models as contact-sales, so Together AI's published prices are used instead. Only two open-weight tiers are included (no verified mid-tier).