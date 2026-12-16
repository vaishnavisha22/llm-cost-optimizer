import { monthlyCost } from "./cost";
import { MODELS } from "./models";
import type { ModelPricing, QualityNeed, TaskType, WorkloadLine } from "./types";

/** 1 = best, 4 = most basic. */
export type Tier = 1 | 2 | 3 | 4;

/** Artificial Analysis Intelligence Index scores, copied from MODEL_TIERS.md. Missing = not listed. */
export const AA_SCORES: Partial<Record<string, number>> = {
  "gpt-6.3-astra": 64,
  "gpt-6.2-sol": 57,
  "gpt-6-luna": 28,
  "claude-fable-5.2": 65,
  "claude-sonnet-5.5": 55,
  "claude-haiku-5.5": 37,
  "gemini-4-carbon": 60,
  "gemini-4-neon": 62,
  "gemini-4-hydrogen": 54,
  "gemini-3.5-flash-lite": 12,
  "mistral-large-4": 26,
  "mistral-small-4": 4,
  "deepseek-v4-pro": 23,
  "deepseek-flash": 41,
  "muse-spark-open": 25,
  "muse-glimmer-30b": 6,
};

export function tierOf(score: number): Tier {
  if (score >= 55) return 1;
  if (score >= 35) return 2;
  if (score >= 20) return 3;
  return 4;
}

/** Undefined when the model has no listed benchmark score. */
export function modelTier(modelId: string): Tier | undefined {
  const score = AA_SCORES[modelId];
  return score === undefined ? undefined : tierOf(score);
}

/** Worst tier (highest number) acceptable for each task and quality need. */
export const MIN_TIER: Record<TaskType, Record<QualityNeed, Tier>> = {
  chat: { frontier: 1, "good-enough": 3, cheapest: 3 },
  classification: { frontier: 1, "good-enough": 3, cheapest: 4 },
  summarisation: { frontier: 1, "good-enough": 3, cheapest: 3 },
  code: { frontier: 1, "good-enough": 2, cheapest: 3 },
  rag: { frontier: 1, "good-enough": 2, cheapest: 3 },
  agentic: { frontier: 1, "good-enough": 2, cheapest: 2 },
};

export interface ModelOption {
  model: ModelPricing;
  tier: Tier;
  monthlyCost: number;
}

/**
 * Models that meet the line's quality need, cheapest first.
 * Cost is the line's real token volume priced on each candidate model.
 * Models without a benchmark score are never included.
 */
export function downgradeOptions(
  line: WorkloadLine,
  limit = 3,
  models: ModelPricing[] = MODELS
): ModelOption[] {
  const needed = MIN_TIER[line.taskType ?? "chat"][line.quality ?? "good-enough"];
  const options: ModelOption[] = [];
  for (const model of models) {
    const tier = modelTier(model.id);
    if (tier === undefined || tier > needed) continue;
    options.push({ model, tier, monthlyCost: monthlyCost(model, line) });
  }
  options.sort((a, b) => a.monthlyCost - b.monthlyCost);
  return options.slice(0, limit);
}

/** The cheapest qualifying model, only if it is strictly cheaper than the current one. */
export function bestDowngrade(
  current: ModelPricing,
  line: WorkloadLine,
  models: ModelPricing[] = MODELS
): ModelOption | undefined {
  const best = downgradeOptions(line, 1, models)[0];
  return best && best.monthlyCost < monthlyCost(current, line) ? best : undefined;
}