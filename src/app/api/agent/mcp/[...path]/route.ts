// A client that appends /.well-known/... to the MCP URL, or any other extra
// segment, used to fall through to the site's HTML 404. The exact path
// /api/agent/mcp is the route beside this one.

import { oauthProbeResponse } from "@/lib/mcpAuth";

export const dynamic = "force-dynamic";

export function GET(req: Request): Response {
  return oauthProbeResponse(req);
}

export const POST = GET;
export const PUT = GET;
export const DELETE = GET;
export const HEAD = GET;
