// HTTP answers shared by the agent gateway and the paths MCP clients probe
// when a connector was set up as OAuth. Those probes are not pages. Next's
// HTML 404 ("This page could not be found") is what the connector then shows.
// There is no OAuth server here: a metadata document would start a flow the
// gateway cannot finish. JSON 404, with the bearer challenge, is the whole fix.

export const MCP_PATH = "/api/agent/mcp";

export const BEARER_CHALLENGE = 'Bearer realm="Klar"';

const HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "private, no-store",
  "WWW-Authenticate": BEARER_CHALLENGE,
};

export function unauthorized(message: string): Response {
  return new Response(JSON.stringify({ error: message }), { status: 401, headers: HEADERS });
}

export function oauthProbeResponse(req: Request): Response {
  let origin = "https://getklar.org";
  try {
    origin = new URL(req.url).origin;
  } catch {
    // keep the public origin
  }
  return new Response(
    JSON.stringify({
      error: "not_found",
      error_description: `This server does not use OAuth. POST JSON-RPC to ${origin}${MCP_PATH} with Authorization: Bearer <token>.`,
    }),
    { status: 404, headers: HEADERS },
  );
}
