## Day 1 — 2026-12-15
**Hours worked:** 3
**Shipped today:** Set up Node.js and Git, created Next.js project with TypeScript and Tailwind, pushed to GitHub, deployed to Vercel.
**Learned:** How terminal, Git and GitHub work together. Fixed a wrong remote URL by using `git remote set-url`.
**Stuck on:** Git was not recognised in cmd at first (it was a typo). GitHub login popup did not complete, and the push failed because of a wrong repository URL.
**Tomorrow:** Create the list of models and their prices from official pricing pages, and start the cost engine.

## Day 2 — 2026-12-16
**Hours worked:** 8

**Shipped today:**
- Collected official pricing for all six providers (OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, and open-weight models on Together AI) into PRICING_SOURCES.md, with input, output, cache and batch prices, the official URL and the date checked.
- Built the cost engine in TypeScript (lib/): typed model data for 16 models, monthly cost, prompt caching savings with an explicit cache hit-rate assumption, batch savings applied after caching so the same dollars are never discounted twice, benchmark-based quality tiers, cheapest qualifying model search, routing, the Meterline 20% discount, and a per-line optimizer that picks the cheapest of "no change", "downgrade" and "routing".
- Wrote MODEL_TIERS.md with Artificial Analysis Intelligence Index scores for 15 models, tier bands and the minimum tier per task type.
- Added Vitest and 22 unit tests, including tests that levers are not double-counted and that models without a benchmark score are never recommended.
- Built the workload form: several lines per workload, model, task type, quality requirement, volumes, repeated-prefix share and batchable share, with state saved in localStorage so it survives reloads.
- Built the results page: three headline numbers, a lever bar chart, a per-line breakdown with a one-sentence reason, a top-three options table with tier and trade-off, a Meterline banner above $1,000 a month and an honest "already efficient" message below $50 a month.

**Learned:**
- Pricing is more than one input and one output number. OpenAI charges for cache writes as well as reads, DeepSeek has peak and off-peak prices, and some Gemini prices change on 2027-01-01. Batch is usually 50% off, but I confirmed it per model.
- When a model has no cache or batch price listed, the lever is treated as unavailable instead of inventing savings.
- The order of levers matters: model change first, then caching on the new model, then batch on what is left, then the Meterline discount last.
- A model with no benchmark score cannot be recommended, because I cannot give a sourced reason for its quality.
- A failing test with `console.log` showed me that MODELS was empty, which was faster than guessing.
- A new React lint rule blocks calling setState directly inside an effect. I moved the localStorage load into the initial state and used useSyncExternalStore so the server render stays safe.

**Stuck on:**
- Screenshots from Google's AI summary and third-party sites (CostGoat, blogs) are not official sources, so I re-checked prices on each provider's own page.
- Gemini: I first picked a Live (voice) model as the smallest one, which is wrong for a text tool. I also wrote "batch not available" because I looked at the wrong model's Batch tab. Fixed both after checking each model's own tab.
- Mistral's table also lists DeepSeek and GLM models, so I took DeepSeek prices only from DeepSeek's own page. For Together AI I first copied the fine-tuning table by mistake; Groq lists its Llama models as contact-sales, so I used Together AI.
- Vitest failed to install because of a @types/node version conflict. I fixed it by installing a compatible @types/node version.
- TypeScript errors: a type written inside quotes in models.ts, batch code pasted into the test file instead of cost.ts, and a stray import in next.config.ts. `npx tsc --noEmit` pointed to each one.
- Two tests failed because MODELS was empty after I re-pasted the top of models.ts. A console.log of the model ids found it.
- Pricing took most of the morning because every provider page has its own layout and tabs.
- ESLint flagged setState inside useEffect in the form. Fixed by loading saved data in the initial state instead.

**Assumptions:**
- DeepSeek: the peak price is used as list price (conservative).
- DeepSeek and the open-weight provider have fewer than three verified tiers, so I did not fill the missing mid-tier with unverified models.
- Gemini prices valid on the submission date are the main ones; the 2027-01-01 changes are noted next to them.
- Cache hit rate is assumed to be 90%. Routing assumes a share of easy requests per task type (for example 70% for classification, 10% for agentic). Meterline discount is a flat 20% on what is left after the other levers.
- Quality tiers are my own judgment on top of the Artificial Analysis score; the cutoffs are somewhat arbitrary and are explained in MODEL_TIERS.md.

**Tomorrow:** Set up CI, then create the Supabase tables and save each report so it gets its own public URL.


## Day 3 — 2026-12-17
**Hours worked:** counting
**Shipped today:**
- Added a GitHub Actions workflow (.github/workflows/ci.yml) that runs lint, type-check and tests on every push to main. The latest commit shows green checks.
- Fixed the first CI failures so the workflow passes.
**Learned:** My laptop type-check passed because the .next folder already had Next.js generated types, but a fresh CI machine does not have them. CI showed a problem my laptop hid. PowerShell and cmd also use different commands for deleting folders.
**Stuck on:** CI failed with "Cannot find name 'LayoutProps'" in app/layout.tsx. I replaced the generated type with an explicit children type.
**Tomorrow:** Save reports in Supabase, give each report a public URL, and start the share page.