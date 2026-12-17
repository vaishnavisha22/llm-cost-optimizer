import { describe, expect, it } from "vitest";
import { MAX_INTAKE_CHARS, parseIntake, stripFences } from "./intake";

const goodLine = {
  model: "gpt-6.3-astra",
  requestsPerMonth: 40000,
  inputTokensPerRequest: 3000,
  outputTokensPerRequest: 400,
  taskType: "chat",
  quality: "good-enough",
  cachedPrefixPercent: 60,
  batchablePercent: 0,
  inferredFields: ["inputTokensPerRequest", "cachedPrefixPercent"],
};

describe("parseIntake", () => {
  it("maps a valid reply to a workload line and keeps the inferred flags", () => {
    const r = parseIntake(JSON.stringify({ lines: [goodLine] }));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.lines[0].line.requestsPerMonth).toBe(40000);
    expect(r.lines[0].line.cachedPrefixShare).toBeCloseTo(0.6, 8);
    expect(r.lines[0].inferred).toContain("inputTokensPerRequest");
    expect(r.lines[0].inferred).toContain("cachedPrefixShare");
    expect(r.lines[0].inferred).not.toContain("requestsPerMonth");
  });

  it("rejects a task type outside the allowed list", () => {
    const bad = { ...goodLine, taskType: "poetry" };
    expect(parseIntake(JSON.stringify({ lines: [bad] })).ok).toBe(false);
  });

  it("rejects text that is not JSON and an empty list of lines", () => {
    expect(parseIntake("Sure! Here is your workload").ok).toBe(false);
    expect(parseIntake(JSON.stringify({ lines: [] })).ok).toBe(false);
  });

  it("accepts JSON wrapped in a code fence", () => {
    const wrapped = "```json\n" + JSON.stringify({ lines: [goodLine] }) + "\n```";
    expect(stripFences(wrapped).startsWith("{")).toBe(true);
    expect(parseIntake(wrapped).ok).toBe(true);
  });

  it("fills defaults and marks them inferred when values are missing or unknown", () => {
    const sparse = { model: "made-up-model", requestsPerMonth: -5, taskType: null };
    const r = parseIntake(JSON.stringify({ lines: [sparse] }));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const { line, inferred } = r.lines[0];
    expect(line.modelId).toBe("gpt-6.3-astra");
    expect(line.requestsPerMonth).toBeGreaterThan(0);
    expect(inferred).toEqual(
      expect.arrayContaining(["modelId", "requestsPerMonth", "taskType", "quality"])
    );
  });

  it("caps huge numbers and keeps at most five lines", () => {
    const many = Array.from({ length: 8 }, () => ({ ...goodLine, requestsPerMonth: 1e15 }));
    const r = parseIntake(JSON.stringify({ lines: many }));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.lines).toHaveLength(5);
    expect(r.lines[0].line.requestsPerMonth).toBeLessThanOrEqual(10_000_000_000);
    expect(MAX_INTAKE_CHARS).toBe(1500);
  });
});