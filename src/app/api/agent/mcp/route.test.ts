import { describe, expect, it, vi } from "vitest";

// One token with brain:read only; everything else is unknown.
vi.mock("@/lib/apiTokens", () => ({
  verifyToken: async (raw: string, required: string) =>
    raw === "klr_good" && required === "brain:read" ? { id: "tok-1", scopes: ["brain:read"] } : null,
}));
vi.mock("@/lib/vault", () => ({ listSecrets: async () => [], getForProxy: async () => null }));

const { GET, POST } = await import("./route");

let ip = 0;
const post = (body: unknown, headers: Record<string, string> = {}) =>
  POST(
    new Request("https://getklar.org/api/agent/mcp", {
      method: "POST",
      headers: { "content-type": "application/json", "x-forwarded-for": `10.0.0.${++ip}`, ...headers },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  );
const get = (headers: Record<string, string> = {}) =>
  GET(new Request("https://getklar.org/api/agent/mcp", { headers: { "x-forwarded-for": `10.0.0.${++ip}`, ...headers } }));
const LIST = { jsonrpc: "2.0", id: 1, method: "tools/list" };
const good = { authorization: "Bearer klr_good" };

describe("/api/agent/mcp", () => {
  it("refuses a missing or unknown token with JSON and a bearer challenge", async () => {
    const tries: Record<string, string>[] = [{}, { authorization: "Bearer klr_bad" }, { authorization: "klr_good" }];
    for (const headers of tries) {
      const res = await post(LIST, headers);
      expect(res.status).toBe(401);
      expect(res.headers.get("content-type")).toContain("application/json");
      expect(res.headers.get("www-authenticate")).toContain("Bearer");
      expect(res.headers.get("cache-control")).toContain("no-store");
      const body = await res.json();
      expect(body.error).toMatch(/Bearer/);
      expect(JSON.stringify(body)).not.toContain("could not be found");
    }
  });

  it("refuses another site's page, and an authenticated GET because there is no stream", async () => {
    expect((await post(LIST, { ...good, origin: "https://evil.example" })).status).toBe(403);
    expect((await get({ origin: "https://evil.example" })).status).toBe(403);
    const anon = await get();
    expect(anon.status).toBe(401);
    expect(anon.headers.get("content-type")).toContain("application/json");
    expect((await get(good)).status).toBe(405);
  });

  it("initializes and shows a brain:read token the search and the App Store tools, not the start", async () => {
    const init = await post({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-03-26" } }, good);
    expect(init.status).toBe(200);
    const started = await init.json();
    expect(started.result.protocolVersion).toBe("2025-03-26");
    expect(started.result.instructions).toContain("asc_list_apps");
    const res = await post(LIST, good);
    expect(res.status).toBe(200);
    const names = ((await res.json()).result.tools as { name: string }[]).map((t) => t.name);
    expect(names).toEqual([
      "brain_search",
      "asc_list_apps",
      "asc_list_builds",
      "asc_testflight",
      "asc_app_versions",
      "asc_reviews",
      "asc_project_map",
    ]);
    const call = await post({ jsonrpc: "2.0", id: 2, method: "tools/call", params: { name: "start_claude", arguments: { task: "x" } } }, good);
    expect((await call.json()).result).toMatchObject({ isError: true });
  });

  it("says App Store Connect is not configured, and does not call Apple", async () => {
    vi.stubEnv("ASC_ISSUER_ID", "");
    vi.stubEnv("ASC_KEY_ID", "");
    vi.stubEnv("ASC_PRIVATE_KEY", "");
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const res = await post({ jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "asc_list_apps", arguments: {} } }, good);
    const body = await res.json();
    expect(body.result.isError).toBe(true);
    expect(body.result.content[0].text).toContain("not configured");
    expect(fetchMock).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("answers broken JSON with 400 and a notification with 202", async () => {
    expect((await post("{", good)).status).toBe(400);
    expect((await post({ jsonrpc: "2.0", method: "notifications/initialized" }, good)).status).toBe(202);
  });
});
