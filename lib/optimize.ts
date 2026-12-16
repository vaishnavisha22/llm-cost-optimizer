import { applyCachingThenBatch, monthlyCost } from "./cost";
import { MODELS } from "./models";
import { bestDowngrade, modelTier } from "./tiers";
import type { ModelPricing, TaskType, WorkloadLine } from "./types";

/** Meterline committed-capacity discount: flat 20% off list price (assignment assumption). */
export const METERLINE_DISCOUNT = 0.2;

/** Easy requests may be routed to models up to this tier (3 = capable). */
export const ROUTING_MAX_TIER = 3;

/** Assumed share of requests that are easy enough for a small model (judgment, see README). */
export const EASY_SHARE: Record<TaskType, number> = {
  classification: 0.7,
  summarisation: 0.5,
  chat: 0.4,
  rag: 0.3,
  code: 0.2,
  agentic: 0.1,
};

export type ModelLever = "none" | "downgrade" | "routing";

export interface LineResult {
  lineId: string;
  currentModelId: string;
  currentCost: number;
  modelLever: ModelLever;
  recommendedModelId?: string;
  routedModelId?: string;
  routedShare?: number;
  downgradeSavings: number;
  routingSavings: number;
  cachingSavings: number;
  batchSavings: number;
  meterlineSavings: number;
  totalSavings: number;
  optimizedBeforeMeterline: number;
  optimizedCost: number;
}

interface Part {
  model: ModelPricing;
  line: WorkloadLine;
}

interface PlanInfo {
  recommendedModelId?: string;
  routedModelId?: string;
  routedShare?: number;
}

function scaled(line: WorkloadLine, factor: number): WorkloadLine {
  return { ...line, requestsPerMonth: line.requestsPerMonth * factor };
}

function cheapestUpToTier(
  line: WorkloadLine,
  maxTier: number,
  models: ModelPricing[]
): ModelPricing | undefined {
  let best: ModelPricing | undefined;
  let bestCost = Infinity;
  for (const m of models) {
    const tier = modelTier(m.id);
    if (tier === undefined || tier > maxTier) continue;
    const cost = monthlyCost(m, line);
    if (cost < bestCost) {
      best = m;
      bestCost = cost;
    }
  }
  return best;
}

/** Prices one plan: model lever first, then caching, then batch, then Meterline. */
function evaluate(
  current: ModelPricing,
  line: WorkloadLine,
  parts: Part[],
  lever: ModelLever,
  info: PlanInfo
): LineResult {
  const currentCost = monthlyCost(current, line);
  let afterModel = 0;
  let caching = 0;
  let batch = 0;
  let remaining = 0;
  for (const p of parts) {
    afterModel += monthlyCost(p.model, p.line);
    const r = applyCachingThenBatch(p.model, p.line);
    caching += r.cachingSavings;
    batch += r.batchSavings;
    remaining += r.optimizedCost;
  }
  const modelSavings = currentCost - afterModel;
  const meterline = remaining * METERLINE_DISCOUNT;
  const optimizedCost = remaining - meterline;
  return {
    lineId: line.id,
    currentModelId: current.id,
    currentCost,
    modelLever: lever,
    ...info,
    downgradeSavings: lever === "downgrade" ? modelSavings : 0,
    routingSavings: lever === "routing" ? modelSavings : 0,
    cachingSavings: caching,
    batchSavings: batch,
    meterlineSavings: meterline,
    totalSavings: currentCost - optimizedCost,
    optimizedBeforeMeterline: remaining,
    optimizedCost,
  };
}

/** Tries "no model change", "downgrade" and "routing", and keeps the cheapest final result. */
export function optimizeLine(
  line: WorkloadLine,
  models: ModelPricing[] = MODELS
): LineResult {
  const current = models.find((m) => m.id === line.modelId);
  if (!current) throw new Error(`Unknown model: ${line.modelId}`);

  const candidates: LineResult[] = [
    evaluate(current, line, [{ model: current, line }], "none", {}),
  ];

  const down = bestDowngrade(current, line, models);
  if (down) {
    candidates.push(
      evaluate(current, line, [{ model: down.model, line }], "downgrade", {
        recommendedModelId: down.model.id,
      })
    );
  }

  const easy = EASY_SHARE[line.taskType ?? "chat"];
  const target = cheapestUpToTier(line, ROUTING_MAX_TIER, models);
  if (
    target &&
    target.id !== current.id &&
    monthlyCost(target, line) < monthlyCost(current, line)
  ) {
    candidates.push(
      evaluate(
        current,
        line,
        [
          { model: target, line: scaled(line, easy) },
          { model: current, line: scaled(line, 1 - easy) },
        ],
        "routing",
        { routedModelId: target.id, routedShare: easy }
      )
    );
  }

  return candidates.reduce((best, c) =>
    c.optimizedCost < best.optimizedCost ? c : best
  );
}

export interface WorkloadResult {
  lines: LineResult[];
  currentMonthly: number;
  optimizedMonthly: number;
  monthlySavings: number;
  annualSavings: number;
}

export function optimizeWorkload(
  lines: WorkloadLine[],
  models: ModelPricing[] = MODELS
): WorkloadResult {
  const results = lines.map((l) => optimizeLine(l, models));
  const currentMonthly = results.reduce((s, r) => s + r.currentCost, 0);
  const optimizedMonthly = results.reduce((s, r) => s + r.optimizedCost, 0);
  return {
    lines: results,
    currentMonthly,
    optimizedMonthly,
    monthlySavings: currentMonthly - optimizedMonthly,
    annualSavings: (currentMonthly - optimizedMonthly) * 12,
  };
}