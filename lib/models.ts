// import type { ModelPricing } from "./types";

// const CHECKED = "2026-12-16";
// const OPENAI_URL = "https://developers.openai.com/api/docs/pricing";
// const ANTHROPIC_URL = "https://claude.com/pricing#api";
// const GOOGLE_URL = "https://ai.google.dev/gemini-api/docs/pricing";
// const MISTRAL_URL = "https://docs.mistral.ai/inference/pricing";
// const DEEPSEEK_URL = "https://api-docs.deepseek.com/quick_start/pricing/";
// const TOGETHER_URL = "https://www.together.ai/pricing";

// export const MODELS: ModelPricing[] = [
//   // ---------- OpenAI ----------

// // export const OPENAI_URL = "https://developers.openai.com/api/docs/pricing";
// // export const ANTHROPIC_URL = "https://claude.com/pricing#api";
// // export const GOOGLE_URL = "https://ai.google.dev/gemini-api/docs/pricing";
// // export const MISTRAL_URL = "https://docs.mistral.ai/inference/pricing";
// // export const DEEPSEEK_URL = "https://api-docs.deepseek.com/quick_start/pricing/";
// // export const TOGETHER_URL = "https://www.together.ai/pricing";

// ]


import type { ModelPricing } from "./types";

const CHECKED = "2026-12-16";
const OPENAI_URL = "https://developers.openai.com/api/docs/pricing";
const ANTHROPIC_URL = "https://claude.com/pricing#api";
const GOOGLE_URL = "https://ai.google.dev/gemini-api/docs/pricing";
const MISTRAL_URL = "https://docs.mistral.ai/inference/pricing";
const DEEPSEEK_URL = "https://api-docs.deepseek.com/quick_start/pricing/";
const TOGETHER_URL = "https://www.together.ai/pricing";

