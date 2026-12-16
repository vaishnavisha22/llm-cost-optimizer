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