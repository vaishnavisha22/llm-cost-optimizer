"use client";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useState, useSyncExternalStore } from "react";
import { MODELS } from "../lib/models";
import { optimizeWorkload } from "../lib/optimize";
import type { QualityNeed, TaskType, WorkloadLine } from "../lib/types";
import Results from "./Results";

const STORAGE_KEY = "llm-cost-optimizer:lines:v1";

const TASKS: { value: TaskType; label: string }[] = [
  { value: "chat", label: "Chat" },
  { value: "classification", label: "Classification / extraction" },
  { value: "summarisation", label: "Summarisation" },
  { value: "code", label: "Code generation" },
  { value: "rag", label: "RAG / Q&A" },
  { value: "agentic", label: "Agentic / multi-step" },
];

const QUALITY: { value: QualityNeed; label: string }[] = [
  { value: "frontier", label: "Must stay frontier" },
  { value: "good-enough", label: "Good enough is fine" },
  { value: "cheapest", label: "Cheapest that works" },
];

function newLine(): WorkloadLine {
  return {
    id: crypto.randomUUID(),
    modelId: "gpt-6.3-astra",
    requestsPerMonth: 40000,
    inputTokensPerRequest: 3000,
    outputTokensPerRequest: 400,
    taskType: "chat",
    quality: "good-enough",
    cachedPrefixShare: 0.6,
    batchableShare: 0,
  };
}

function loadLines(): WorkloadLine[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const valid = (parsed as WorkloadLine[]).filter((l) =>
          MODELS.some((m) => m.id === l.modelId)
        );
        if (valid.length > 0) return valid;
      }
    }
  } catch {
    // ignore broken saved data
  }
  return [newLine()];
}

/** False on the server, true in the browser (localStorage only exists there). */
function useIsClient(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
}

function NumberField(props: {
  label: string;
  value: number;
  onChange: (v: number) => void;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-medium">
        {props.label}
      </label>
      <input
        id={id}
        type="number"
        min={0}
        value={props.value}
        onChange={(e) => props.onChange(Math.max(0, Number(e.target.value) || 0))}
        className="rounded border border-gray-300 px-2 py-1"
      />
    </div>
  );
}

