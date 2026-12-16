export type Provider =
  | "openai"
  | "anthropic"
  | "google"
  | "mistral"
  | "deepseek"
  | "open-weight";

export type SizeClass = "flagship" | "mid" | "small";

export interface ModelPricing {
  id: string;
  provider: Provider;
  name: string;
  sizeClass: SizeClass;
  /** USD per 1M input tokens (list price) */
  inputPerM: number;
  /** USD per 1M output tokens (list price) */
  outputPerM: number;
  /** USD per 1M cached input tokens (cache read). Missing = caching not listed. */
  cachedInputPerM?: number;
  /** USD per 1M tokens to write the cache. Missing = no write charge listed. */
  cacheWritePerM?: number;
  /** Fraction off for batch, e.g. 0.5 = 50% off. Missing = batch not listed. */
  batchDiscount?: number;
  sourceUrl: string;
  checkedOn: string;
  notes?: string;
}

// /** One line of a user's workload, e.g. "support chat on Model A". */
// export interface WorkloadLine {
//   id: string;
//   modelId: string;
//   requestsPerMonth: number;
//   inputTokensPerRequest: number;
//   outputTokensPerRequest: number;
// }

/** One line of a user's workload, e.g. "support chat on Model A". */
export interface WorkloadLine {
  id: string;
  modelId: string;
  requestsPerMonth: number;
  inputTokensPerRequest: number;
  outputTokensPerRequest: number;
  /** Share of input tokens that is a repeated prefix, 0 to 1. Missing = 0. */
  cachedPrefixShare?: number;
  /** Share of requests that can wait up to 24h, 0 to 1. Missing = 0. */
  batchableShare?: number;
    /** What the workload does. Missing = "chat". */
  taskType?: TaskType;
  /** How much quality the user needs. Missing = "good-enough". */
  quality?: QualityNeed;

}

export type TaskType =
  | "chat"
  | "classification"
  | "summarisation"
  | "code"
  | "rag"
  | "agentic";

export type QualityNeed = "frontier" | "good-enough" | "cheapest";