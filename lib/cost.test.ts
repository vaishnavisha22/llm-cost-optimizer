// import { describe, expect, it } from "vitest";
// import { MODELS } from "./models";
// import { monthlyCost } from "./cost";
// import type { WorkloadLine } from "./types";

// describe("monthlyCost", () => {
//   it("computes input and output cost from list prices", () => {
//     //  console.log(MODELS.map((m) => m.id));
//     const astra = MODELS.find((m) => m.id === "gpt-6.3-astra")!;
//     const line: WorkloadLine = {
//       id: "l1",
//       modelId: astra.id,
//       requestsPerMonth: 1000,
//       inputTokensPerRequest: 2000,
//       outputTokensPerRequest: 500,
//     };
//     // input: 1000 x 2000 = 2M tokens x $8  = $16
//     // output: 1000 x 500 = 0.5M tokens x $40 = $20
//     expect(monthlyCost(astra, line)).toBeCloseTo(36, 5);
//   });

//   it("returns 0 when there are no requests", () => {
//     const luna = MODELS.find((m) => m.id === "gpt-6-luna")!;
//     const line: WorkloadLine = {
//       id: "l2",
//       modelId: luna.id,
//       requestsPerMonth: 0,
//       inputTokensPerRequest: 1000,
//       outputTokensPerRequest: 200,
//     };
//     expect(monthlyCost(luna, line)).toBe(0);
//   });
// });

// function clamp01(x: number): number {
//   return Math.min(1, Math.max(0, x));
// }


import { describe, expect, it } from "vitest";
import { MODELS } from "./models";
import { monthlyCost } from "./cost";
import type { WorkloadLine } from "./types";

describe("monthlyCost", () => {
  it("computes input and output cost from list prices", () => {
    const astra = MODELS.find((m) => m.id === "gpt-6.3-astra")!;
    const line: WorkloadLine = {
      id: "l1",
      modelId: astra.id,
      requestsPerMonth: 1000,
      inputTokensPerRequest: 2000,
      outputTokensPerRequest: 500,
    };
    // input: 1000 x 2000 = 2M tokens x $8  = $16
    // output: 1000 x 500 = 0.5M tokens x $40 = $20
    expect(monthlyCost(astra, line)).toBeCloseTo(36, 5);
  });

  it("returns 0 when there are no requests", () => {
    const luna = MODELS.find((m) => m.id === "gpt-6-luna")!;
    const line: WorkloadLine = {
      id: "l2",
      modelId: luna.id,
      requestsPerMonth: 0,
      inputTokensPerRequest: 1000,
      outputTokensPerRequest: 200,
    };
    expect(monthlyCost(luna, line)).toBe(0);
  });
});
