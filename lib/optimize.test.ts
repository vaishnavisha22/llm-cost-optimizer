import { describe, expect, it } from "vitest";
import { cachingSavings } from "./cost";
import { MODELS } from "./models";
import { METERLINE_DISCOUNT, optimizeLine, optimizeWorkload } from "./optimize";
import { modelTier } from "./tiers";
import type { QualityNeed, TaskType, WorkloadLine } from "./types";

const base: WorkloadLine = {
  id: "l1",
  modelId: "gpt-6.3-astra",
  requestsPerMonth: 1000,
  inputTokensPerRequest: 2000,
  outputTokensPerRequest: 500,
  taskType: "classification",
  quality: "good-enough",
  cachedPrefixShare: 0.5,
  batchableShare: 0.4,
};

describe("optimizeLine", () => {
  it("applies the Meterline discount to what is left when no other lever helps", () => {
    // Ministral 3B is the cheapest model, so no downgrade or routing is possible.
    const line: WorkloadLine = {
      ...base,
      modelId: "ministral-3-3b",
      cachedPrefixShare: 0,
      batchableShare: 0,
    };
    const r = optimizeLine(line);
    // cost = 2M x $0.1 + 0.5M x $0.1 = $0.25
    expect(r.modelLever).toBe("none");
    expect(r.currentCost).toBeCloseTo(0.25, 8);
    expect(r.totalSavings).toBeCloseTo(0.25 * METERLINE_DISCOUNT, 8);
    expect(r.optimizedCost).toBeCloseTo(0.2, 8);
  });

  it("lever savings add up to the total", () => {
    const r = optimizeLine(base);
    const sum =
      r.downgradeSavings + r.routingSavings + r.cachingSavings +
      r.batchSavings + r.meterlineSavings;
    expect(sum).toBeCloseTo(r.totalSavings, 8);
    expect(r.currentCost - r.totalSavings).toBeCloseTo(r.optimizedCost, 8);
  });

  it("prices caching on the recommended model, not the model it replaces", () => {
    const r = optimizeLine(base);
    expect(r.modelLever).toBe("downgrade");
    const recommended = MODELS.find((m) => m.id === r.recommendedModelId)!;
    const astra = MODELS.find((m) => m.id === "gpt-6.3-astra")!;
    expect(r.cachingSavings).toBeCloseTo(cachingSavings(recommended, base), 8);
    expect(r.cachingSavings).toBeLessThan(cachingSavings(astra, base));
  });

  it("keeps a must-stay-frontier line on a frontier model", () => {
    const r = optimizeLine({
      ...base,
      modelId: "claude-fable-5.2",
      taskType: "code",
      quality: "frontier",
    });
    if (r.recommendedModelId) {
      expect(modelTier(r.recommendedModelId)).toBe(1);
    }
    expect(r.optimizedCost).toBeLessThan(r.currentCost);
  });

  it("routes easy requests when already on the cheapest qualifying model", () => {
    const r = optimizeLine({
      ...base,
      modelId: "gpt-6.2-sol",
      taskType: "chat",
      quality: "frontier",
    });
    expect(r.modelLever).toBe("routing");
    expect(r.routedShare).toBe(0.4);
    expect(r.routingSavings).toBeGreaterThan(0);
    expect(r.downgradeSavings).toBe(0);
  });

  it("never produces negative savings or NaN for any model, task and quality", () => {
    const tasks: TaskType[] = ["chat", "classification", "summarisation", "code", "rag", "agentic"];
    const needs: QualityNeed[] = ["frontier", "good-enough", "cheapest"];
    for (const m of MODELS) {
      for (const taskType of tasks) {
        for (const quality of needs) {
          const r = optimizeLine({ ...base, modelId: m.id, taskType, quality });
          expect(Number.isFinite(r.optimizedCost)).toBe(true);
          expect(r.totalSavings).toBeGreaterThanOrEqual(-1e-9);
          expect(r.optimizedCost).toBeLessThanOrEqual(r.currentCost + 1e-9);
          expect(r.optimizedCost).toBeGreaterThanOrEqual(-1e-9);
        }
      }
    }
  });
});

describe("optimizeWorkload", () => {
  it("sums lines and computes annual savings as 12 months", () => {
    const lines: WorkloadLine[] = [
      base,
      { ...base, id: "l2", modelId: "claude-fable-5.2", taskType: "summarisation" },
    ];
    const w = optimizeWorkload(lines);
    expect(w.lines).toHaveLength(2);
    expect(w.monthlySavings).toBeCloseTo(w.currentMonthly - w.optimizedMonthly, 8);
    expect(w.annualSavings).toBeCloseTo(w.monthlySavings * 12, 8);
  });
});