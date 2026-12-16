import { describe, expect, it } from "vitest";
import { MODELS } from "./models";
import { bestDowngrade, downgradeOptions, modelTier, tierOf } from "./tiers";
import type { WorkloadLine } from "./types";

const line: WorkloadLine = {
  id: "l1",
  modelId: "gpt-6.3-astra",
  requestsPerMonth: 1000,
  inputTokensPerRequest: 2000,
  outputTokensPerRequest: 500,
  taskType: "classification",
  quality: "good-enough",
};

describe("tiers", () => {
  it("maps scores to tiers at the band edges", () => {
    expect(tierOf(55)).toBe(1);
    expect(tierOf(54)).toBe(2);
    expect(tierOf(35)).toBe(2);
    expect(tierOf(34)).toBe(3);
    expect(tierOf(20)).toBe(3);
    expect(tierOf(19)).toBe(4);
  });

  it("has no tier for a model without a listed score", () => {
    expect(modelTier("ministral-3-3b")).toBeUndefined();
  });
});

describe("downgradeOptions", () => {
  it("returns only qualifying models, cheapest first", () => {
    const options = downgradeOptions(line, 20);
    expect(options.length).toBeGreaterThan(0);
    for (const o of options) expect(o.tier).toBeLessThanOrEqual(3);
    for (let i = 1; i < options.length; i++) {
      expect(options[i].monthlyCost).toBeGreaterThanOrEqual(options[i - 1].monthlyCost);
    }
  });

  it("only returns frontier models when the user needs frontier quality", () => {
    const options = downgradeOptions({ ...line, quality: "frontier" }, 20);
    expect(options.length).toBeGreaterThan(0);
    for (const o of options) expect(o.tier).toBe(1);
  });

  it("never recommends a model without a benchmark score", () => {
    const options = downgradeOptions({ ...line, quality: "cheapest" }, 50);
    expect(options.map((o) => o.model.id)).not.toContain("ministral-3-3b");
  });
});

describe("bestDowngrade", () => {
  it("finds a cheaper model for an expensive flagship on a simple task", () => {
    const astra = MODELS.find((m) => m.id === "gpt-6.3-astra")!;
    const best = bestDowngrade(astra, line);
    expect(best).toBeDefined();
    expect(best!.monthlyCost).toBeLessThan(36); // Astra costs $36 for this line
  });

  it("returns nothing when the current model is already the cheapest qualifying one", () => {
    const cheapest = downgradeOptions(line, 1)[0].model;
    expect(bestDowngrade(cheapest, line)).toBeUndefined();
  });
});