/** Abuse limits. Change a number here and every route follows. */
export const LIMITS = {
  /** AI intake calls per IP per hour. */
  intakePerIpPerHour: 6,
  /**
   * AI intake calls per UTC day across all visitors (hard cap).
   * Worst case per call: about 1,600 input and 2,000 output tokens on Gemini Flash-Lite
   * ($0.30 / $2.50 per 1M) is roughly $0.0055, so 500 calls stay near $2.75 per day.
   */
  intakeDaily: 500,
  leadsPerIpPerHour: 5,
  reportsPerIpPerHour: 20,
};