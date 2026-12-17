import { NextResponse } from "next/server";
import { z } from "zod";
import { MAX_INTAKE_CHARS, buildSystemPrompt, parseIntake } from "../../../lib/intake";
import { LIMITS } from "../../../lib/limits";
import { allow, clientKey } from "../../../lib/ratelimit";

const bodySchema = z.object({ text: z.string().trim().min(10).max(MAX_INTAKE_CHARS) });

const MODEL = process.env.GEMINI_MODEL ?? "gemini-3.5-flash-lite";
const TIMEOUT_MS = 15_000;

function unavailable(status: number, error?: string) {
  return NextResponse.json(
    {
      error: error ?? "AI intake is unavailable right now. Please use the form below.",
      fallback: true,
    },
    { status }
  );
}

export async function POST(request: Request) {
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const body = bodySchema.safeParse(json);
  if (!body.success) {
    return NextResponse.json(
      { error: `Please write between 10 and ${MAX_INTAKE_CHARS} characters.` },
      { status: 400 }
    );
  }

  const key = process.env.GEMINI_API_KEY;
  if (!key) return unavailable(503);

  // Per-IP limit first, so a blocked caller never uses up the shared daily cap.
  if (!(await allow("intake-ip", clientKey(request), LIMITS.intakePerIpPerHour, 3600))) {
    return unavailable(
      429,
      "You have used AI intake several times this hour. Please use the form below or try again later."
    );
  }
  if (!(await allow("intake-day", "all", LIMITS.intakeDaily, 86400))) {
    return unavailable(
      429,
      "AI intake has reached today's limit. The form below works as usual."
    );
  }

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: buildSystemPrompt() }] },
          contents: [{ role: "user", parts: [{ text: body.data.text }] }],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.1,
            maxOutputTokens: 2000,
          },
        }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      }
    );
    if (!res.ok) {
      console.error("Gemini HTTP error:", res.status, (await res.text()).slice(0, 500));
      return unavailable(502);
    }
    const data = (await res.json()) as {
      candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] } }[];
    };
    const parts = data.candidates?.[0]?.content?.parts ?? [];
    const reply = parts
      .filter((p) => !p.thought)
      .map((p) => p.text ?? "")
      .join("");

    const result = parseIntake(reply);
    if (!result.ok) {
      console.error("Intake validation failed:", result.error);
      return unavailable(502);
    }
    return NextResponse.json({ lines: result.lines });
  } catch (e) {
    console.error("Intake call failed:", e);
    return unavailable(504);
  }
}