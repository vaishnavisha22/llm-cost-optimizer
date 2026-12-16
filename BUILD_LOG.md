## Day 1 — 2026-12-15
**Hours worked:** 3
**Shipped today:** Set up Node.js and Git, created Next.js project with TypeScript and Tailwind, pushed to GitHub, deployed to Vercel.
**Learned:** How terminal, Git and GitHub work together. Fixed a wrong remote URL by using `git remote set-url`.
**Stuck on:** Git was not recognised in cmd at first (it was a typo). GitHub login popup did not complete, and the push failed because of a wrong repository URL.
**Tomorrow:** Create the list of models and their prices from official pricing pages, and start the cost engine.

## Day 2 — 2026-12-16
**Hours worked:** 2 hours 30 mins

**Shipped today:** Collected official pricing for all six providers (OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, and open-weight models on Together AI) into PRICING_SOURCES.md. For each model I recorded input, output, cache and batch prices, with the official URL and the date checked. Picked a flagship, mid and smallest model per provider where the provider offers them.

**Learned:** Pricing is more complex than one input and one output number. OpenAI charges for cache writes as well as reads. Gemini 3.x models charge hourly cache storage, while the Gemini 4 models only have implicit caching. DeepSeek has peak and off-peak prices. Some Gemini prices change on 2027-01-01. Batch is usually 50% off, but I confirmed it per model instead of assuming. When a model has no cache or batch price listed, I treat that lever as unavailable instead of inventing savings.
**Stuck on:**
- Screenshots from Google's AI summary and third-party sites (CostGoat, blogs) are not official sources, so I re-checked prices on each provider's own page.
- Gemini: I first picked a Live (voice) model as the smallest one, which is wrong for a text tool. I also wrote "batch not available" because I looked at the wrong model's Batch tab. Fixed both after checking each model's own tab.
- Mistral's table also lists DeepSeek and GLM models, so I took DeepSeek prices only from DeepSeek's own page.
- Together AI: I screenshotted the fine-tuning table by mistake and had to find the chat inference table. Groq lists its Llama models as contact-sales, so I used Together AI instead.
- Made a commit before adding Haiku's output price, then fixed it in a follow-up commit.
- Time-consuming: finding the right page and the right tab for each provider. Pricing took most of the day.
**Assumptions:**
- DeepSeek: the peak price is used as list price (conservative).
- DeepSeek and the open-weight provider have fewer than three verified tiers, so I did not fill the missing mid-tier with unverified models.
- Gemini prices valid on the submission date are the main ones; the 2027-01-01 changes are noted next to them.
**Tomorrow:** Write MODEL_TIERS.md with benchmark links, then start the cost engine in TypeScript (model data file, current cost, downgrade, caching, batch, routing, and the order of levers so savings are not double-counted) with unit tests.