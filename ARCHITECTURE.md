# Architecture

## Overview

LLM Cost Optimizer is one Next.js app. A visitor describes an LLM workload in a form or in plain English and gets a cost breakdown from a deterministic TypeScript engine. The only AI call is the plain-English intake. Reports are saved in Supabase and shared at a public link with a preview image.

## System diagram

```mermaid
flowchart LR
  V["Visitor (browser)"] -->|"plain-English text, max 1500 chars"| IN["POST /api/intake"]
  IN -->|"hourly and daily counters"| US[("Supabase: api_usage")]
  IN -->|"system prompt + JSON mode"| GM["Gemini API (free tier)"]
  GM -->|"raw JSON text"| IN
  IN -->|"Zod-validated lines + inferred flags"| V
  V -->|"user reviews and confirms"| EN["Cost engine (lib/optimize.ts)"]
  EN --> RS["Results UI"]
  RS -->|"Save report"| RP["POST /api/reports"]
  RP -->|"validate, recompute, store"| RT[("Supabase: reports")]
  RP -->|"short random id"| V
  V -->|"open share link"| PG["/r/id page (server rendered)"]
  PG -->|"read lines"| RT
  PG --> OG["opengraph-image"]
  PG -->|"email form"| LD["POST /api/leads"]
  LD --> LT[("Supabase: leads, private")]
  LD -->|"link to report"| EM["Resend email"]
  RP -.->|"per-IP counter"| US
  LD -.->|"per-IP counter"| US
```

## Data flow: plain English to final report

1. The visitor types a description (10 to 1,500 characters) and the browser calls `POST /api/intake`.
2. The server checks the length with Zod, checks that a Gemini key exists, then counts the call against a per-IP hourly limit and a global daily cap stored in Supabase.
3. The server calls the Gemini API with a system prompt (the model list is generated from `lib/models.ts`), JSON output mode, temperature 0.1, at most 2,000 output tokens and a 15 second timeout. The prompt is in `PROMPTS.md`.
4. `parseIntake` in `lib/intake.ts` strips any code fence, parses the JSON and validates it with Zod. Unknown models become a default, numbers are clamped, missing values get defaults and every guessed or defaulted field is marked "inferred". At most 5 lines are kept.
5. The browser fills the form and shows an "inferred" tag on guessed values. No cost is shown until the user edits what is wrong and presses "Looks right, show my savings". If any step above fails, the user sees a clear message and the manual form keeps working.
6. The cost engine (plain TypeScript, no AI) runs in the browser and calculates the numbers instantly.
7. "Save report" calls `POST /api/reports`. The server rate-limits, validates the lines with Zod (known models, sane ranges), **recomputes the savings itself** instead of trusting the browser, and stores the lines and three totals under a random 8-character id.
8. `/r/[id]` is rendered on the server: it reads the lines, recomputes the results and streams them inside Suspense. `opengraph-image.tsx` builds the preview image with the yearly savings figure from the same data.
9. The email form calls `POST /api/leads`: rate limit, Zod, a hidden honeypot field, a check that the report exists, then the lead is stored in the private `leads` table and Resend sends the report link.

## How the cost engine works

For each workload line the engine prices three plans and keeps the cheapest final cost: no model change, downgrade to the cheapest model that meets the quality need, or routing a share of easy requests to a small model.

**Order the levers are applied, so savings are never double-counted:**

1. Model change (downgrade or routing), because it changes which model's prices apply.
2. Prompt caching on the new model, using that model's real cache read and write prices.
3. Batch pricing on the cost left after caching.
4. The Meterline 20% discount last, on what remains.

| Assumption | Value | Where |
|---|---|---|
| Cache hit rate on the repeated prefix | 90%, the rest pays the cache write price | `lib/cost.ts` |
| Share of easy requests per task | classification 70%, summarisation 50%, chat 40%, RAG 30%, code 20%, agentic 10% | `lib/optimize.ts` |
| Routing target | cheapest model up to tier 3 | `lib/optimize.ts` |
| Meterline discount | flat 20% off list, taken last | `lib/optimize.ts` |
| Quality tiers | Artificial Analysis score bands at 55, 35 and 20, plus a minimum tier per task | `lib/tiers.ts`, `MODEL_TIERS.md` |
| Missing cache or batch price | that lever saves $0 | `lib/models.ts` |

The routing shares and the tier cut-offs are my judgment. They are written down in `README.md` and `MODEL_TIERS.md`.

