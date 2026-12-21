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

Assumptions:
- DeepSeek: the peak price is used as list price (conservative).
- DeepSeek and the open-weight provider have fewer than three verified tiers, so I did not fill the missing mid-tier with unverified models.
- Gemini prices valid on the submission date are the main ones; the 2027-01-01 changes are noted next to them.
- Cache hit rate is assumed to be 90%. Routing assumes a share of easy requests per task type (for example 70% for classification, 10% for agentic). Meterline discount is a flat 20% on what is left after the other levers.
- Quality tiers are my own judgment on top of the Artificial Analysis score; the cutoffs are somewhat arbitrary and are explained in MODEL_TIERS.md.

**Stuck on:**
- Screenshots from Google's AI summary and third-party sites (CostGoat, blogs) are not official sources, so I re-checked prices on each provider's own page.
- Gemini: I first picked a Live (voice) model as the smallest one, which is wrong for a text tool. I also wrote "batch not available" because I looked at the wrong model's Batch tab. Fixed both after checking each model's own tab.
- Mistral's table also lists DeepSeek and GLM models, so I took DeepSeek prices only from DeepSeek's own page. For Together AI I first copied the fine-tuning table by mistake; Groq lists its Llama models as contact-sales, so I used Together AI.
- Vitest failed to install because of a @types/node version conflict. I fixed it by installing a compatible @types/node version.
- TypeScript errors: a type written inside quotes in models.ts, batch code pasted into the test file instead of cost.ts, and a stray import in next.config.ts. `npx tsc --noEmit` pointed to each one.
- Two tests failed because MODELS was empty after I re-pasted the top of models.ts. A console.log of the model ids found it.
- Pricing took most of the morning because every provider page has its own layout and tabs.
- ESLint flagged setState inside useEffect in the form. Fixed by loading saved data in the initial state instead.

**Tomorrow:** Set up CI, then create the Supabase tables and save each report so it gets its own public URL.


## Day 3 — 2026-12-17

**Hours worked:** 5 
**Shipped today:**
- Added a GitHub Actions workflow (.github/workflows/ci.yml) that runs lint, type-check and tests on every push to main. The latest commit shows green checks.
- Created the Supabase project and two tables: `reports` (models, volumes and savings, which are public) and `leads` (email and company, never public). Row level security is on and only the server's service role can read or write.
- Built POST /api/reports: it validates the workload with Zod, recomputes the savings on the server instead of trusting the browser, and stores the report under a random short id.
- Built the public report page at /r/[id]. It shows models, volumes and savings only, with no email or company.
- Added a dynamic Open Graph image for each report that shows the yearly savings figure, plus Twitter card tags.
- Added a "Save report and get a shareable link" button to the calculator.
- Added a quality warning under each downgrade recommendation: benchmarks are general scores, so the user should test the cheaper model on their own prompts before switching.
- Deployed to Vercel with the Supabase environment variables. The live URL is https://llm-cost-optimizer-beta.vercel.app
-Raised the minimum tier for chat at 'good enough' from 3 to 2, so cheap-but-weak models are not suggested.
- Added email capture on the report page: email is required, company, role and spend band are optional, and a hidden honeypot field catches bots. Leads go to the private table and Resend sends an email with the report link.
- Applied a dark theme from one set of CSS variables in globals.css, a dark headline card for the savings figure, and placed the email form beside the report on wide screens.
- Built the plain-English intake: a Gemini free-tier model returns JSON, the reply is validated with Zod, missing values get defaults, every guessed value is marked "inferred", and no cost is shown until the user confirms. If the AI fails, times out or returns invalid data, the page shows a clear message and the manual form keeps working.
- Added abuse protection: per-IP hourly limits on the intake, lead and report routes, a hard daily cap of 500 intake calls, a 1,500 character input limit, and counters stored in Supabase. If the counter cannot be reached, the request is refused. I tested it by lowering the limit and checking that the next call was blocked while the form kept working.
- Added a quality warning under each downgrade recommendation: benchmarks are general scores, so test the cheaper model on your own prompts first.
- Added 6 tests for validating the AI output (28 tests in total) and deployed everything to Vercel.


**Learned:**
- My laptop type-check passed because the .next folder already held Next.js generated types, but a fresh CI machine does not have them. CI showed a problem my laptop hid.
- `npm run build` catches errors that `tsc` and lint do not, such as Next.js requiring data fetching to sit inside Suspense. I now run lint, tsc, tests and build before each commit.
- A Supabase table created with SQL does not give the service role permission by default. It needs explicit GRANT statements. I kept the browser roles without any access on purpose.
- Supabase has a publishable key (safe for browsers) and a secret key (server only). Mixing them up gives "Invalid API key".
- Always return JSON from an API route, even on failure, so the page can show a clear message.
- Resend's sandbox only delivers to the account owner's address until a domain is verified.
- A rate limit that lives in memory does not work on serverless, so the counters live in the database.

Assumptions:
- Report ids are 8-character random strings. Anyone with the link can view that report, but the link is not guessable.
- The public report never includes email or company. Those live only in the `leads` table.
- Resend without a verified domain can only email my own address, so email testing will use that.
- The "Book a call with Meterline" link is a placeholder because Meterline is fictional.


