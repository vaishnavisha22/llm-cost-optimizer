"use client";

import { useId, useState } from "react";

const BANDS = [
  { value: "", label: "Prefer not to say" },
  { value: "lt-100", label: "Under $100" },
  { value: "100-1k", label: "$100 to $1,000" },
  { value: "1k-10k", label: "$1,000 to $10,000" },
  { value: "10k-50k", label: "$10,000 to $50,000" },
  { value: "50k-plus", label: "Over $50,000" },
];

// Placeholder: Meterline is a fictional company, so this address is not real.
const CALL_LINK = "mailto:hello@meterline.example?subject=Call%20about%20my%20LLM%20cost%20report";

export default function LeadForm({
  reportId,
  monthlySavings,
}: {
  reportId: string;
  monthlySavings: number;
}) {
  const uid = useId();
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [emailed, setEmailed] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reportId,
          email: String(f.get("email") ?? ""),
          company: String(f.get("company") ?? "") || undefined,
          role: String(f.get("role") ?? "") || undefined,
          spendBand: String(f.get("spendBand") ?? "") || undefined,
          website: String(f.get("website") ?? ""),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { emailed?: boolean; error?: string };
      if (!res.ok) throw new Error(data.error ?? "Something went wrong");
      setEmailed(Boolean(data.emailed));
      setStatus("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setStatus("idle");
    }
  }

  if (status === "done") {
    return (
      <section className="mt-8 rounded border border-gray-300 p-4" aria-live="polite">
        <h3 className="font-semibold">
          {emailed ? "Check your inbox" : "Saved. The email could not be sent right now"}
        </h3>
        <p className="mt-1 text-sm">
          {emailed
            ? "We sent you a link to this report. Look in spam if you do not see it."
            : "Your report is saved at this page's link, so you can bookmark it."}
        </p>
        {monthlySavings > 1000 && (
          <a href={CALL_LINK} className="mt-3 inline-block rounded bg-black px-4 py-2 text-white">
            Book a call with Meterline
          </a>
        )}
      </section>
    );
  }

  return (
    <section className="mt-8 rounded border border-gray-300 p-4">
      <h3 className="font-semibold">Email me this report</h3>
      <p className="mt-1 text-sm text-gray-700">
        Your email is stored privately and never appears on the shared page.
      </p>
      <form onSubmit={onSubmit} className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-1 sm:col-span-2">
          <label htmlFor={`${uid}-email`} className="text-sm font-medium">Email</label>
          <input id={`${uid}-email`} name="email" type="email" required autoComplete="email"
            className="rounded border border-gray-300 px-2 py-1" />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor={`${uid}-company`} className="text-sm font-medium">Company (optional)</label>
          <input id={`${uid}-company`} name="company" maxLength={100} autoComplete="organization"
            className="rounded border border-gray-300 px-2 py-1" />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor={`${uid}-role`} className="text-sm font-medium">Role (optional)</label>
          <input id={`${uid}-role`} name="role" maxLength={100}
            className="rounded border border-gray-300 px-2 py-1" />
        </div>
        <div className="flex flex-col gap-1 sm:col-span-2">
          <label htmlFor={`${uid}-band`} className="text-sm font-medium">Monthly LLM spend (optional)</label>
          <select id={`${uid}-band`} name="spendBand" className="rounded border border-gray-300 px-2 py-1">
            {BANDS.map((b) => (
              <option key={b.value} value={b.value}>{b.label}</option>
            ))}
          </select>
        </div>
        <div className="hidden" aria-hidden="true">
          <label>Website <input name="website" tabIndex={-1} autoComplete="off" /></label>
        </div>
        <div className="sm:col-span-2">
          <button type="submit" disabled={status === "sending"}
            className="rounded bg-black px-4 py-2 text-white disabled:opacity-50">
            {status === "sending" ? "Sending…" : "Email me the report"}
          </button>
          {error && <p role="alert" className="mt-2 text-red-700">{error}</p>}
        </div>
      </form>
    </section>
  );
}