export const MODELS: ModelPricing[] = [
  // ---------- OpenAI ----------
  { id: "gpt-6.3-astra", provider: "openai", name: "GPT-6.3 Astra", sizeClass: "flagship",
    inputPerM: 8, outputPerM: 40, cachedInputPerM: 0.4, cacheWritePerM: 10,
    batchDiscount: 0.5, sourceUrl: OPENAI_URL, checkedOn: CHECKED },
  { id: "gpt-6.2-sol", provider: "openai", name: "GPT-6.2 Sol", sizeClass: "mid",
    inputPerM: 2, outputPerM: 10, cachedInputPerM: 0.1, cacheWritePerM: 2.5,
    batchDiscount: 0.5, sourceUrl: OPENAI_URL, checkedOn: CHECKED },
  { id: "gpt-6-luna", provider: "openai", name: "GPT-6 Luna", sizeClass: "small",
    inputPerM: 0.1, outputPerM: 0.5, cachedInputPerM: 0.01, cacheWritePerM: 0.125,
    batchDiscount: 0.5, sourceUrl: OPENAI_URL, checkedOn: CHECKED },

  // ---------- Anthropic ----------
  { id: "claude-fable-5.2", provider: "anthropic", name: "Claude Fable 5.2", sizeClass: "flagship",
    inputPerM: 8, outputPerM: 40, cachedInputPerM: 0.2, cacheWritePerM: 10,
    batchDiscount: 0.5, sourceUrl: ANTHROPIC_URL, checkedOn: CHECKED },
  { id: "claude-sonnet-5.5", provider: "anthropic", name: "Claude Sonnet 5.5", sizeClass: "mid",
    inputPerM: 2, outputPerM: 10, cachedInputPerM: 0.1, cacheWritePerM: 2.5,
    batchDiscount: 0.5, sourceUrl: ANTHROPIC_URL, checkedOn: CHECKED },
  { id: "claude-haiku-5.5", provider: "anthropic", name: "Claude Haiku 5.5", sizeClass: "small",
    inputPerM: 0.1, outputPerM: 0.5, cachedInputPerM: 0.01, cacheWritePerM: 0.125,
    batchDiscount: 0.5, sourceUrl: ANTHROPIC_URL, checkedOn: CHECKED,
    notes: "Input price is for prompts up to 100K tokens." },

  // ---------- Google ----------
  { id: "gemini-4-carbon", provider: "google", name: "Gemini 4 Carbon", sizeClass: "flagship",
    inputPerM: 4, outputPerM: 20, cachedInputPerM: 0.2,
    batchDiscount: 0.5, sourceUrl: GOOGLE_URL, checkedOn: CHECKED,
    notes: "Implicit caching only." },
      { id: "gemini-4-neon", provider: "google", name: "Gemini 4 Neon", sizeClass: "mid",
    inputPerM: 3, outputPerM: 15, cachedInputPerM: 0.15,
    sourceUrl: GOOGLE_URL, checkedOn: CHECKED,
    notes: "Implicit caching only." },
  { id: "gemini-4-hydrogen", provider: "google", name: "Gemini 4 Hydrogen", sizeClass: "mid",
    inputPerM: 1.5, outputPerM: 7.5, cachedInputPerM: 0.075,
    batchDiscount: 0.5, sourceUrl: GOOGLE_URL, checkedOn: CHECKED },
  { id: "gemini-3.5-flash-lite", provider: "google", name: "Gemini 3.5 Flash-Lite", sizeClass: "small",
    inputPerM: 0.3, outputPerM: 2.5, cachedInputPerM: 0.03,
    batchDiscount: 0.5, sourceUrl: GOOGLE_URL, checkedOn: CHECKED,
    notes: "Cache storage costs $1.00 per 1M tokens per hour (not modelled yet)." },

  // ---------- Mistral ----------
  { id: "mistral-large-4", provider: "mistral", name: "Mistral Large 4", sizeClass: "flagship",
    inputPerM: 0.7, outputPerM: 2.1, cachedInputPerM: 0.07,
    batchDiscount: 0.5, sourceUrl: MISTRAL_URL, checkedOn: CHECKED },
  { id: "mistral-small-4", provider: "mistral", name: "Mistral Small 4", sizeClass: "mid",
    inputPerM: 0.15, outputPerM: 0.6,
    batchDiscount: 0.5, sourceUrl: MISTRAL_URL, checkedOn: CHECKED },
  { id: "ministral-3-3b", provider: "mistral", name: "Ministral 3 (3B)", sizeClass: "small",
    inputPerM: 0.1, outputPerM: 0.1,
    batchDiscount: 0.5, sourceUrl: MISTRAL_URL, checkedOn: CHECKED },

  // ---------- DeepSeek (peak price used as list price; no mid-tier) ----------
  { id: "deepseek-v4-pro", provider: "deepseek", name: "DeepSeek V4 Pro", sizeClass: "flagship",
    inputPerM: 1.32, outputPerM: 3.96, cachedInputPerM: 0.044,
    sourceUrl: DEEPSEEK_URL, checkedOn: CHECKED, notes: "Peak price. Off-peak is half." },
  { id: "deepseek-flash", provider: "deepseek", name: "DeepSeek V4.1 Flash", sizeClass: "small",
    inputPerM: 0.3, outputPerM: 1.2, cachedInputPerM: 0.006,
    sourceUrl: DEEPSEEK_URL, checkedOn: CHECKED, notes: "Peak price. Off-peak is half." },

  // ---------- Open-weight on Together AI (no mid-tier) ----------
  { id: "muse-spark-open", provider: "open-weight", name: "Muse Spark Open 816B", sizeClass: "flagship",
    inputPerM: 1.25, outputPerM: 4.25, cachedInputPerM: 0.15,
    sourceUrl: TOGETHER_URL, checkedOn: CHECKED },
  { id: "muse-glimmer-30b", provider: "open-weight", name: "Muse Glimmer 30B", sizeClass: "small",
    inputPerM: 0.35, outputPerM: 1.5, cachedInputPerM: 0.04,
    sourceUrl: TOGETHER_URL, checkedOn: CHECKED },
];