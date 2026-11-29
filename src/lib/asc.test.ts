import { generateKeyPairSync } from "crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readAscEnv } from "./ascJwt";

type Row = { id: string; label: string; provider: string; base_url: string | null; revoked_at: string | null };
let vaultRows: Row[] = [];
const proxyIds: string[] = [];
vi.mock("./vault", () => ({
  listSecrets: async () => vaultRows,
  getForProxy: async (id: string) => {
    proxyIds.push(id);
    const row = vaultRows.find((r) => r.id === id && !r.revoked_at);
    if (!row?.base_url) return null;
    return { key: "vault-jwt", baseUrl: row.base_url, authHeader: "authorization", authScheme: "Bearer ", authIn: "header" as const };
  },
}));

import { ASC_TOOLS, ascPath, customerReviews, listApps, listBuilds, pickAscVaultEntry, projectMap, testFlight, appVersions } from "./asc";

const { privateKey } = generateKeyPairSync("ec", { namedCurve: "prime256v1" });
const PEM = privateKey.export({ type: "pkcs8", format: "pem" }).toString();
const APPLE: Row = {
  id: "asc-1",
  label: "App Store Connect API",
  provider: "apple",
  base_url: "https://api.appstoreconnect.apple.com",
  revoked_at: null,
};

const fetchMock = vi.fn();
const savedSecretId = process.env.ASC_VAULT_SECRET_ID;

function page(data: unknown[], included?: unknown[], next?: string) {
  return { data, included, links: next ? { next } : {} };
}
function app(id: string, name: string, bundleId: string) {
  return { type: "apps", id, attributes: { name, bundleId, sku: `${id}-sku`, primaryLocale: "en-US", extra: "drop me" } };
}

