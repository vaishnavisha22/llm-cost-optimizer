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
    <section className="mt-8" aria-live="polite">
      <h2 className="text-xl font-semibold">Your results</h2>

          <div className="mt-3 rounded-2xl bg-[#0b1220] p-8 text-white">
        <p className="text-sm uppercase tracking-wide text-green-300">Potential savings</p>
        <p className="mt-1 text-5xl font-bold sm:text-7xl">
          {money.format(result.annualSavings)}
          <span className="text-2xl font-normal text-gray-300"> / year</span>
        </p>
        <div className="mt-6 grid grid-cols-2 gap-4 text-sm text-gray-300">
          <div>
            <p>Current monthly spend</p>
            <p className="text-xl font-semibold text-white">{money.format(result.currentMonthly)}</p>
          </div>
          <div>
            <p>Optimised monthly spend</p>
            <p className="text-xl font-semibold text-white">{money.format(result.optimizedMonthly)}</p>
          </div>
        </div>
      </div>

      {result.monthlySavings > 1000 && (
        <div className="mt-4 rounded border border-blue-700 bg-blue-50 p-4">
          <h3 className="font-semibold">Capture more of this with Meterline</h3>
          <p className="mt-1">
            You could save about {money.format(result.monthlySavings)} per month. Meterline
            sells committed-use capacity at a discount and runs a routing gateway that sends
            each request to the cheapest model that can handle it.
          </p>
        </div>
      )}

      {result.monthlySavings < 50 && (
        <div className="mt-4 rounded border border-gray-400 bg-gray-50 p-4">
          <h3 className="font-semibold">Your setup already looks efficient</h3>
          <p className="mt-1">
            We found only about {money.format(result.monthlySavings)} per month in savings.
            We will not invent more. Prices change often, so we can tell you when prices drop
            for your stack.
          </p>
        </div>
      )}

      <h3 className="mt-8 text-lg font-semibold">Where the savings come from</h3>
      <ul className="mt-2 flex flex-col gap-2">
        {levers.map((l) => (
          <li key={l.label} className="grid grid-cols-[9rem_1fr_6rem] items-center gap-3">
            <span className="text-sm">{l.label}</span>
            <div className="h-4 rounded bg-gray-200" aria-hidden="true">
              <div
                className="h-4 rounded bg-green-700"
                style={{ width: `${(l.value / maxLever) * 100}%` }}
              />
            </div>
            <span className="text-right text-sm font-medium">{money.format(l.value)}</span>
          </li>
        ))}
      </ul>
      <p className="mt-1 text-xs text-gray-600">
        Order applied: model change, then caching on the new model, then batch on what is
        left, then the Meterline 20% discount (an assumption). Monthly figures.
      </p>

      <h3 className="mt-8 text-lg font-semibold">Per-line breakdown</h3>
      <ul className="mt-2 flex flex-col gap-6">
        {result.lines.map((r, i) => {
          const line = lines[i];
          const options = downgradeOptions(line, 3);
          return (
            <li key={r.lineId} className="rounded border border-gray-300 p-4">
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
              <p className="text-sm text-gray-700">{reason(r, line)}</p>
                            {r.modelLever === "downgrade" && (
                <p className="mt-1 text-sm text-amber-800">
                  Benchmarks are general scores. Test the cheaper model on your own prompts
                  before switching, because quality on your task can differ.
                </p>
              )}

              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <caption className="mb-1 text-left font-medium">
                    Top options that meet your quality need (list price, no other levers)
                  </caption>
                  <thead>
                    <tr className="border-b border-gray-300">
                      <th scope="col" className="py-1 pr-3">Model</th>
                      <th scope="col" className="py-1 pr-3">Tier (score)</th>
                      <th scope="col" className="py-1 pr-3">In / out per 1M</th>
                      <th scope="col" className="py-1 pr-3">Per month</th>
                      <th scope="col" className="py-1">Trade-off</th>
                    </tr>
                  </thead>
                  <tbody>
                    {options.map((o) => (
                      <tr key={o.model.id} className="border-b border-gray-200 align-top">
                        <td className="py-1 pr-3 font-medium">{o.model.name}</td>
                        <td className="py-1 pr-3">
                          Tier {o.tier} ({AA_SCORES[o.model.id]})
                        </td>
                        <td className="py-1 pr-3">
                          ${o.model.inputPerM} / ${o.model.outputPerM}
                        </td>
                        <td className="py-1 pr-3">{money.format(o.monthlyCost)}</td>
                        <td className="py-1">{tradeoff(o.model.id, r.currentModelId)}</td>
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