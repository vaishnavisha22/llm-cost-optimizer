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
    <>
      <Results result={result} lines={lines} />
      <LeadForm reportId={id} monthlySavings={result.monthlySavings} />
    </>
  );
}

export default function ReportPage({ params }: { params: Params }) {
  return (
    <main className="mx-auto max-w-4xl p-6">
      <h1 className="text-3xl font-bold">LLM cost report</h1>
      <p className="mt-1 text-gray-600">
        A shared workload report. Models, volumes and savings only.
      </p>
      <Suspense fallback={<p className="mt-8">Loading report…</p>}>
        <ReportContent params={params} />
      </Suspense>
      <p className="mt-8">
        <Link href="/" className="underline">
          Run your own report
        </Link>
      </p>
    </main>
  );
}