**Stuck on:**
- CI failed with "Cannot find name 'LayoutProps'" in app/layout.tsx. I replaced the generated type with an explicit children type.
- CI failed again on an `<a>` tag used for an internal link. Fixed with next/link.
- Saving a report failed four times in a row, each with a different cause: the Supabase key was pasted into the URL variable, the publishable key was used instead of the secret key, the service role had no GRANT on the tables, and the share page fetched data outside Suspense.
- The first Vercel build failed with the same Suspense error from an older commit. The fixed commit built fine.
- Emails only reached my own address because of the Resend sandbox. I decided not to buy a domain for a take-home and documented the limit.


**Tomorrow:**  Test the live site end to end, add the "tell me when prices drop" signup for already-efficient setups, run Lighthouse on mobile, write ARCHITECTURE.md, PROMPTS.md and TESTS.md while the code is fresh, and talk to real people for the customer conversations.


## Day 4 — 2026-12-18
**Hours worked:** 4
**Shipped today:**
- Added supabase/schema.sql with the three tables (reports, leads, api_usage), the rate-limit function and the permissions, so a reviewer can rebuild the database.
- Added .env.example with every variable name and no values, and a .gitignore exception so it is tracked while .env.local stays private.
- Wrote a first draft of the README (what it is, how it works, quick start, environment variables, five decisions and known limits). Screenshots and the demo video are still to do.
- Ran Lighthouse on the live home page in an incognito window: Performance 100, Accessibility 100, Best Practices 100.

**Learned:**
- `git status` caught a mistake: the supabase folder had been created inside app/ instead of the project root. I moved it with Move-Item before committing.
- `git check-ignore -v` shows which .gitignore line is hiding a file. A `!` line only works when it comes after the rule it overrides.
- PowerShell and cmd use different commands, for example Remove-Item -Recurse -Force instead of rmdir /s /q.

**Stuck on:**
- .env.example did not show up in git status. It turned out the file had never been created; the .gitignore exception was already correct.

**Tomorrow:** 
-Documentational works , architecture , prompts , tests , landing page and the remainings.

## Day 5 — 2026-12-19
**Hours worked:** 4
**Shipped today:**
- Worked on the documentation: added ARCHITECTURE.md, TESTS.md, PROMPTS.md, GTM.md, UNIT_ECONOMICS.md, METRICS.md, LANDING_COPY.md, RETRO.md and CUSTOMER_CONVERSATIONS.md to the repo, and updated README.md.
- Read through each document against the code and edited the parts that did not match what I built.
- No product code changed today.
-Customer conversation made (2 out of 3).

**Learned:**
- Writing the architecture and unit economics showed me which numbers in the project are my own assumptions (cache hit rate, easy-request shares, tier cut-offs, the margin Meterline earns) and which come from official sources.
- The documents have to match the code exactly: the test count, the limits and the prices are written in more than one place.
-Different customers uses different models(no variation of tiers).

**Stuck on:**
- Still to do: the customer conversations, the remaining parts of PROMPTS.md and RETRO.md, screenshots and the demo video.

**Assumptions:**
- The funnel and margin numbers in GTM.md and UNIT_ECONOMICS.md are assumptions until I have real data from the customer conversations.

**Tomorrow:** Test the live intake and fill in PROMPTS.md and RETRO.md, do the customer conversations and fill CUSTOMER_CONVERSATIONS.md, take the screenshots and record the demo video, fix the test count, and finish the pricing and tier files.

## Day 6 — 2026-12-20
**Hours worked:** 7
**Shipped today:**
- Filled in the remaining parts of the documents: PROMPTS.md, RETRO.md, CUSTOMER_CONVERSATIONS.md and the README (screenshots, demo video link and the environment variables table).
- Ran the assignment checks one by one against the brief: the live flow (plain-English intake, form, results, save, share link, email, price-drop signup), the share preview image, rate limits, Lighthouse, and lint, type-check, tests and build.
- Answered the open questions in the remaining documents and matched numbers across them (test count, limits, scores).
**Learned:**
- Checking the repo file by file against the brief caught small mismatches before submission, such as placeholders, the test count and a field in my build log that was not in the required format.
- A page that loads its form in the browser shows only a loading line to a tool that does not run JavaScript, so the server HTML needs real content too.
**Stuck on:** Getting enough real customer conversations in the time I had. 
**Tomorrow:** Final check of every required file, confirm the latest commit is green, and submit the Google Form before 8 PM IST.

## Day 7 — 2026-12-21
**Hours worked:** 4
**Shipped today:**
- Finished CUSTOMER_CONVERSATIONS.md with three conversations, using the people's own words from our chats.
- Ran the final checklist from the brief on the repo and on the live site: all required files are present, no  placeholder is left, no secrets are in the repo, and lint, type-check, tests and build pass. The latest commit has green checks and the live deployment is ready.
- Submitted the Google Form with the repo URL and the live URL.
**Learned:**
- Real conversations take longer than code. Asking people early and then asking for their exact words in a chat was the fastest way to get usable quotes.
- Checking the repo file by file against the brief is worth doing last, because small mismatches only show up then.
**Stuck on:** Getting the last customer's feedback on deadline day. 
**Tomorrow:** Nothing planned. The Round 1 submission is complete.