function SelectField(props: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (v: string) => void;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-medium">
        {props.label}
      </label>
      <select
        id={id}
        value={props.value}
        onChange={(e) => props.onChange(e.target.value)}
        className="rounded border border-gray-300 px-2 py-1"
      >
        {props.options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function Calculator() {
  const [lines, setLines] = useState<WorkloadLine[]>(loadLines);

    const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  async function saveReport() {
    setSaving(true);
    setSaveError("");
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lines }),
      });
      const data = (await res.json()) as { id?: string; error?: string };
      if (!res.ok || !data.id) throw new Error(data.error ?? "Could not save the report");
      router.push(`/r/${data.id}`);
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : "Could not save the report");
      setSaving(false);
    }
  }

  // Save on every change so the form survives reloads.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      // storage may be blocked
    }
  }, [lines]);

  function update(id: string, patch: Partial<WorkloadLine>) {
    setLines((prev) => prev.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  }

  const result = useMemo(() => {
    try {
      return optimizeWorkload(lines);
    } catch {
      return null;
    }
  }, [lines]);

  return (
    <main className="mx-auto max-w-4xl p-6">
      <h1 className="text-3xl font-bold">LLM Cost Optimizer</h1>
      <p className="mt-1 text-gray-600">
        Describe your workload and see where you can cut your API bill.
      </p>

      <div className="mt-6 flex flex-col gap-6">
        {lines.map((line, index) => (
          <section key={line.id} className="rounded border border-gray-300 p-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-semibold">Workload line {index + 1}</h2>
              {lines.length > 1 && (
                <button
                  type="button"
                  onClick={() => setLines((p) => p.filter((l) => l.id !== line.id))}
                  className="text-sm text-red-700 underline"
                >
                  Remove
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <SelectField
                label="Current model"
                value={line.modelId}
                options={MODELS.map((m) => ({ value: m.id, label: m.name }))}
                onChange={(v) => update(line.id, { modelId: v })}
              />
              <SelectField
                label="Task type"
                value={line.taskType ?? "chat"}
                options={TASKS}
                onChange={(v) => update(line.id, { taskType: v as TaskType })}
              />
              <SelectField
                label="Quality requirement"
                value={line.quality ?? "good-enough"}
                options={QUALITY}
                onChange={(v) => update(line.id, { quality: v as QualityNeed })}
              />
              <NumberField
                label="Requests per month"
                value={line.requestsPerMonth}
                onChange={(v) => update(line.id, { requestsPerMonth: v })}
              />
              <NumberField
                label="Avg input tokens per request"
                value={line.inputTokensPerRequest}
                onChange={(v) => update(line.id, { inputTokensPerRequest: v })}
              />
              <NumberField
                label="Avg output tokens per request"
                value={line.outputTokensPerRequest}
                onChange={(v) => update(line.id, { outputTokensPerRequest: v })}
              />
              <NumberField
                label="% of input that is a repeated prefix"
                value={Math.round((line.cachedPrefixShare ?? 0) * 100)}
                onChange={(v) =>
                  update(line.id, { cachedPrefixShare: Math.min(100, v) / 100 })
                }
              />
              <NumberField
                label="% of requests that can wait 24h"
                value={Math.round((line.batchableShare ?? 0) * 100)}
                onChange={(v) =>
                  update(line.id, { batchableShare: Math.min(100, v) / 100 })
                }
              />
            </div>
          </section>
        ))}
        <button
          type="button"
          onClick={() => setLines((p) => [...p, newLine()])}
          className="self-start rounded border border-gray-400 px-3 py-1"
        >
          + Add another line
        </button>
      </div>

      {result && <Results result={result} lines={lines} />}
            <div className="mt-6">
        <button
          type="button"
          onClick={saveReport}
          disabled={saving}
          className="rounded bg-black px-4 py-2 text-white disabled:opacity-50"
        >
          {saving ? "Saving…" : "Save report and get a shareable link"}
        </button>
        {saveError && (
          <p role="alert" className="mt-2 text-red-700">
            {saveError}
          </p>
        )}
      </div>

    </main>
  );
}

export default function Home() {
  const isClient = useIsClient();
  if (!isClient) {
    return (
      <main className="mx-auto max-w-4xl p-6">
        <h1 className="text-3xl font-bold">LLM Cost Optimizer</h1>
        <p className="mt-1 text-gray-600">Loading…</p>
      </main>
    );
  }
  return <Calculator />;
}

// "use client";

// import { useEffect, useId, useMemo, useState, useSyncExternalStore } from "react";
// import { MODELS } from "../lib/models";
// import { optimizeWorkload } from "../lib/optimize";
// import type { QualityNeed, TaskType, WorkloadLine } from "../lib/types";

// const STORAGE_KEY = "llm-cost-optimizer:lines:v1";

// const TASKS: { value: TaskType; label: string }[] = [
//   { value: "chat", label: "Chat" },
//   { value: "classification", label: "Classification / extraction" },
//   { value: "summarisation", label: "Summarisation" },
//   { value: "code", label: "Code generation" },
//   { value: "rag", label: "RAG / Q&A" },
//   { value: "agentic", label: "Agentic / multi-step" },
// ];

// const QUALITY: { value: QualityNeed; label: string }[] = [
//   { value: "frontier", label: "Must stay frontier" },
//   { value: "good-enough", label: "Good enough is fine" },
//   { value: "cheapest", label: "Cheapest that works" },
// ];

// const money = new Intl.NumberFormat("en-US", {
//   style: "currency",
//   currency: "USD",
//   maximumFractionDigits: 2,
// });

// function newLine(): WorkloadLine {
//   return {
//     id: crypto.randomUUID(),
//     modelId: "gpt-6.3-astra",
//     requestsPerMonth: 40000,
//     inputTokensPerRequest: 3000,
//     outputTokensPerRequest: 400,
//     taskType: "chat",
//     quality: "good-enough",
//     cachedPrefixShare: 0.6,
//     batchableShare: 0,
//   };
// }

// function modelName(id?: string): string {
//   return MODELS.find((m) => m.id === id)?.name ?? "";
// }

// function loadLines(): WorkloadLine[] {
//   try {
//     const raw = localStorage.getItem(STORAGE_KEY);
//     if (raw) {
//       const parsed: unknown = JSON.parse(raw);
//       if (Array.isArray(parsed)) {
//         const valid = (parsed as WorkloadLine[]).filter((l) =>
//           MODELS.some((m) => m.id === l.modelId)
//         );
//         if (valid.length > 0) return valid;
//       }
//     }
//   } catch {
//     // ignore broken saved data
//   }
//   return [newLine()];
// }

// /** False on the server, true in the browser (localStorage only exists there). */
// function useIsClient(): boolean {
//   return useSyncExternalStore(
//     () => () => {},
//     () => true,
//     () => false
//   );
// }

// function NumberField(props: {
//   label: string;
//   value: number;
//   onChange: (v: number) => void;
// }) {
//   const id = useId();
//   return (
//     <div className="flex flex-col gap-1">
//       <label htmlFor={id} className="text-sm font-medium">
//         {props.label}
//       </label>
//       <input
//         id={id}
//         type="number"
//         min={0}
//         value={props.value}
//         onChange={(e) => props.onChange(Math.max(0, Number(e.target.value) || 0))}
//         className="rounded border border-gray-300 px-2 py-1"
//       />
//     </div>
//   );
// }

// function SelectField(props: {
//   label: string;
//   value: string;
//   options: { value: string; label: string }[];
//   onChange: (v: string) => void;
// }) {
//   const id = useId();
//   return (
//     <div className="flex flex-col gap-1">
//       <label htmlFor={id} className="text-sm font-medium">
//         {props.label}
//       </label>
//       <select
//         id={id}
//         value={props.value}
//         onChange={(e) => props.onChange(e.target.value)}
//         className="rounded border border-gray-300 px-2 py-1"
//       >
//         {props.options.map((o) => (
//           <option key={o.value} value={o.value}>
//             {o.label}
//           </option>
//         ))}
//       </select>
//     </div>
//   );
// }

// function Calculator() {
//   const [lines, setLines] = useState<WorkloadLine[]>(loadLines);

//   // Save on every change so the form survives reloads.
//   useEffect(() => {
//     try {
//       localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
//     } catch {
//       // storage may be blocked
//     }
//   }, [lines]);

//   function update(id: string, patch: Partial<WorkloadLine>) {
//     setLines((prev) => prev.map((l) => (l.id === id ? { ...l, ...patch } : l)));
//   }

//   const result = useMemo(() => {
//     try {
//       return optimizeWorkload(lines);
//     } catch {
//       return null;
//     }
//   }, [lines]);

//   return (
//     <main className="mx-auto max-w-4xl p-6">
//       <h1 className="text-3xl font-bold">LLM Cost Optimizer</h1>
//       <p className="mt-1 text-gray-600">
//         Describe your workload and see where you can cut your API bill.
//       </p>

//       <div className="mt-6 flex flex-col gap-6">
//         {lines.map((line, index) => (
//           <section key={line.id} className="rounded border border-gray-300 p-4">
//             <div className="mb-3 flex items-center justify-between">
//               <h2 className="font-semibold">Workload line {index + 1}</h2>
//               {lines.length > 1 && (
//                 <button
//                   type="button"
//                   onClick={() => setLines((p) => p.filter((l) => l.id !== line.id))}
//                   className="text-sm text-red-700 underline"
//                 >
//                   Remove
//                 </button>
//               )}
//             </div>
//             <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
//               <SelectField
//                 label="Current model"
//                 value={line.modelId}
//                 options={MODELS.map((m) => ({ value: m.id, label: m.name }))}
//                 onChange={(v) => update(line.id, { modelId: v })}
//               />
//               <SelectField
//                 label="Task type"
//                 value={line.taskType ?? "chat"}
//                 options={TASKS}
//                 onChange={(v) => update(line.id, { taskType: v as TaskType })}
//               />
//               <SelectField
//                 label="Quality requirement"
//                 value={line.quality ?? "good-enough"}
//                 options={QUALITY}
//                 onChange={(v) => update(line.id, { quality: v as QualityNeed })}
//               />
//               <NumberField
//                 label="Requests per month"
//                 value={line.requestsPerMonth}
//                 onChange={(v) => update(line.id, { requestsPerMonth: v })}
//               />
//               <NumberField
//                 label="Avg input tokens per request"
//                 value={line.inputTokensPerRequest}
//                 onChange={(v) => update(line.id, { inputTokensPerRequest: v })}
//               />
//               <NumberField
//                 label="Avg output tokens per request"
//                 value={line.outputTokensPerRequest}
//                 onChange={(v) => update(line.id, { outputTokensPerRequest: v })}
//               />
//               <NumberField
//                 label="% of input that is a repeated prefix"
//                 value={Math.round((line.cachedPrefixShare ?? 0) * 100)}
//                 onChange={(v) =>
//                   update(line.id, { cachedPrefixShare: Math.min(100, v) / 100 })
//                 }
//               />
//               <NumberField
//                 label="% of requests that can wait 24h"
//                 value={Math.round((line.batchableShare ?? 0) * 100)}
//                 onChange={(v) =>
//                   update(line.id, { batchableShare: Math.min(100, v) / 100 })
//                 }
//               />
//             </div>
//           </section>
//         ))}
//         <button
//           type="button"
//           onClick={() => setLines((p) => [...p, newLine()])}
//           className="self-start rounded border border-gray-400 px-3 py-1"
//         >
//           + Add another line
//         </button>
//       </div>

//       {result && (
//         <section className="mt-8" aria-live="polite">
//           <h2 className="text-xl font-semibold">Your results</h2>
//           <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
//             <div className="rounded border border-gray-300 p-4">
//               <p className="text-sm text-gray-600">Current monthly spend</p>
//               <p className="text-2xl font-bold">{money.format(result.currentMonthly)}</p>
//             </div>
//             <div className="rounded border border-gray-300 p-4">
//               <p className="text-sm text-gray-600">Optimised monthly spend</p>
//               <p className="text-2xl font-bold">{money.format(result.optimizedMonthly)}</p>
//             </div>
//             <div className="rounded border border-gray-300 p-4">
//               <p className="text-sm text-gray-600">Annual savings</p>
//               <p className="text-2xl font-bold">{money.format(result.annualSavings)}</p>
//             </div>
//           </div>

//           <ul className="mt-4 flex flex-col gap-3">
//             {result.lines.map((r, i) => (
//               <li key={r.lineId} className="rounded border border-gray-300 p-4">
//                 <p className="font-semibold">
//                   Line {i + 1}: {modelName(r.currentModelId)} at {money.format(r.currentCost)}/month
//                 </p>
//                 <p>
//                   {r.modelLever === "downgrade" &&
//                     `Switch to ${modelName(r.recommendedModelId)}.`}
//                   {r.modelLever === "routing" &&
//                     `Send ${Math.round((r.routedShare ?? 0) * 100)}% of requests to ${modelName(r.routedModelId)} and keep the rest.`}
//                   {r.modelLever === "none" && "Keep your current model."}
//                 </p>
//                 <p className="text-sm text-gray-600">
//                   Model change {money.format(r.downgradeSavings + r.routingSavings)} · Caching{" "}
//                   {money.format(r.cachingSavings)} · Batch {money.format(r.batchSavings)} ·
//                   Meterline 20% {money.format(r.meterlineSavings)} · Total saved{" "}
//                   {money.format(r.totalSavings)}/month
//                 </p>
//               </li>
//             ))}
//           </ul>
//         </section>
//       )}
//     </main>
//   );
// }

// export default function Home() {
//   const isClient = useIsClient();
//   if (!isClient) {
//     return (
//       <main className="mx-auto max-w-4xl p-6">
//         <h1 className="text-3xl font-bold">LLM Cost Optimizer</h1>
//         <p className="mt-1 text-gray-600">Loading…</p>
//       </main>
//     );
//   }
//   return <Calculator />;
// }