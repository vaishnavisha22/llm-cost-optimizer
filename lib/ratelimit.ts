import { createHash } from "node:crypto";
import { getSupabase } from "./supabase";

/** A short hash of the caller's IP, so raw IP addresses are never stored. */
export function clientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = forwarded || request.headers.get("x-real-ip") || "unknown";
  return createHash("sha256").update(ip).digest("hex").slice(0, 16);
}

/**
 * Counts one hit in a fixed time window and says whether it is still within the limit.
 * Fails closed: if the counter cannot be reached, the request is not allowed.
 */
export async function allow(
  name: string,
  id: string,
  limit: number,
  windowSeconds: number
): Promise<boolean> {
  const window = Math.floor(Date.now() / 1000 / windowSeconds);
  const bucket = `${name}:${id}:${window}`;
  try {
    const { data, error } = await getSupabase().rpc("bump_usage", {
      p_bucket: bucket,
      p_limit: limit,
    });
    if (error) {
      console.error("Rate limit check failed:", error);
      return false;
    }
    return data === true;
  } catch (e) {
    console.error("Rate limit check crashed:", e);
    return false;
  }
}