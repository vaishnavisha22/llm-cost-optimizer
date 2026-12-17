import { MODELS } from "../lib/models";
import type { LineResult, WorkloadResult } from "../lib/optimize";
import { AA_SCORES, downgradeOptions, modelTier } from "../lib/tiers";
import type { WorkloadLine } from "../lib/types";

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

const nameOf = (id?: string) => MODELS.find((m) => m.id === id)?.name ?? "";

function reason(r: LineResult, line: WorkloadLine): string {
  const task = line.taskType ?? "chat";
  if (r.modelLever === "downgrade") {
    return `${nameOf(r.recommendedModelId)} meets the quality tier needed for ${task} and costs less at your volume.`;
  }
  if (r.modelLever === "routing") {
    const pct = Math.round((r.routedShare ?? 0) * 100);
    return `Sending about ${pct}% of easy requests to ${nameOf(r.routedModelId)} beats the other options for this line.`;
  }
  return "Your model is already a good fit for your quality need, so the savings come from caching, batch and Meterline pricing.";
}

function tradeoff(optionId: string, currentId: string): string {
  if (optionId === currentId) return "This is your current model.";
  const opt = modelTier(optionId);
  const cur = modelTier(currentId);
  if (opt === undefined) return "No benchmark score listed.";
  if (cur === undefined) {
    return "Your current model has no listed benchmark score, so quality cannot be compared.";
  }
  if (opt === cur) return "Same quality tier as your current model.";
  if (opt > cur) {
    return `Lower quality tier (Tier ${opt} vs Tier ${cur}), but it still meets your requirement.`;
  }
  return `Higher quality tier (Tier ${opt} vs Tier ${cur}).`;
}

export default function Results({
  result,
  lines,
}: {
  result: WorkloadResult;
  lines: WorkloadLine[];
}) {
  const levers = [
    {
      label: "Model change",
      value: result.lines.reduce((s, r) => s + r.downgradeSavings + r.routingSavings, 0),
    },
    { label: "Caching", value: result.lines.reduce((s, r) => s + r.cachingSavings, 0) },
    { label: "Batch", value: result.lines.reduce((s, r) => s + r.batchSavings, 0) },
    { label: "Meterline 20%", value: result.lines.reduce((s, r) => s + r.meterlineSavings, 0) },
  ];
  const maxLever = Math.max(...levers.map((l) => l.value), 1);

  return (
    <section className="mt-10" aria-live="polite">
      <h2 className="text-2xl font-semibold">Your results</h2>

      <div className="hero-card mt-4">
        <p className="eyebrow">Potential savings</p>
        <p className="mt-1 text-5xl font-bold tracking-tight sm:text-7xl">
          {money.format(result.annualSavings)}
          <span className="muted text-2xl font-normal"> / year</span>
        </p>
        <div className="mt-6 grid grid-cols-2 gap-4">
          <div>
            <p className="muted text-sm">Current monthly spend</p>
            <p className="text-xl font-semibold">{money.format(result.currentMonthly)}</p>
          </div>
          <div>
            <p className="muted text-sm">Optimised monthly spend</p>
            <p className="text-xl font-semibold">{money.format(result.optimizedMonthly)}</p>
          </div>
        </div>
      </div>

      {result.monthlySavings > 1000 && (
        <div className="callout callout-info mt-4">
          <h3 className="font-semibold">Capture more of this with Meterline</h3>
          <p className="mt-1">
            You could save about {money.format(result.monthlySavings)} per month. Meterline
            sells committed-use capacity at a discount and runs a routing gateway that sends
            each request to the cheapest model that can handle it.
          </p>
        </div>
      )}

      {result.monthlySavings < 50 && (
        <div className="callout callout-muted mt-4">
          <h3 className="font-semibold">Your setup already looks efficient</h3>
          <p className="mt-1">
            We found only about {money.format(result.monthlySavings)} per month in savings.
            We will not invent more. Prices change often, so we can tell you when prices drop
            for your stack.
          </p>
        </div>
      )}

      <h3 className="mt-10 text-lg font-semibold">Where the savings come from</h3>
      <ul className="mt-3 flex flex-col gap-3">
        {levers.map((l) => (
          <li key={l.label} className="grid grid-cols-[9rem_1fr_6rem] items-center gap-3">
            <span className="text-sm">{l.label}</span>
            <div className="bar-track" aria-hidden="true">
              <div className="bar-fill" style={{ width: `${(l.value / maxLever) * 100}%` }} />
            </div>
            <span className="text-right text-sm font-medium">{money.format(l.value)}</span>
          </li>
        ))}
      </ul>
      <p className="muted mt-2 text-xs">
        Order applied: model change, then caching on the new model, then batch on what is
        left, then the Meterline 20% discount (an assumption). Monthly figures.
      </p>

      <h3 className="mt-10 text-lg font-semibold">Per-line breakdown</h3>
      <ul className="mt-3 flex flex-col gap-5">
        {result.lines.map((r, i) => {
          const line = lines[i];
          const options = downgradeOptions(line, 3);
          return (
            <li key={r.lineId} className="card">
              <p className="font-semibold">
                Line {i + 1}: {nameOf(r.currentModelId)} at {money.format(r.currentCost)}/month
              </p>
              <p className="mt-1">
                {r.modelLever === "downgrade" && `Switch to ${nameOf(r.recommendedModelId)}.`}
                {r.modelLever === "routing" &&
                  `Route ${Math.round((r.routedShare ?? 0) * 100)}% of requests to ${nameOf(r.routedModelId)} and keep the rest.`}
                {r.modelLever === "none" && "Keep your current model."}{" "}
                You save {money.format(r.totalSavings)}/month.
              </p>
              <p className="muted text-sm">{reason(r, line)}</p>
              {r.modelLever === "downgrade" && (
                <p className="warn-text mt-1">
                  Benchmarks are general scores. Test the cheaper model on your own prompts
                  before switching, because quality on your task can differ.
                </p>
              )}

              <div className="mt-4 overflow-x-auto">
                <table className="data-table w-full text-left">
                  <caption className="mb-2 text-left font-medium">
                    Top options that meet your quality need (list price, no other levers)
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col">Model</th>
                      <th scope="col">Tier (score)</th>
                      <th scope="col">In / out per 1M</th>
                      <th scope="col">Per month</th>
                      <th scope="col">Trade-off</th>
                    </tr>
                  </thead>
                  <tbody>
                    {options.map((o) => (
                      <tr key={o.model.id}>
                        <td className="font-medium">{o.model.name}</td>
                        <td>
                          Tier {o.tier} ({AA_SCORES[o.model.id]})
                        </td>
                        <td>
                          ${o.model.inputPerM} / ${o.model.outputPerM}
                        </td>
                        <td>{money.format(o.monthlyCost)}</td>
                        <td>{tradeoff(o.model.id, r.currentModelId)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}