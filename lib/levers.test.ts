import { describe, expect, it } from "vitest";
import { MODELS } from "./models";
import { applyCachingThenBatch, batchSavings, monthlyCost } from "./cost";
import type { WorkloadLine } from "./types";

const line: WorkloadLine = {
  id: "l1",
  modelId: "gpt-6.3-astra",
  requestsPerMonth: 1000,
  inputTokensPerRequest: 2000,
  outputTokensPerRequest: 500,
  cachedPrefixShare: 0.5,
  batchableShare: 0.4,
};

describe("batchSavings", () => {
  it("discounts only the batchable share", () => {
    const astra = MODELS.find((m) => m.id === "gpt-6.3-astra")!;
    // 100 x 0.4 share x 0.5 discount = 20
    expect(batchSavings(astra, line, 100)).toBeCloseTo(20, 5);
  });

  it("is 0 when the model has no listed batch discount", () => {
    const flash = MODELS.find((m) => m.id === "deepseek-flash")!;
    expect(batchSavings(flash, line, 100)).toBe(0);
  });
});

describe("levers do not double-count", () => {
  const astra = MODELS.find((m) => m.id === "gpt-6.3-astra")!;

  it("applies batch to the cost left after caching", () => {
    const r = applyCachingThenBatch(astra, line);
    // current 36, caching 6.64, after caching 29.36
    // batch = 29.36 x 0.4 x 0.5 = 5.872
    expect(r.currentCost).toBeCloseTo(36, 5);
    expect(r.cachingSavings).toBeCloseTo(6.64, 5);
    expect(r.batchSavings).toBeCloseTo(5.872, 5);
    expect(r.optimizedCost).toBeCloseTo(23.488, 5);
  });

  it("saves less than naively adding both levers on the original cost", () => {
    const r = applyCachingThenBatch(astra, line);
    const naiveBatch = batchSavings(astra, line, monthlyCost(astra, line)); // 7.2
    expect(r.totalSavings).toBeLessThan(r.cachingSavings + naiveBatch);
  });

  it("never saves more than the current cost", () => {
    const full = { ...line, cachedPrefixShare: 1, batchableShare: 1 };
    const r = applyCachingThenBatch(astra, full);
    expect(r.optimizedCost).toBeGreaterThanOrEqual(0);
    expect(r.totalSavings).toBeLessThanOrEqual(r.currentCost);
  });
});