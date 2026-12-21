# LLM Cost Optimizer

A free web app for engineers and founders who build on LLM APIs. Describe your workload, in a form or in plain English, and see what you spend today, which cheaper models meet your quality need, which pricing levers you are missing (prompt caching, batch pricing, routing, committed capacity), and your monthly and annual savings. Every report gets a public share link with a preview image. It is a take-home project for Meterline, a fictional company that sells discounted committed LLM capacity.

**Live demo:** https://llm-cost-optimizer-beta.vercel.app

**Demo video:** https://drive.google.com/file/d/1QMIXP9Kg-FXTsfCDfpUv5DItVITViodH/view?usp=sharing

**Try it:**  *We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets.*

## Screenshots

![Calculator with plain-English intake](docs/screenshots/calculator.png)
![Results with the lever chart](docs/screenshots/result(1).png)
![Results with the lever chart](docs/screenshots/result(2).png)
![Results with the lever chart](docs/screenshots/result(3).png)
![Shared report page with the email form](docs/screenshots/report.png)
![Share preview image](docs/screenshots/og-image.png)
![Lighthouse scores on the live home page](docs/screenshots/lighthouse.png)

Lighthouse on the live home page (incognito): Performance 99, Accessibility 100, Best Practices 100.

## How it works

1. Describe your workload by hand in the form, or write it in plain English. If you use the AI box, it fills the form, marks every guessed value as "inferred", and no cost is shown until you confirm.
2. The cost engine (plain TypeScript, no AI) calculates the numbers.
3. Save the report to get a public link. Email and company are never shown on that page.
4. Enter your email to receive the report. If savings are above $1,000 a month you are offered a call with Meterline. If they are below $50 a month the tool says so honestly and offers a price-drop signup.

**Order the levers are applied, so savings are never double-counted:** model change (downgrade or routing) first, then prompt caching on the new model, then batch pricing on what is left, then the Meterline 20% discount last.

## Quick start

Requirements: Node.js 20 or newer, a free Supabase project, a Gemini API key and a Resend API key.

```bash
git clone https://github.com/vaishnavisha22/llm-cost-optimizer.git
cd llm-cost-optimizer
npm install
cp .env.example .env.local    # on Windows: copy .env.example .env.local
```

1. In Supabase, open the SQL Editor and run `supabase/schema.sql`.
2. Fill in `.env.local` (table below).
3. Start the app:

```bash
npm run dev      # http://localhost:3000
```

Checks (the same ones CI runs on every push to `main`):

```bash
npm run lint
npx tsc --noEmit
npm test         # 30 tests
npm run build
```

### Environment variables

| Variable | Required | Where to get it |
|---|---|---|
| `SUPABASE_URL` | yes | Supabase project, Project Settings, API (the project URL) |
| `SUPABASE_SECRET_KEY` | yes | Supabase, Project Settings, API Keys, "Secret keys". Server only, never use the publishable key |
| `GEMINI_API_KEY` | no | Google AI Studio, Get API key. Turns on the plain-English intake. Without it the manual form still works |
| `GEMINI_MODEL` | no | Defaults to `gemini-3.5-flash-lite` |
| `RESEND_API_KEY` | no | resend.com, API Keys. Without it leads are still saved |
| `EMAIL_FROM` | no | Sender address. Defaults to Resend's sandbox sender |
| `SITE_URL` | no | Base URL used in email links. Defaults to the request origin |

No secret is in the repo or the client bundle. All keys are read on the server only.

### Deploy

1. Import the GitHub repo into Vercel (Next.js is detected automatically).
2. Add the environment variables above under Settings, Environment Variables.
3. Redeploy. Every push to `main` deploys again.

## Abuse protection

The only AI call is the plain-English intake. It accepts at most 1,500 characters, allows 6 calls per IP per hour and stops after 500 calls a day across all visitors. The report and lead forms are limited per IP as well. The counters live in Supabase and fail closed: if a counter cannot be reached, the request is refused. When a cap is hit the AI box shows a clear message and the manual form keeps working. The Gemini key is on the free tier with no billing attached. Details and the worst-case cost maths are in `ARCHITECTURE.md`.

## Decisions

1. **Quality tiers come from a public benchmark, with my own cut-offs.** I use the Artificial Analysis Intelligence Index score for each model and group scores into four tiers. The index is one overall score, not one per task, so the minimum tier per task type is my judgment, written down in `MODEL_TIERS.md`. A model with no listed score is never recommended, because I cannot give a sourced reason for its quality.
2. **AI only reads the description. All money math is deterministic code.** The model turns text into form fields and the reply is checked with Zod. The user reviews every value before any cost is shown. If the AI fails, times out or returns invalid data, the manual form takes over. See `PROMPTS.md`.
3. **A missing price means the lever is off, never a guess.** If a model lists no cache price or no batch price, that lever saves $0. Levers run in a fixed order and batch is applied to the cost left after caching. A test proves savings are not double-counted.
4. **Abuse protection fails closed and lives in the database.** In-memory counters do not work across serverless instances, so the per-IP limits and the daily cap are counted in Supabase.
5. **Two tables keep private data off the public page.** `reports` holds models, volumes and savings and is public through the share link. `leads` holds email and company and is never read by the public page. Row level security is on, and only the server's service role can read or write.

## Known limitations

- **Email only reaches the account owner.** Resend's sandbox sender delivers only to the account owner's address until a domain is verified. I did not buy a domain for a take-home. Leads are still stored and the report link works without email.
- **The price-drop signup only collects emails.** Sending alerts automatically is not built.
- Savings are list-price estimates. Reasoning models use more output tokens than the price suggests, and benchmark scores are general, so test a cheaper model on your own prompts first.
- A saved report is recomputed from the current prices each time it is opened, so old links can change when prices change. `ARCHITECTURE.md` explains how I would store snapshots instead.
- DeepSeek has no mid-tier model and the open-weight provider has no verified mid-tier, so those tiers are left empty instead of filled with unverified models. DeepSeek prices use the peak rate. Some Gemini prices change on 2027-01-01. See `PRICING_SOURCES.md`.
- The "Book a call with Meterline" link is a placeholder because Meterline is fictional.

## Project files

| File | Purpose |
|---|---|
| `ARCHITECTURE.md` | System diagram, data flow, cost and latency bounds, scaling |
| `BUILD_LOG.md` | Daily log |
| `RETRO.md` | Reflection and AI tool disclosure |
| `TESTS.md` | Every automated test |
| `PRICING_SOURCES.md` | Every price with its official URL and date |
| `MODEL_TIERS.md` | Quality tiers with sources |
| `PROMPTS.md` | The AI prompt and output schema |
| `GTM.md`, `UNIT_ECONOMICS.md`, `METRICS.md` | Go-to-market, economics, metrics |
| `CUSTOMER_CONVERSATIONS.md`, `LANDING_COPY.md` | Customer research and copy |
| `supabase/schema.sql` | Database tables, permissions and the rate-limit function |
