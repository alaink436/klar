import { describe, expect, it } from "vitest";
import { GET as protectedResource } from "@/app/.well-known/oauth-protected-resource/[[...path]]/route";
import { GET as authorizationServer } from "@/app/.well-known/oauth-authorization-server/[[...path]]/route";
import { GET as openid } from "@/app/.well-known/openid-configuration/[[...path]]/route";
import { POST as stray } from "@/app/api/agent/mcp/[...path]/route";

async function probe(handler: (req: Request) => Response, url: string) {
  const res = handler(new Request(url));
  const body = await res.json();
  expect(res.status).toBe(404);
  expect(res.headers.get("content-type")).toContain("application/json");
  expect(res.headers.get("www-authenticate")).toContain("Bearer");
  expect(body.error).toBe("not_found");
  expect(body.error_description).toContain("https://getklar.org/api/agent/mcp");
  expect(body.error_description).toContain("Bearer");
  expect(JSON.stringify(body)).not.toContain("could not be found");
  expect(body.authorization_endpoint).toBeUndefined();
}

describe("oauth discovery probes", () => {
  it("answers the protected-resource path, including the path-inserted form, with JSON", async () => {
    await probe(protectedResource, "https://getklar.org/.well-known/oauth-protected-resource");
    await probe(protectedResource, "https://getklar.org/.well-known/oauth-protected-resource/api/agent/mcp");
  });

  it("answers the authorization-server and openid probes the same way", async () => {
    await probe(authorizationServer, "https://getklar.org/.well-known/oauth-authorization-server");
    await probe(openid, "https://getklar.org/.well-known/openid-configuration");
  });

  it("answers an extra segment under the MCP path with JSON, not the site 404", async () => {
    await probe(stray, "https://getklar.org/api/agent/mcp/.well-known/oauth-protected-resource");
  });
});
