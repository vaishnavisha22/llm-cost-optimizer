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
const CALL_LINK =
    "mailto:hello@meterline.example?subject=Call%20about%20my%20LLM%20cost%20report";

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
            const data = (await res.json().catch(() => ({}))) as {
                emailed?: boolean;
                error?: string;
            };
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
            <section className="card" aria-live="polite">
                <h3 className="text-lg font-semibold">
                    {emailed ? "Check your inbox" : "Your details are saved"}
                </h3>
                <p className="muted mt-1 text-sm">
                    {emailed
                        ? "We sent you a link to this report. Look in spam if you do not see it."
                        : "We could not send the email right now (this demo sends mail to the account owner only). Your report is saved at this page's link, so you can bookmark it."}
                </p>
                {monthlySavings > 1000 && (
                    <a href={CALL_LINK} className="btn-primary mt-4">
                        Book a call with Meterline
                    </a>
                )}
            </section>
        );
    }

    return (
        <section className="card">
            <h3 className="text-lg font-semibold">Email me this report</h3>
            <p className="muted mt-1 text-sm">
                Your email is stored privately and never appears on the shared page.
            </p>
            <form onSubmit={onSubmit} className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1 sm:col-span-2">
                    <label htmlFor={`${uid}-email`} className="field-label">
                        Email
                    </label>
                    <input
                        id={`${uid}-email`}
                        name="email"
                        type="email"
                        required
                        autoComplete="email"
                        className="input"
                    />
                </div>
                <div className="flex flex-col gap-1">
                    <label htmlFor={`${uid}-company`} className="field-label">
                        Company (optional)
                    </label>
                    <input
                        id={`${uid}-company`}
                        name="company"
                        maxLength={100}
                        autoComplete="organization"
                        className="input"
                    />
                </div>
                <div className="flex flex-col gap-1">
                    <label htmlFor={`${uid}-role`} className="field-label">
                        Role (optional)
                    </label>
                    <input id={`${uid}-role`} name="role" maxLength={100} className="input" />
                </div>
                <div className="flex flex-col gap-1 sm:col-span-2">
                    <label htmlFor={`${uid}-band`} className="field-label">
                        Monthly LLM spend (optional)
                    </label>
                    <select id={`${uid}-band`} name="spendBand" className="input">
                        {BANDS.map((b) => (
                            <option key={b.value} value={b.value}>
                                {b.label}
                            </option>
                        ))}
                    </select>
                </div>
                <div className="hidden" aria-hidden="true">
                    <label>
                        Website <input name="website" tabIndex={-1} autoComplete="off" />
                    </label>
                </div>
                <div className="sm:col-span-2">
                    <button type="submit" disabled={status === "sending"} className="btn-primary">
                        {status === "sending" ? "Sending…" : "Email me the report"}
                    </button>
                    {error && (
                        <p role="alert" className="error-text mt-2 text-sm">
                            {error}
                        </p>
                    )}
                </div>
            </form>
        </section>
    );
}