## Why this stack

| Choice | Why |
|---|---|
| Next.js (App Router) and TypeScript | One repo for the UI and the API routes, so secrets stay on the server. The share page and the preview image need server rendering (`next/og`). Next.js 16 with Cache Components also pushed me to stream the report page inside Suspense. Types caught real mistakes early. I rejected a separate SPA and backend as more moving parts for a 6-day build. |
| Tailwind with CSS variables | Fast to build, and one set of colour variables in `globals.css` controls the whole theme. |
| Zod | One tool validates the AI reply and every API input. |
| Supabase (Postgres) | Relational data (leads belong to reports), row level security, free tier. I picked SQL over Firebase because of the relationship and the simple counter function. |
| Resend | The simplest transactional email API. Sandbox limits are listed in the README. |
| Gemini Flash-Lite, free tier | JSON output mode and a free tier mean the key cannot run up a bill. The model name is an environment variable. |
| Vitest | Fast and TypeScript-native. |
| Vercel | Deploys every push to `main`. |

## How LLM cost and latency are bounded

- **The AI is used in one place only.** All money math is local code and uses no tokens.
- **Input:** at most 1,500 characters.
- **Output:** at most 2,000 tokens, temperature 0.1, 15 second timeout.
- **Per-IP limit:** 6 intake calls per hour. Leads are limited to 5 an hour and reports to 20 an hour.
- **Hard daily cap:** 500 intake calls a day across all visitors, counted in Supabase.
- **Free tier:** the Gemini key has no billing attached, so spend is $0. If it were a paid key, a worst-case call is about 1,600 input and 2,000 output tokens. At $0.30 and $2.50 per million tokens (Gemini 3.5 Flash-Lite, see `PRICING_SOURCES.md`) that is about $0.0055, so 500 calls cost about $2.74 a day, under the $5 a day limit.
- **When a cap is hit:** the endpoint returns 429 with a plain message, the AI box shows it, and the form still works. If the counter itself cannot be reached, the request is refused (fail closed).
- **Latency:** results are instant because the engine runs in the browser. Intake is one network call with a timeout. The report page streams, so the title and link appear before the data.
- **Privacy of counters:** keys use a short hash of the IP, so raw addresses are never stored.

## Data model and privacy

- `reports`: id, created time, the workload lines and three totals. Public through the share link only.
- `leads`: email, company, role, spend band and signup type. Never read by the public page.
- `api_usage`: counters for rate limits.
- Row level security is on for all three, with no policies. Only the server's service role key can read or write. The key is read on the server only and is never in the repo or the client bundle.
- Report ids are 6 random bytes (8 characters), so links cannot be guessed. Anyone who has a link can view that report. Email and company never appear on it.

## What I would change for 10,000 reports a day

That is about 7 reports a minute on average, with spikes when something is shared.

1. **Snapshots instead of recomputing.** Store the computed result and the pricing version in each report. Today a report is recomputed from the current prices every time it is opened, so old links change when prices change.
2. **Cache the read path.** A shared report is read far more often than it is written. Cache the page and the preview image at the CDN with revalidation.
3. **Rate limiting at the edge.** Move counters to Redis or a KV store with expiry, and block bots with a challenge. Delete old `api_usage` rows on a schedule.
4. **Prices in the database.** Keep prices and tiers in versioned tables with effective dates, so price changes are data, not deploys. This also enables re-running saved reports when a provider changes prices.
5. **Email through a queue.** Use a verified domain and a queue with retries and bounce handling, instead of sending inside the request.
6. **Harden the intake.** Paid key with budget alerts, cache repeated descriptions, keep an evaluation set of descriptions to test every prompt change, and log failures with structured logs.
7. **Database.** Connection pooling, indexes on `leads(report_id)` and `reports(created_at)`, and monitoring.
8. **Product analytics.** The events in `METRICS.md`, stored in a table or a hosted tool.

## Known limitations

- Savings are list-price estimates. Reasoning models use more output tokens than the price suggests.
- Benchmark scores are general, and tiers per task are my judgment.
- DeepSeek prices use the peak rate. Some Gemini prices change on 2027-01-01. Gemini 3.5 Flash-Lite cache storage and Haiku's price above 100K tokens are not modelled.
- The Resend sandbox sends mail only to the account owner.
- The price-drop signup collects emails but does not send alerts yet.