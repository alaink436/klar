// Stores an email from getklar.org/grandmode in the Grandmode waitlist
// (migrations/0059, project ptkexxtsvdgmspuhlsls, not the Klar hub).
//
// Same shape as /api/inquiry: the publishable key with an insert-only grant, so
// this route cannot read the list back even if abused, plus the shared guards
// (body cap, origin, per-IP limit, honeypot). Sends no mail and calls no paid API.

import { clientIp, exceedsContentLength, isAllowedOrigin, rateLimit } from "@/lib/apiGuards";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SUPABASE_URL = process.env.GRANDMODE_SUPABASE_URL ?? "https://ptkexxtsvdgmspuhlsls.supabase.co";
// Publishable key, public by design. Env override for portability.
const PUBLISHABLE_KEY = process.env.GRANDMODE_PUBLISHABLE_KEY ?? "sb_publishable_feFJ62bdsJB_MIJD2YzC_g_fbaP8ruw";

const json = (body: Record<string, unknown>, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", ...headers } });

export async function POST(req: Request): Promise<Response> {
  if (exceedsContentLength(req, 4 * 1024)) return json({ success: false, error: "too_large" }, 413);
  if (!isAllowedOrigin(req)) return json({ success: false, error: "bad_origin" }, 403);
  const rl = rateLimit("grandmode-join", clientIp(req), 5, 10 * 60 * 1000);
  if (!rl.ok) return json({ success: false, error: "rate_limited" }, 429, { "Retry-After": String(rl.retryAfterSeconds) });

  let payload: Record<string, unknown>;
  try {
    payload = (await req.json()) as Record<string, unknown>;
  } catch {
    return json({ success: false, error: "bad_json" }, 400);
  }

  // Honeypot: people never see "company"; bots that fill it get a fake 200.
  if (typeof payload.company === "string" && payload.company.trim()) return json({ success: true });

  const email = typeof payload.email === "string" ? payload.email.trim() : "";
  if (email.length < 3 || email.length > 320 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return json({ success: false, error: "bad_email" }, 400);

  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/grandmode_waitlist`, {
      method: "POST",
      headers: {
        apikey: PUBLISHABLE_KEY,
        Authorization: `Bearer ${PUBLISHABLE_KEY}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal", // anon has no select; asking for the row back fails RLS
      },
      body: JSON.stringify({
        email,
        source: "getklar.org/grandmode",
        user_agent: (req.headers.get("user-agent") ?? "").slice(0, 500) || null,
      }),
      cache: "no-store",
    });
    // 409: this email is on the list already. Same answer, so the form does not tell who signed up.
    if (!res.ok && res.status !== 409) {
      console.error("grandmode_waitlist insert failed", res.status, await res.text());
      return json({ success: false, error: "store_failed" }, 502);
    }
    return json({ success: true });
  } catch (e) {
    console.error("grandmode_waitlist insert threw", e);
    return json({ success: false, error: "network" }, 502);
  }
}
