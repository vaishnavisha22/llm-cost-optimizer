"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useState, useSyncExternalStore } from "react";
import type { IntakeLine } from "../lib/intake";
import { MODELS } from "../lib/models";
import { optimizeWorkload } from "../lib/optimize";
import type { QualityNeed, TaskType, WorkloadLine } from "../lib/types";
import IntakeBox from "./IntakeBox";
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

function Hero() {
  return (
    <header className="mb-8">
      <p className="eyebrow">Free LLM cost optimizer</p>
      <h1 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">
        What should your LLM bill actually cost?
      </h1>
      <p className="muted mt-3 max-w-2xl text-lg">
        Describe your workload and see cheaper models, caching and batch savings in seconds.
        Free, no login.
      </p>
    </header>
  );
}

function InferredBadge() {
  return <span className="badge-inferred">inferred</span>;
}

function NumberField(props: {
  label: string;
  value: number;
  inferred?: boolean;
  onChange: (v: number) => void;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="field-label">
        {props.label}
        {props.inferred && <InferredBadge />}
      </label>
      <input
        id={id}
        type="number"
        min={0}
        value={props.value}
        onChange={(e) => props.onChange(Math.max(0, Number(e.target.value) || 0))}
        className="input"
      />
    </div>
  );
}

function SelectField(props: {
  label: string;
  value: string;
  inferred?: boolean;
  options: { value: string; label: string }[];
  onChange: (v: string) => void;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="field-label">
        {props.label}
        {props.inferred && <InferredBadge />}
      </label>
      <select
        id={id}
        value={props.value}
        onChange={(e) => props.onChange(e.target.value)}
        className="input"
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
  const [inferred, setInferred] = useState<Record<string, string[]>>({});
  const [confirmed, setConfirmed] = useState(true);
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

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
    // A value the user edits is no longer a guess.
    setInferred((prev) => {
      const current = prev[id];
      if (!current) return prev;
      return { ...prev, [id]: current.filter((k) => !(k in patch)) };
    });
  }

  function applyIntake(items: IntakeLine[]) {
    setLines(items.map((i) => i.line));
    setInferred(Object.fromEntries(items.map((i) => [i.line.id, i.inferred])));
    setConfirmed(false);
  }

  async function saveReport() {
    setSaving(true);
    setSaveError("");
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lines }),
      });
      const data = (await res.json().catch(() => ({}))) as { id?: string; error?: string };
      if (!res.ok || !data.id) throw new Error(data.error ?? "Could not save the report");
      router.push(`/r/${data.id}`);
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : "Could not save the report");
      setSaving(false);
    }
  }

  const result = useMemo(() => {
    try {
      return optimizeWorkload(lines);
    } catch {
      return null;
    }
  }, [lines]);

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <Hero />

      <IntakeBox onApply={applyIntake} />

      {!confirmed && (
        <div className="callout callout-info mb-5" role="status">
          <h2 className="font-semibold">Check what the AI filled in</h2>
          <p className="mt-1 text-sm">
            Values marked <span className="badge-inferred">inferred</span> are guesses or defaults.
            Fix anything that is wrong below. No cost is shown until you confirm.
          </p>
          <button type="button" onClick={() => setConfirmed(true)} className="btn-primary mt-3">
            Looks right, show my savings
          </button>
        </div>
      )}

      <div className="flex flex-col gap-5">
        {lines.map((line, index) => {
          const inf = new Set(inferred[line.id] ?? []);
          return (
            <section key={line.id} className="card">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-semibold">Workload line {index + 1}</h2>
                {lines.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setLines((p) => p.filter((l) => l.id !== line.id))}
                    className="link-danger"
                  >
                    Remove
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <SelectField
                  label="Current model"
                  value={line.modelId}
                  inferred={inf.has("modelId")}
                  options={MODELS.map((m) => ({ value: m.id, label: m.name }))}
                  onChange={(v) => update(line.id, { modelId: v })}
                />
                <SelectField
                  label="Task type"
                  value={line.taskType ?? "chat"}
                  inferred={inf.has("taskType")}
                  options={TASKS}
                  onChange={(v) => update(line.id, { taskType: v as TaskType })}
                />
                <SelectField
                  label="Quality requirement"
                  value={line.quality ?? "good-enough"}
                  inferred={inf.has("quality")}
                  options={QUALITY}
                  onChange={(v) => update(line.id, { quality: v as QualityNeed })}
                />
                <NumberField
                  label="Requests per month"
                  value={line.requestsPerMonth}
                  inferred={inf.has("requestsPerMonth")}
                  onChange={(v) => update(line.id, { requestsPerMonth: v })}
                />
                <NumberField
                  label="Avg input tokens per request"
                  value={line.inputTokensPerRequest}
                  inferred={inf.has("inputTokensPerRequest")}
                  onChange={(v) => update(line.id, { inputTokensPerRequest: v })}
                />
                <NumberField
                  label="Avg output tokens per request"
                  value={line.outputTokensPerRequest}
                  inferred={inf.has("outputTokensPerRequest")}
                  onChange={(v) => update(line.id, { outputTokensPerRequest: v })}
                />
                <NumberField
                  label="% of input that is a repeated prefix"
                  value={Math.round((line.cachedPrefixShare ?? 0) * 100)}
                  inferred={inf.has("cachedPrefixShare")}
                  onChange={(v) =>
                    update(line.id, { cachedPrefixShare: Math.min(100, v) / 100 })
                  }
                />
                <NumberField
                  label="% of requests that can wait 24h"
                  value={Math.round((line.batchableShare ?? 0) * 100)}
                  inferred={inf.has("batchableShare")}
                  onChange={(v) =>
                    update(line.id, { batchableShare: Math.min(100, v) / 100 })
                  }
                />
              </div>
            </section>
          );
        })}
        <button
          type="button"
          onClick={() => setLines((p) => [...p, newLine()])}
          className="btn-secondary self-start"
        >
          + Add another line
        </button>
      </div>

      {result && confirmed && <Results result={result} lines={lines} />}

      {confirmed && (
        <section className="card mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold">Happy with these numbers?</h2>
            <p className="muted text-sm">Save the report to get a link you can share.</p>
          </div>
          <div>
            <button type="button" onClick={saveReport} disabled={saving} className="btn-primary">
              {saving ? "Saving…" : "Save report and get a shareable link"}
            </button>
            {saveError && (
              <p role="alert" className="error-text mt-2 text-sm">
                {saveError}
              </p>
            )}
          </div>
        </section>
      )}
    </main>
  );
}

export default function Home() {
  const isClient = useIsClient();
  if (!isClient) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <Hero />
        {/* <p className="muted">Loading…</p> */}
                <section className="card mb-6">
          <h2 className="text-lg font-semibold">How it works</h2>
          <ol className="muted mt-2 list-decimal space-y-1 pl-5 text-sm">
            <li>Describe your workload in the form, or in plain English.</li>
            <li>
              See your current spend, the cheaper models that meet your quality need, and savings
              from caching, batch pricing and routing.
            </li>
            <li>Save the report to get a public link you can share.</li>
          </ol>
          <p className="muted mt-3 text-sm">Loading the calculator…</p>
        </section>
      </main>
    );
  }
  return <Calculator />;
}