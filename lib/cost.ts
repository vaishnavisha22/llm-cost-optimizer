import type { ModelPricing, WorkloadLine } from "./types";

/**
 * Current monthly cost in USD at list price.
 * Tokens per month = requests x tokens per request.
 * Cost = tokens / 1,000,000 x price per 1M tokens.
 */
export function monthlyCost(model: ModelPricing, line: WorkloadLine): number {
  const inputTokens = line.requestsPerMonth * line.inputTokensPerRequest;
  const outputTokens = line.requestsPerMonth * line.outputTokensPerRequest;
  return (
    (inputTokens * model.inputPerM + outputTokens * model.outputPerM) /
    1_000_000
  );
}

/** Assumed share of cached-prefix tokens served as cache reads. The rest pay the cache-write price. */
export const ASSUMED_CACHE_HIT_RATE = 0.9;

/**
 * Monthly savings from prompt caching on this model.
 * Returns 0 if the model has no listed cache price or the line has no repeated prefix.
 * Never negative: if caching would cost more, savings are 0.
 */
export function cachingSavings(model: ModelPricing, line: WorkloadLine): number {
  const share = line.cachedPrefixShare ?? 0;
  if (share <= 0 || model.cachedInputPerM === undefined) return 0;

  const prefixTokens =
    line.requestsPerMonth * line.inputTokensPerRequest * share;
  const normalCost = prefixTokens * model.inputPerM;

  const writePrice = model.cacheWritePerM ?? model.inputPerM;
  const hit = ASSUMED_CACHE_HIT_RATE;
  const cachedCost =
    prefixTokens * (hit * model.cachedInputPerM + (1 - hit) * writePrice);

  return Math.max(0, (normalCost - cachedCost) / 1_000_000);
}


function clamp01(x: number): number {
  return Math.min(1, Math.max(0, x));
}

/**
 * Monthly savings from batch pricing.
 * costBeforeBatch is the cost left AFTER earlier levers (e.g. caching),
 * so the same dollars are never discounted twice.
 * Returns 0 if the model has no listed batch discount.
 */
export function batchSavings(
  model: ModelPricing,
  line: WorkloadLine,
  costBeforeBatch: number
): number {
  const share = clamp01(line.batchableShare ?? 0);
  if (share === 0 || model.batchDiscount === undefined) return 0;
  return costBeforeBatch * share * model.batchDiscount;
}

export interface LeverBreakdown {
  currentCost: number;
  cachingSavings: number;
  batchSavings: number;
  totalSavings: number;
  optimizedCost: number;
}

/** Applies caching first, then batch on what is left. */
export function applyCachingThenBatch(
  model: ModelPricing,
  line: WorkloadLine
): LeverBreakdown {
  const currentCost = monthlyCost(model, line);
  const caching = cachingSavings(model, line);
  const afterCaching = currentCost - caching;
  const batch = batchSavings(model, line, afterCaching);
  const totalSavings = caching + batch;
  return {
    currentCost,
    cachingSavings: caching,
    batchSavings: batch,
    totalSavings,
    optimizedCost: currentCost - totalSavings,
  };
}

