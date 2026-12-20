# Model Tiers

Source for quality scores: Artificial Analysis Intelligence Index (https://artificialanalysis.ai/leaderboards/models).
Index version used: __ (check on the site)

## Scores

| Model | Variant | Intelligence Index | Page URL | Checked |
|---|---|---|---|---|
| GPT-6.3 Astra | max | 64 | https://artificialanalysis.ai/leaderboards/models | 2026-12-16 |
| GPT-6.2 Sol | max | 57 | https://artificialanalysis.ai/leaderboards/models| 2026-12-16 |
| GPT-6 Luna | max | 28 | https://artificialanalysis.ai/leaderboards/models| 2026-12-16 |
| Claude Fable 5.2 | max(default fallback)| 65 | https://artificialanalysis.ai/leaderboards/models | 2026-12-16 |
| Claude Sonnet 5.5 | max(default fallback) | 55 | https://artificialanalysis.ai/leaderboards/models | 2026-12-16 |
| Claude Haiku 5.5 | max | 37 | https://artificialanalysis.ai/leaderboards/models | 2026-12-16 |
| Gemini 4 Carbon | high | 60 | https://artificialanalysis.ai/leaderboards/models | 2026-12-16 |
| Gemini 4 Neon | xhigh | 62 | https://artificialanalysis.ai/leaderboards/models | 2026-12-16 |
| Gemini 4 Hydrogen | extra high | 54 | https://artificialanalysis.ai/leaderboards/models |  2026-12-16 |
| Gemini 3.5 Flash-Lite | Not provided | 12 | https://artificialanalysis.ai/leaderboards/models | 2026-12-16 |
| Mistral Large 4 | high | 26 | https://artificialanalysis.ai/leaderboards/models | 2026-12-16 |
| Mistral Small 4 | reasoning | 4 | https://artificialanalysis.ai/leaderboards/models | 2026-12-16 |
| Ministral 3 | 3B | Not provided | https://artificialanalysis.ai/leaderboards/models | 2026-12-16 |
| DeepSeek V4 Pro | max(0813) | 23 | https://artificialanalysis.ai/leaderboards/models |  2026-12-16 |
| DeepSeek V4.1 Flash | max(1214) | 41 | https://artificialanalysis.ai/leaderboards/models | 2026-12-16 |
| Muse Spark Open 816B | extra high | 25 | https://artificialanalysis.ai/leaderboards/models | 2026-12-16 |
| Muse Glimmer 30B | high | 6 | https://artificialanalysis.ai/leaderboards/models | 2026-12-16 |


## Tier bands (judgment)

The Intelligence Index gives one overall score per model. The tier bands below are my own judgment, not part of the benchmark.

| Tier | Index score |
|---|---|
| 1 (frontier) | 55 or more |
| 2 (strong) | 35 to 54 |
| 3 (capable) | 20 to 34 |
| 4 (basic) | below 20 |

## Minimum tier per task (judgment)

| Task | Must stay frontier | Good enough | Cheapest that works |
|---|---|---|---|
| chat | 1 | 2 | 3 |
| classification | 1 | 3 | 4 |
| summarisation | 1 | 3 | 3 |
| code | 1 | 2 | 3 |
| rag | 1 | 2 | 3 |
| agentic | 1 | 2 | 2 |

Simple tasks (classification, summarisation, chat) accept lower tiers. Code, RAG and agentic tasks need stronger models. The cutoffs are somewhat arbitrary: for example, Sonnet 5.5 (55) is Tier 1 while Hydrogen (54) is Tier 2.

## Limits

- Scores are for the reasoning setting shown in the Variant column. Higher reasoning settings use more output tokens, so real cost can be higher than the list-price estimate.
- Models without a listed score (Ministral 3 3B) are never recommended.
- The index is a general score. It does not measure each task type separately.