beforeEach(() => {
  vaultRows = [APPLE];
  proxyIds.length = 0;
  delete process.env.ASC_VAULT_SECRET_ID;
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => {
  process.env.ASC_VAULT_SECRET_ID = savedSecretId;
  vi.unstubAllGlobals();
});

describe("pickAscVaultEntry", () => {
  const row = (over: Partial<Row>): Row => ({ ...APPLE, ...over });

  it("selects the single live apple entry and ignores other providers", () => {
    const chosen = pickAscVaultEntry([
      row({ id: "gone", revoked_at: "2026-01-01" }),
      row({ id: "other", provider: "openai", label: "OpenAI" }),
      APPLE,
    ]);
    expect(chosen.id).toBe("asc-1");
  });

  it("uses ASC_VAULT_SECRET_ID when several entries match", () => {
    const second = row({ id: "asc-2", label: "App Store Connect old" });
    expect(() => pickAscVaultEntry([APPLE, second])).toThrow(/ASC_VAULT_SECRET_ID/);
    expect(() => pickAscVaultEntry([APPLE, second])).toThrow(/App Store Connect API/);
    expect(() => pickAscVaultEntry([APPLE, second])).toThrow(/App Store Connect old/);
    expect(pickAscVaultEntry([APPLE, second], { envId: "asc-2" }).id).toBe("asc-2");
  });

  it("uses the token binding before the env id, and does not fall through when that entry is gone", () => {
    const second = row({ id: "asc-2", label: "App Store Connect OurApps LLC" });
    expect(pickAscVaultEntry([APPLE, second], { tokenId: "asc-1", envId: "asc-2" }).label).toBe("App Store Connect API");
    expect(() => pickAscVaultEntry([second], { tokenId: "asc-1", envId: "asc-2" })).toThrow(/not configured/);
    expect(() => pickAscVaultEntry([second], { tokenId: "asc-1", envId: "asc-2" })).toThrow(/token's App Store Connect entry/);
  });

  it("says not configured when the apple entry has no App Store base URL", () => {
    expect(() => pickAscVaultEntry([row({ base_url: null })])).toThrow(/not configured/);
    expect(() => pickAscVaultEntry([row({ base_url: null })])).toThrow(/api.appstoreconnect.apple.com/);
  });
});

describe("readAscEnv", () => {
  it("names the missing variables and rejects a value that is not a PEM", () => {
    const none = readAscEnv({});
    const keyOnly = readAscEnv({ ASC_ISSUER_ID: "i", ASC_KEY_ID: "", ASC_PRIVATE_KEY: PEM });
    const bad = readAscEnv({ ASC_ISSUER_ID: "i", ASC_KEY_ID: "k", ASC_PRIVATE_KEY: "not a key" });
    if (none.ok || none.reason !== "missing") throw new Error("expected the three variables to be missing");
    if (keyOnly.ok || keyOnly.reason !== "missing") throw new Error("expected the key id to be missing");
    expect(none.missing).toEqual(["ASC_ISSUER_ID", "ASC_KEY_ID", "ASC_PRIVATE_KEY"]);
    expect(keyOnly.missing).toEqual(["ASC_KEY_ID"]);
    expect(bad.ok).toBe(false);
    if (!bad.ok) expect(bad.reason).toBe("invalid");
  });
});

describe("asc tools against a mocked App Store Connect", () => {
  it("lists apps as summaries and signs a bearer JWT, without using a local name as identity", async () => {
    fetchMock.mockImplementation(
      () => new Response(JSON.stringify(page([app("6767200261", "Pocketmate", "com.myloo.app")]))),
    );
    const out = await listApps({ query: "MyLoo" });
    expect(out.apps).toEqual([]);
    const again = await listApps({ query: "pocketmate" });
    expect(again.apps).toEqual([
      { id: "6767200261", name: "Pocketmate", bundleId: "com.myloo.app", sku: "6767200261-sku", primaryLocale: "en-US" },
    ]);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://api.appstoreconnect.apple.com/v1/apps?limit=200");
    expect(init.method).toBe("GET");
    expect(init.redirect).toBe("manual");
    expect(init.headers.Authorization).toBe("Bearer vault-jwt");
    expect(proxyIds).toEqual(["asc-1", "asc-1"]);
    expect(JSON.stringify(init)).not.toContain("BEGIN PRIVATE KEY");
    expect(JSON.stringify(init)).not.toContain(PEM.slice(0, 30));
  });

  it("calls the vault entry bound to the token when two App Store entries exist", async () => {
    vaultRows = [APPLE, { ...APPLE, id: "asc-2", label: "App Store Connect OurApps LLC" }];
    fetchMock.mockImplementation(() => new Response(JSON.stringify(page([]))));
    await expect(ASC_TOOLS.find((t) => t.name === "asc_list_apps")!.run({ tokenId: "t" }, {})).rejects.toThrow(/Several App Store Connect/);
    expect(fetchMock).not.toHaveBeenCalled();
    process.env.ASC_VAULT_SECRET_ID = "asc-1";
    await ASC_TOOLS.find((t) => t.name === "asc_list_apps")!.run({ tokenId: "t", ascVaultSecretId: "asc-2" }, {});
    expect(proxyIds.at(-1)).toBe("asc-2");
    expect(fetchMock).toHaveBeenCalled();
  });

  it("returns a not-configured error and does not call Apple when the vault has no App Store entry", async () => {
    vaultRows = [];
    await expect(listApps()).rejects.toThrow(/not configured/);
    await expect(listApps()).rejects.toThrow(/App Store Connect \(\.p8\)/);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("refuses a cursor that is not an App Store Connect read", async () => {
    await expect(listBuilds("1", 8, "https://evil.example/v1/builds")).rejects.toThrow(/cursor/);
    expect(() => ascPath("/v1/salesReports")).toThrow(/cursor/);
    expect(() => ascPath("/v1/apps/123/betaTesters")).toThrow(/cursor/);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("maps build processing state and keeps Apple's next page as a path", async () => {
    fetchMock
      .mockResolvedValueOnce(new Response(JSON.stringify(page([app("6761271923", "Kelva", "com.kelva.app")]))))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify(
            page(
              [
                {
                  type: "builds",
                  id: "b1",
                  attributes: { version: "42", uploadedDate: "2026-11-01T00:00:00Z", processingState: "VALID", expired: false, minOsVersion: "17.0" },
                  relationships: { preReleaseVersion: { data: { type: "preReleaseVersions", id: "pv1" } } },
                },
              ],
              [{ type: "preReleaseVersions", id: "pv1", attributes: { version: "1.4.2", platform: "IOS" } }],
              "https://api.appstoreconnect.apple.com/v1/builds?cursor=NEXT",
            ),
          ),
        ),
      );
    const out = await listBuilds("Kelva", 8, null);
    expect(out.app).toMatchObject({ id: "6761271923", bundleId: "com.kelva.app" });
    expect(out.builds).toEqual([
      {
        id: "b1",
        version: "42",
        train: "1.4.2",
        platform: "IOS",
        uploadedAt: "2026-11-01T00:00:00Z",
        processingState: "VALID",
        expired: false,
        minOsVersion: "17.0",
      },
    ]);
    expect(out.nextCursor).toBe("/v1/builds?cursor=NEXT");
    fetchMock.mockResolvedValueOnce(new Response(JSON.stringify(page([]))));
    const next = await listBuilds("Kelva", 8, out.nextCursor);
    expect(next.builds).toEqual([]);
    expect(String(fetchMock.mock.calls[2][0])).toBe("https://api.appstoreconnect.apple.com/v1/builds?cursor=NEXT");
  });

  it("maps TestFlight groups and review state, and does not return a public link", async () => {
    fetchMock
      .mockResolvedValueOnce(new Response(JSON.stringify(page([app("1", "Kelva", "com.kelva.app")]))))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify(
            page([
              {
                type: "betaGroups",
                id: "g1",
                attributes: { name: "Friends", isInternalGroup: false, publicLinkEnabled: true, publicLink: "https://testflight.apple.com/join/SECRET" },
              },
            ]),
          ),
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify(
            page(
              [
                {
                  type: "builds",
                  id: "b1",
                  attributes: { version: "9", uploadedDate: "2026-11-02T00:00:00Z", processingState: "VALID", expired: false },
                  relationships: {
                    buildBetaDetail: { data: { type: "buildBetaDetails", id: "d1" } },
                    betaAppReviewSubmission: { data: { type: "betaAppReviewSubmissions", id: "r1" } },
                    betaGroups: { data: [{ type: "betaGroups", id: "g1" }] },
                  },
                },
              ],
              [
                { type: "buildBetaDetails", id: "d1", attributes: { internalBuildState: "IN_BETA_TESTING", externalBuildState: "WAITING_FOR_BETA_REVIEW" } },
                { type: "betaAppReviewSubmissions", id: "r1", attributes: { betaReviewState: "IN_REVIEW" } },
                { type: "betaGroups", id: "g1", attributes: { name: "Friends" } },
              ],
            ),
          ),
        ),
      );
    const out = await testFlight("com.kelva.app", 8, null);
    expect(out.groups).toEqual([{ id: "g1", name: "Friends", internal: false, publicLink: true }]);
    expect(out.builds[0]).toMatchObject({
      internalTesting: "IN_BETA_TESTING",
      externalTesting: "WAITING_FOR_BETA_REVIEW",
      betaReview: "IN_REVIEW",
      groups: ["Friends"],
    });
    expect(JSON.stringify(out)).not.toContain("SECRET");
    expect(JSON.stringify(out)).not.toContain("testflight.apple.com");
  });

  it("prefers appVersionState and falls back to appStoreState", async () => {
    fetchMock
      .mockResolvedValueOnce(new Response(JSON.stringify(page([app("1", "Kelva", "com.kelva.app")]))))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify(
            page([
              {
                type: "appStoreVersions",
                id: "v1",
                attributes: { versionString: "1.4.2", platform: "IOS", appVersionState: "WAITING_FOR_REVIEW", appStoreState: "READY_FOR_SALE", createdDate: "2026-11-20T00:00:00Z" },
              },
            ]),
          ),
        ),
      );
    const out = await appVersions("1", 10, "ios", null);
    expect(out.versions).toEqual([
      { id: "v1", version: "1.4.2", platform: "IOS", reviewState: "WAITING_FOR_REVIEW", createdAt: "2026-11-20T00:00:00Z" },
    ]);
    expect(String(fetchMock.mock.calls[1][0])).toContain("filter%5Bplatform%5D=IOS");
  });

  it("summarises the reviews in the page and shortens the text", async () => {
    const long = "word ".repeat(200);
    fetchMock
      .mockResolvedValueOnce(new Response(JSON.stringify(page([app("1", "Kelva", "com.kelva.app")]))))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify(
            page([
              { type: "customerReviews", id: "r1", attributes: { rating: 5, title: "Yes", body: long, reviewerNickname: "A", territory: "USA", createdDate: "2026-11-28T00:00:00Z" } },
              { type: "customerReviews", id: "r2", attributes: { rating: 1, title: "No", body: "nope", reviewerNickname: "B", territory: "DEU", createdDate: "2026-11-27T00:00:00Z" } },
            ]),
          ),
        ),
      );
    const out = await customerReviews("Kelva", 8, undefined, undefined, null);
    expect(out.pageAverageRating).toBe(3);
    expect(out.ratings).toEqual({ "1": 1, "2": 0, "3": 0, "4": 0, "5": 1 });
    expect(out.reviews[0].body.endsWith("…")).toBe(true);
    expect(out.reviews[0].body.length).toBeLessThan(long.length);
    expect(out.reviews[1]).toMatchObject({ rating: 1, body: "nope", territory: "DEU" });
  });

  it("reports Apple's refusal without the response body", async () => {
    fetchMock.mockImplementation(
      () => new Response(JSON.stringify({ errors: [{ title: "NOT_AUTHORIZED", detail: PEM }] }), { status: 401 }),
    );
    await expect(listApps()).rejects.toThrow(/refused the key \(401\)/);
    await expect(listApps()).rejects.toThrow(/not configured|refused the key/);
    const message = await listApps().then(() => "", (e) => (e as Error).message);
    expect(message).not.toContain("BEGIN PRIVATE KEY");
  });

  it("joins the mocked account by bundle id", async () => {
    fetchMock.mockImplementation(
      () =>
        new Response(
          JSON.stringify(
            page([
              app("6767200261", "Pocketmate", "com.myloo.app"),
              app("42", "OurWipe", "com.ourwipe.app"),
            ]),
          ),
        ),
    );
    const out = await projectMap();
    const pocket = out.apps.find((a) => a.asc?.bundleId === "com.myloo.app");
    const wipe = out.apps.find((a) => a.asc?.bundleId === "com.ourwipe.app");
    expect(pocket?.status).toBe("matched");
    expect(pocket?.project?.klarSlug).toBe("myloo");
    expect(wipe).toMatchObject({ status: "unknown", project: null });
    const kelva = out.notInAccount.find((a) => a.project?.klarSlug === "kelva");
    expect(kelva?.status).toBe("not_in_account");
  });
});
