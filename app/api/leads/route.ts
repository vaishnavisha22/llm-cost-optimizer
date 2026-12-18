import { NextResponse } from "next/server";
import { Resend } from "resend";
import { z } from "zod";
import { LIMITS } from "../../../lib/limits";
import { optimizeWorkload } from "../../../lib/optimize";
import { allow, clientKey } from "../../../lib/ratelimit";
import { getSupabase } from "../../../lib/supabase";
import type { WorkloadLine } from "../../../lib/types";

const bodySchema = z.object({
  reportId: z.string().min(1).max(32),
  email: z.string().trim().email().max(254),
  company: z.string().trim().max(100).optional(),
  role: z.string().trim().max(100).optional(),
  spendBand: z.enum(["lt-100", "100-1k", "1k-10k", "10k-50k", "50k-plus"]).optional(),
  website: z.string().optional(), // honeypot: real users leave it empty
    kind: z.enum(["report", "price-alert"]).default("report"),
});

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

async function sendReportEmail(
  to: string,
  link: string,
  annual: number,
  monthly: number
): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return false;
  const efficient = monthly < 50;
  const subject = efficient
    ? "Your LLM cost report"
    : `Your LLM cost report: about ${money.format(annual)} a year in savings`;
  const intro = efficient
    ? "Your setup already looks efficient, so we did not find big savings."
    : `We found about ${money.format(annual)} a year in potential savings.`;
  try {
    const { error } = await new Resend(key).emails.send({
      from: process.env.EMAIL_FROM ?? "LLM Cost Optimizer <onboarding@resend.dev>",
      to,
      subject,
      html: `<p>${intro}</p><p><a href="${link}">Open your report</a></p><p>Savings are list-price estimates. Test a cheaper model on your own prompts before switching.</p>`,
    });
    if (error) console.error("Resend failed:", error);
    return !error;
  } catch (e) {
    console.error("Resend crashed:", e);
    return false;
  }
}

export async function POST(request: Request) {
  if (!(await allow("leads-ip", clientKey(request), LIMITS.leadsPerIpPerHour, 3600))) {
    return NextResponse.json(
      { error: "Too many requests. Please try again later." },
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
    return NextResponse.json({ error: "Please check your email address." }, { status: 400 });
  }
  const { reportId, email, company, role, spendBand, website , kind } = parsed.data;

  if (website) return NextResponse.json({ ok: true, emailed: false });

  try {
    const db = getSupabase();
    const { data: report } = await db
      .from("reports")
      .select("lines")
      .eq("id", reportId)
      .maybeSingle();
    if (!report) return NextResponse.json({ error: "Report not found" }, { status: 404 });

    const { error } = await db.from("leads").insert({
      report_id: reportId,
      email,
      company: company || null,
      role: role || null,
      spend_band: spendBand ?? null,
            kind,
    });
    if (error) {
      console.error("Lead insert failed:", error);
      return NextResponse.json({ error: "Could not save your details" }, { status: 500 });
    }

    const result = optimizeWorkload(report.lines as WorkloadLine[]);
    const origin = process.env.SITE_URL ?? new URL(request.url).origin;
    const emailed = await sendReportEmail(
      email,
      `${origin}/r/${reportId}`,
      result.annualSavings,
      result.monthlySavings
    );
    return NextResponse.json({ ok: true, emailed });
  } catch (e) {
    console.error("Lead route crashed:", e);
    return NextResponse.json({ error: "Could not save your details" }, { status: 500 });
  }
}