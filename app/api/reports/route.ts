import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { LIMITS } from "../../../lib/limits";
import { MODELS } from "../../../lib/models";
import { optimizeWorkload } from "../../../lib/optimize";
import { allow, clientKey } from "../../../lib/ratelimit";
import { getSupabase } from "../../../lib/supabase";

const share = z.number().min(0).max(1);

const lineSchema = z.object({
  id: z.string().max(64),
  modelId: z.string().refine((id) => MODELS.some((m) => m.id === id), "Unknown model"),
  requestsPerMonth: z.number().min(0).max(10_000_000_000),
  inputTokensPerRequest: z.number().min(0).max(10_000_000),
  outputTokensPerRequest: z.number().min(0).max(10_000_000),
  taskType: z
    .enum(["chat", "classification", "summarisation", "code", "rag", "agentic"])
    .optional(),
  quality: z.enum(["frontier", "good-enough", "cheapest"]).optional(),
  cachedPrefixShare: share.optional(),
  batchableShare: share.optional(),
});

const bodySchema = z.object({ lines: z.array(lineSchema).min(1).max(10) });

export async function POST(request: Request) {
  if (!(await allow("reports-ip", clientKey(request), LIMITS.reportsPerIpPerHour, 3600))) {
    return NextResponse.json(
      { error: "Too many reports from your network. Please try again later." },
      { status: 429 }
    );
  }

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid workload" }, { status: 400 });
  }

  const lines = parsed.data.lines;
  const result = optimizeWorkload(lines);
  const id = randomBytes(6).toString("base64url");

  try {
    const { error } = await getSupabase().from("reports").insert({
      id,
      lines,
      current_monthly: result.currentMonthly,
      optimized_monthly: result.optimizedMonthly,
      annual_savings: result.annualSavings,
    });
    if (error) {
      console.error("Supabase insert failed:", error);
      return NextResponse.json({ error: "Could not save the report" }, { status: 500 });
    }
  } catch (e) {
    console.error("Report save crashed:", e);
    return NextResponse.json({ error: "Could not save the report" }, { status: 500 });
  }
  return NextResponse.json({ id });
}