import { ImageResponse } from "next/og";
import { optimizeWorkload } from "../../../lib/optimize";
import { getSupabase } from "../../../lib/supabase";
import type { WorkloadLine } from "../../../lib/types";

export const alt = "LLM cost report";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export default async function Image({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let annual: number | null = null;
  let monthly = 0;
  let current = 0;
  try {
    const { data } = await getSupabase()
      .from("reports")
      .select("lines")
      .eq("id", id)
      .maybeSingle();
    if (data) {
      const r = optimizeWorkload(data.lines as WorkloadLine[]);
      annual = r.annualSavings;
      monthly = r.monthlySavings;
      current = r.currentMonthly;
    }
  } catch {
    // fall through to the generic card
  }

  const efficient = annual !== null && monthly < 50;
  const headline =
    annual === null
      ? "LLM cost report"
      : efficient
        ? "Already efficient"
        : `${money.format(annual)} / year`;
  const sub =
    annual === null
      ? "See how much you could save on your LLM API bill."
      : efficient
        ? "No big savings found, and we do not invent any."
        : `could be saved on a ${money.format(current)} / month LLM bill`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0b1220",
          color: "white",
          padding: 72,
        }}
      >
        <div style={{ display: "flex", fontSize: 34, color: "#9ca3af" }}>
          LLM Cost Optimizer
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 40, color: "#86efac" }}>
            {efficient ? "Verdict" : "Potential savings"}
          </div>
          <div style={{ display: "flex", fontSize: 128, fontWeight: 700 }}>
            {headline}
          </div>
          <div style={{ display: "flex", fontSize: 38, color: "#d1d5db" }}>
            {sub}
          </div>
        </div>
        <div style={{ display: "flex", fontSize: 28, color: "#9ca3af" }}>
          Free tool. Check your own stack in 2 minutes.
        </div>
      </div>
    ),
    { ...size }
  );
}