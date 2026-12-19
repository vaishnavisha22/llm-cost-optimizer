## Tests

I used Vitest to test different parts of the project. There are currently 30 automated tests across 6 test files, all placed inside the lib/ folder.

These tests mainly check whether the cost calculations are correct, whether the model recommendations follow the selected quality requirements, and whether the data received from the AI intake feature is valid.

- How to run the tests:

To run all the tests together, use:
    npm test

If you want to run only one test file, use:
   npx vitest run lib/intake.test.ts

I have also configured GitHub Actions through .github/workflows/ci.yml. Whenever code is pushed to the main branch, it runs linting, type-checking and all the tests automatically.

-| Area | File | Tests |
|---|---|---|
| Monthly cost calculation | 'lib/cost.test.ts' | 2
| Prompt caching | 'lib/caching.test.ts' | 3
| Batch pricing and savings calculation | 'lib/levers.test.ts' | 5
|Quality tiers and model selection | 'lib/tiers.test.ts' | 7
|Combined cost optimisation | 'lib/optimize.test.ts' | 7
| AI intake output validation | ' lib/intake.test.ts '| 6

| **Total** | | **30** |

## Details of the tests

###  lib/cost.test.ts – Monthly cost calculation

| Test | What it covers |
|---|---|
|Computes input and output cost from list prices |  calculates the correct cost for 1,000 requests with 2,000 input tokens and 500 output tokens each. The expected result for GPT-6.3 Astra is exactly $36.|
| Returns 0 when there are no requests | Checks that the cost remains zero when there is no request volume.|

### `lib/caching.test.ts`: prompt caching

| Test | What it covers |
|---|---|
| uses cache read and write prices | Savings use the model's cache read price and the cache write price for the share assumed to miss (90% hit rate) |
| is 0 when the model has no listed cache price | A model with no cache price on its official page saves $0 instead of an invented number |
| is 0 when there is no repeated prefix | No repeated prefix means no caching savings |

### `lib/levers.test.ts`: batch pricing and no double-counting

| Test | What it covers |
|---|---|
| discounts only the batchable share | Batch discount applies only to the share of requests that can wait |
| is 0 when the model has no listed batch discount | No listed batch price means no batch savings |
| applies batch to the cost left after caching | **Levers are not double-counted:** batch is taken from the cost that remains after caching (checked with exact numbers) |
| saves less than naively adding both levers on the original cost | **Levers are not double-counted:** the combined saving is smaller than caching plus batch both taken from the original cost |
| never saves more than the current cost | Savings can never exceed spend, even with 100% cached and 100% batchable |

### `lib/tiers.test.ts`: quality tiers and model search

| Test | What it covers |
|---|---|
| maps scores to tiers at the band edges | Benchmark scores 55, 54, 35, 34, 20 and 19 land in the right tier |
| has no tier for a model without a listed score | A model with no benchmark score has no tier |
| returns only qualifying models, cheapest first | Options meet the minimum tier and are sorted by monthly cost |
| only returns frontier models when the user needs frontier quality | "Must stay frontier" never suggests a lower tier |
| never recommends a model without a benchmark score | Ministral 3 (3B) is never suggested because it has no sourced score |
| finds a cheaper model for an expensive flagship on a simple task | Downgrade finds a cheaper qualifying model |
| returns nothing when the current model is already the cheapest qualifying one | No fake downgrade when there is nothing cheaper |

### `lib/optimize.test.ts`: combined cost optimization

| Test | What it covers |
|---|---|
| applies the Meterline discount to what is left when no other lever helps | Flat 20% discount is taken last, on the remaining cost |
| lever savings add up to the total | Model change, caching, batch and Meterline savings sum to the total saving |
| prices caching on the recommended model, not the model it replaces | **Levers are not double-counted:** caching savings are calculated on the model being recommended |
| keeps a must-stay-frontier line on a frontier model | Quality requirement is respected |
| routes easy requests when already on the cheapest qualifying model | Routing is chosen when a downgrade is not possible |
| never produces negative savings or NaN for any model, task and quality | Runs every model, task type and quality requirement: savings are finite, not negative and never above cost |
| sums lines and computes annual savings as 12 months | Several lines add up, annual savings are 12 times monthly |

### `lib/intake.test.ts`: validation of the AI output

| Test | What it covers |
|---|---|
| maps a valid reply to a workload line and keeps the inferred flags | A good reply becomes a workload line and the "inferred" markers survive |
| rejects a task type outside the allowed list | An invalid enum value fails validation |
| rejects text that is not JSON and an empty list of lines | Chatty text and `{"lines": []}` are rejected |
| accepts JSON wrapped in a code fence | A reply wrapped in a markdown code fence is cleaned and accepted |
| fills defaults and marks them inferred when values are missing or unknown | An unknown model id and missing or negative numbers get defaults and are marked inferred |
| caps huge numbers and keeps at most five lines | Absurd volumes are capped and extra lines are dropped |

## What is not covered by automated tests
 
- The API routes (`/api/intake`, `/api/reports`, `/api/leads`), the Supabase calls, Resend and the Gemini request.
- Rate limiting. I tested it by hand: I lowered the hourly limit temporarily and checked that the next call was refused while the form kept working.
- React components. I checked the form, results page, report page, email form and share image by hand in the browser and on the live site.
- Prices and benchmark scores are checked against `PRICING_SOURCES.md` and `MODEL_TIERS.md` by hand. No test compares the code with those files, so a change in one must be copied to the other.
- Lighthouse on the live home page was run by hand (Performance 100, Accessibility 100, Best Practices 100).

