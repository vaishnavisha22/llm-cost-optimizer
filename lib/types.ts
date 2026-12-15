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