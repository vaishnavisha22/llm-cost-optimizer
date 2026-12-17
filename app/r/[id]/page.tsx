import Link from "next/link";
import { notFound } from "next/navigation";
import { optimizeWorkload } from "../../../lib/optimize";
import { getSupabase } from "../../../lib/supabase";
import type { WorkloadLine } from "../../../lib/types";
import Results from "../../Results";

export default async function ReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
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
    <main className="mx-auto max-w-4xl p-6">
      <h1 className="text-3xl font-bold">LLM cost report</h1>
      <p className="mt-1 text-gray-600">
        A shared workload report. Models, volumes and savings only.
      </p>
      <Results result={result} lines={lines} />
            <p className="mt-8">
        <Link href="/" className="underline">
          Run your own report
        </Link>
      </p>
    </main>
  );
}