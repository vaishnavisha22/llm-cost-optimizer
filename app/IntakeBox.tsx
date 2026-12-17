"use client";

import { useId, useState } from "react";
import type { IntakeLine } from "../lib/intake";

const MAX = 1500;

export default function IntakeBox({ onApply }: { onApply: (lines: IntakeLine[]) => void }) {
  const id = useId();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function run() {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        lines?: IntakeLine[];
        error?: string;
      };
      if (!res.ok || !data.lines || data.lines.length === 0) {
        throw new Error(data.error ?? "AI intake is unavailable right now. Please use the form below.");
      }
      onApply(data.lines);
    } catch (e) {
      setError(e instanceof Error ? e.message : "AI intake is unavailable right now. Please use the form below.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card mb-6">
      <label htmlFor={id} className="field-label">
        Describe your workload in plain English (optional)
      </label>
      <textarea
        id={id}
        value={text}
        maxLength={MAX}
        rows={4}
        onChange={(e) => setText(e.target.value)}
        placeholder="We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets."
        className="input mt-2"
      />
      <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
        <p className="muted text-xs">
          {text.length}/{MAX}. An AI fills in the form below. You review and edit every value before
          any cost is shown. The form works without AI too.
        </p>
        <button
          type="button"
          onClick={run}
          disabled={busy || text.trim().length < 10}
          className="btn-primary"
        >
          {busy ? "Reading…" : "Fill the form from my description"}
        </button>
      </div>
      {error && (
        <p role="alert" className="error-text mt-2 text-sm">
          {error}
        </p>
      )}
    </section>
  );
}