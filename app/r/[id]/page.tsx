import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { optimizeWorkload } from "../../../lib/optimize";
import { getSupabase } from "../../../lib/supabase";
import type { WorkloadLine } from "../../../lib/types";
import Results from "../../Results";
import LeadForm from "./LeadForm";

export const metadata = {
  title: "LLM cost report",
  description: "A shared LLM cost report: models, volumes and potential savings.",
  twitter: { card: "summary_large_image" },
};

type Params = Promise<{ id: string }>;

async function ReportContent({ params }: { params: Params }) {
  const { id } = await params;

  const { data } = await getSupabase()
    .from("reports")
    .select("lines")
    .eq("id", id)
    .maybeSingle();
  if (!data) notFound();

  const lines = data.lines as WorkloadLine[];
  let result;
  try {
    result = optimizeWorkload(lines);
  } catch {
    notFound();
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="min-w-0">
        <Results result={result} lines={lines} />
      </div>
      <aside className="lg:sticky lg:top-6 lg:mt-10 lg:self-start">
        <LeadForm reportId={id} monthlySavings={result.monthlySavings} />
      </aside>
    </div>
  );
}

export default function ReportPage({ params }: { params: Params }) {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <p className="eyebrow">LLM Cost Optimizer</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">LLM cost report</h1>
      <p className="muted mt-1">A shared workload report. Models, volumes and savings only.</p>
      <Suspense fallback={<p className="muted mt-8">Loading report…</p>}>
        <ReportContent params={params} />
      </Suspense>
      <p className="mt-10">
        <Link href="/" className="link">
          Run your own report
        </Link>
      </p>
    </main>
  );
}