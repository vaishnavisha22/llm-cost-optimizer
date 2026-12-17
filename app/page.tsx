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

function NumberField(props: {
  label: string;
  value: number;
  onChange: (v: number) => void;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="field-label">
        {props.label}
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
  options: { value: string; label: string }[];
  onChange: (v: string) => void;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="field-label">
        {props.label}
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

      <div className="flex flex-col gap-5">
        {lines.map((line, index) => (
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
          className="btn-secondary self-start"
        >
          + Add another line
        </button>
      </div>

      {result && <Results result={result} lines={lines} />}

      <section className="card mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-semibold">Happy with these numbers?</h2>
          <p className="muted text-sm">Save the report to get a link you can share.</p>
        </div>
        <div>
          <button
            type="button"
            onClick={saveReport}
            disabled={saving}
            className="btn-primary"
          >
            {saving ? "Saving…" : "Save report and get a shareable link"}
          </button>
          {saveError && (
            <p role="alert" className="error-text mt-2 text-sm">
              {saveError}
            </p>
          )}
        </div>
      </section>
    </main>
  );
}

export default function Home() {
  const isClient = useIsClient();
  if (!isClient) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <Hero />
        <p className="muted">Loading…</p>
      </main>
    );
  }
  return <Calculator />;
}