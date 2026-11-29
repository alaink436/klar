import { oauthProbeResponse } from "@/lib/mcpAuth";

export const dynamic = "force-dynamic";

export function GET(req: Request): Response {
  return oauthProbeResponse(req);
}

export const POST = GET;
export const HEAD = GET;
