import { describe, expect, it } from "vitest";
import { MODELS } from "./models";
import { cachingSavings } from "./cost";
import type { WorkloadLine } from "./types";

const baseLine: WorkloadLine = {
  id: "l1",
  modelId: "gpt-6.3-astra",
  requestsPerMonth: 1000,
  inputTokensPerRequest: 2000,
  outputTokensPerRequest: 500,
  cachedPrefixShare: 0.5,
};

describe("cachingSavings", () => {
  it("uses cache read and write prices", () => {
    const astra = MODELS.find((m) => m.id === "gpt-6.3-astra")!;
    // prefix = 1000 x 2000 x 0.5 = 1M tokens
    // normal = 1M x $8 = $8
    // cached = 1M x (0.9 x $0.40 + 0.1 x $10) = $1.36
    expect(cachingSavings(astra, baseLine)).toBeCloseTo(6.64, 5);
  });

  it("is 0 when the model has no listed cache price", () => {
    const small = MODELS.find((m) => m.id === "mistral-small-4")!;
    expect(cachingSavings(small, baseLine)).toBe(0);
  });

  it("is 0 when there is no repeated prefix", () => {
    const astra = MODELS.find((m) => m.id === "gpt-6.3-astra")!;
    expect(cachingSavings(astra, { ...baseLine, cachedPrefixShare: 0 })).toBe(0);
  });
});