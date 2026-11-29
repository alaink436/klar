// The agent gateway: an MCP server for outside agents (a Grok bot).
// Tools: brain_search (brain:read), brain_propose_learning (learnings:write),
// start_claude (claude:start), and the read-only App Store Connect tools (brain:read).
// A token still needs brain:read or claude:start to connect, so brain_search keeps
// listing for a brain reader; learnings:write only adds the propose tool.
// It does not proxy Vercel,
// Supabase, GitHub, Sentry, PostHog or Drive; those stay on their own connectors.
//
// Auth: Authorization: Bearer <klr_ token>, made in Klar Control under AI-Brain, Zugang.
// There is no OAuth server. A client that probes /.well-known/oauth-* gets JSON,
// not the site's HTML 404.
// Stateless Streamable HTTP: one JSON-RPC message per POST, answered as JSON.
// There is no server stream, so an authenticated GET is refused.

import { AGENT_INSTRUCTIONS, AGENT_TOOLS } from "@/lib/agentTools";
import { answer } from "@/lib/agentMcp";
import { clientIp, exceedsContentLength, rateLimitBurst } from "@/lib/apiGuards";
import { verifyToken } from "@/lib/apiTokens";
import { unauthorized } from "@/lib/mcpAuth";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 60;

const NO_STORE = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "private, no-store" };
const json = (obj: unknown, status = 200, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify(obj), { status, headers: { ...NO_STORE, ...extra } });

const UNAUTHORIZED =
  "Missing or unknown token. Make one in Klar Control under AI-Brain, Zugang, and send it as Authorization: Bearer <token>. This gateway does not use OAuth.";

function crossSite(req: Request): Response | null {
  const origin = req.headers.get("origin");
  if (origin && origin !== new URL(req.url).origin) return json({ error: "Requests from other sites are refused." }, 403);
  return null;
}

async function tokenFor(req: Request) {
  const raw = /^Bearer\s+(\S+)$/i.exec(req.headers.get("authorization") ?? "")?.[1] ?? "";
  if (!raw) return null;
  return (await verifyToken(raw, "brain:read")) ?? (await verifyToken(raw, "claude:start"));
}

function limited(req: Request): Response | null {
  const rl = rateLimitBurst("agent_mcp", clientIp(req), 60, 1);
  if (!rl.ok) return json({ error: "rate limited", retryAfterSeconds: rl.retryAfterSeconds }, 429);
  return null;
}

export async function POST(req: Request): Promise<Response> {
  const blocked = crossSite(req);
  if (blocked) return blocked;
  const rl = limited(req);
  if (rl) return rl;
  if (exceedsContentLength(req, 64 * 1024)) return json({ error: "The message is too large." }, 413);

  const token = await tokenFor(req);
  if (!token) return unauthorized(UNAUTHORIZED);

  let message: unknown;
  try {
    message = await req.json();
  } catch {
    return json({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "The body is not JSON." } }, 400);
  }
  const reply = await answer(message, {
    scopes: token.scopes,
    tools: AGENT_TOOLS,
    ctx: { tokenId: token.id, ascVaultSecretId: token.ascVaultSecretId },
    instructions: AGENT_INSTRUCTIONS,
  });
  return reply ? json(reply) : new Response(null, { status: 202, headers: NO_STORE });
}

export async function GET(req: Request): Promise<Response> {
  const blocked = crossSite(req);
  if (blocked) return blocked;
  const rl = limited(req);
  if (rl) return rl;
  const token = await tokenFor(req);
  if (!token) return unauthorized(UNAUTHORIZED);
  return new Response(null, { status: 405, headers: { Allow: "POST", "Cache-Control": "private, no-store" } });
}

export const DELETE = GET;
