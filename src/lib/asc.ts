// SERVER ONLY. Read-only App Store Connect client for the agent gateway.
// Every request is a GET. The account's apps, ids and names come from Apple;
// local names are not used to decide which app a call is about.
//
// The .p8 lives in the vault, same as the keys brain_search uses. The preset
// "App Store Connect (.p8)" stores provider "apple". getForProxy decrypts that
// blob and mints the ES256 JWT. The caller of these tools only has brain:read;
// the key and the JWT never leave this server.
import type { AgentTool } from "./agentMcp";
import { joinProjects, type AscIdentity } from "./ascProjects";
import { getForProxy, listSecrets } from "./vault";

const ASC_ORIGIN = "https://api.appstoreconnect.apple.com";

/** Provider of the VaultManager preset "App Store Connect (.p8)". */
export const ASC_PROVIDER = "apple";

export type AscVaultRow = {
  id: string;
  label: string;
  provider: string;
  base_url: string | null;
  revoked_at: string | null;
};

/**
 * Which vault row signs App Store Connect requests.
 * The token's asc_vault_secret_id wins, then ASC_VAULT_SECRET_ID, then the
 * single live row with provider "apple" and base URL api.appstoreconnect.apple.com.
 * A set id that is missing does not fall through to another account.
 */
export function pickAscVaultEntry(
  rows: AscVaultRow[],
  choice: { tokenId?: string | null; envId?: string | null } = {},
): AscVaultRow {
  const live = rows.filter((s) => !s.revoked_at);
  const tokenId = (choice.tokenId ?? "").trim();
  const envId = (choice.envId ?? "").trim();
  if (tokenId || envId) {
    const id = tokenId || envId;
    const row = live.find((s) => s.id === id);
    if (!row) {
      const which = tokenId ? "This token's App Store Connect entry" : "ASC_VAULT_SECRET_ID";
      throw new Error(`App Store Connect is not configured. ${which} does not match a live vault entry.`);
    }
    return row;
  }
  const apple = live.filter((s) => s.provider.trim().toLowerCase() === ASC_PROVIDER);
  const ready = apple.filter((s) => (s.base_url ?? "").includes("api.appstoreconnect.apple.com"));
  if (ready.length === 1) return ready[0];
  if (ready.length > 1) {
    throw new Error(
      `Several App Store Connect vault entries match (${ready.map((s) => s.label).join(", ")}). Bind one on the token in Klar Control, AI-Brain, Zugang, or set ASC_VAULT_SECRET_ID.`,
    );
  }
  if (apple.length > 0) {
    throw new Error(
      `App Store Connect is not configured. The vault entry "${apple[0].label}" (provider apple) needs the base URL https://api.appstoreconnect.apple.com.`,
    );
  }
  throw new Error(
    'App Store Connect is not configured. In the vault, add the preset "App Store Connect (.p8)" (provider apple, base URL https://api.appstoreconnect.apple.com). The gateway selects it by that provider. The caller only needs brain:read; the .p8 stays on the server.',
  );
}

async function ascBearer(bound: string | null): Promise<string> {
  const row = pickAscVaultEntry(await listSecrets(), { tokenId: bound, envId: process.env.ASC_VAULT_SECRET_ID ?? "" });
  const proxy = await getForProxy(row.id);
  if (!proxy?.key) {
    throw new Error("App Store Connect is not configured. The vault entry could not be decrypted, or its .p8 could not sign a token.");
  }
  return proxy.key;
}

// Apps, builds, TestFlight groups, versions, reviews. Anything else, including
// a cursor a caller invented, is refused before a request is sent.
const READ_PATH =
  /^\/v1\/(?:apps(?:\/\d+\/(?:appStoreVersions|customerReviews))?|builds|betaGroups|appStoreVersions|customerReviews)(?:\?.*)?$/;

const PLATFORMS = new Set(["IOS", "MAC_OS", "TV_OS", "VISION_OS"]);
const BODY_MAX = 400;

export type AppSummary = {
  id: string;
  name: string | null;
  bundleId: string | null;
  sku: string | null;
  primaryLocale: string | null;
};

export type BuildStatus = {
  id: string;
  version: string | null;
  train: string | null;
  platform: string | null;
  uploadedAt: string | null;
  processingState: string | null;
  expired: boolean;
  minOsVersion: string | null;
};

export type BetaGroupSummary = {
  id: string;
  name: string | null;
  internal: boolean;
  publicLink: boolean;
};

export type TestFlightBuild = BuildStatus & {
  internalTesting: string | null;
  externalTesting: string | null;
  betaReview: string | null;
  groups: string[];
};

export type VersionSummary = {
  id: string;
  version: string | null;
  platform: string | null;
  reviewState: string | null;
  createdAt: string | null;
};

export type ReviewItem = {
  id: string;
  rating: number | null;
  title: string | null;
  body: string;
  reviewer: string | null;
  territory: string | null;
  createdAt: string | null;
};

export type ReviewSummary = {
  app: AppSummary;
  pageAverageRating: number | null;
  ratings: { "1": number; "2": number; "3": number; "4": number; "5": number };
  reviews: ReviewItem[];
  nextCursor: string | null;
};

type Resource = {
  type?: string;
  id?: string;
  attributes?: Record<string, unknown>;
  relationships?: Record<string, { data?: Rel | Rel[] | null }>;
};
type Rel = { type?: string; id?: string };
type Page = { resources: Resource[]; included: Map<string, Resource>; nextCursor: string | null };

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** A path on api.appstoreconnect.apple.com that this gateway is willing to GET. */
export function ascPath(value: string): string {
  const trimmed = value.trim();
  let path = trimmed;
  if (trimmed.includes("://")) {
    let url: URL;
    try {
      url = new URL(trimmed);
    } catch {
      throw new Error('"cursor" is not a page from this gateway.');
    }
    if (url.origin !== ASC_ORIGIN) throw new Error('"cursor" is not a page from this gateway.');
    path = `${url.pathname}${url.search}`;
  }
  if (!path.startsWith("/") || path.includes("..") || path.includes("\\") || path.includes("@") || !READ_PATH.test(path)) {
    throw new Error('"cursor" is not a page from this gateway.');
  }
  if (path.length > 2000) throw new Error('"cursor" is too long.');
  return path;
}

function q(path: string, params: Record<string, string | number | undefined>): string {
  const url = new URL(path, ASC_ORIGIN);
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== "") url.searchParams.set(k, String(v));
  }
  return ascPath(`${url.pathname}${url.search}`);
}

function str(attrs: Record<string, unknown> | undefined, key: string): string | null {
  const v = attrs?.[key];
  return typeof v === "string" && v ? v : null;
}

function indexIncluded(list: unknown): Map<string, Resource> {
  const map = new Map<string, Resource>();
  if (!Array.isArray(list)) return map;
  for (const item of list) {
    if (!isRecord(item) || typeof item.type !== "string" || typeof item.id !== "string") continue;
    map.set(`${item.type}:${item.id}`, item as Resource);
  }
  return map;
}

function relIds(res: Resource, name: string): { type: string; id: string }[] {
  const rel = res.relationships?.[name]?.data;
  if (!rel) return [];
  const list = Array.isArray(rel) ? rel : [rel];
  return list.filter((x): x is { type: string; id: string } => typeof x.type === "string" && typeof x.id === "string");
}

function related(map: Map<string, Resource>, res: Resource, name: string): Resource | null {
  const [first] = relIds(res, name);
  return first ? (map.get(`${first.type}:${first.id}`) ?? null) : null;
}

function cursorFrom(links: unknown): string | null {
  if (!isRecord(links) || typeof links.next !== "string" || !links.next) return null;
  try {
    return ascPath(links.next);
  } catch {
    return null;
  }
}

function appleMessage(status: number, body: unknown): string {
  const errors = isRecord(body) && Array.isArray(body.errors) ? body.errors : [];
  const first = errors[0];
  const detail = isRecord(first)
    ? [first.title, first.detail].filter((x): x is string => typeof x === "string").join(": ")
    : "";
  const short = detail.replace(/\s+/g, " ").slice(0, 180);
  return short ? `App Store Connect answered ${status}: ${short}` : `App Store Connect answered ${status}.`;
}

async function ascGet(path: string, bound: string | null = null): Promise<Page> {
  const safe = ascPath(path);
  const jwt = await ascBearer(bound);
  let res: Response;
  try {
    res = await fetch(`${ASC_ORIGIN}${safe}`, {
      method: "GET",
      headers: { Authorization: `Bearer ${jwt}`, Accept: "application/json", "User-Agent": "klar-agent" },
      cache: "no-store",
      redirect: "manual",
      signal: AbortSignal.timeout(20_000),
    });
  } catch (e) {
    if (e instanceof Error && e.name === "TimeoutError") throw new Error("App Store Connect did not answer in time.");
    throw new Error("App Store Connect could not be reached.");
  }
  if (res.status >= 300 && res.status < 400) {
    throw new Error("App Store Connect redirected the request; it was not followed.");
  }
  const text = await res.text();
  let body: unknown = null;
  if (text) {
    try {
      body = JSON.parse(text);
    } catch {
      throw new Error(res.ok ? "App Store Connect answered in an unexpected shape." : `App Store Connect answered ${res.status}.`);
    }
  }
  if (res.status === 401 || res.status === 403) {
    throw new Error(
      `App Store Connect refused the key (${res.status}). Check the vault entry's issuer id, key id and .p8, and that the key can read apps.`,
    );
  }
  if (res.status === 429) throw new Error("App Store Connect rate limited the request. Try again shortly.");
  if (!res.ok) throw new Error(appleMessage(res.status, body));
  if (!isRecord(body) || !Array.isArray(body.data)) throw new Error("App Store Connect answered in an unexpected shape.");
  return { resources: body.data.filter(isRecord) as Resource[], included: indexIncluded(body.included), nextCursor: cursorFrom(body.links) };
}

function toApp(r: Resource): AppSummary {
  return {
    id: String(r.id ?? ""),
    name: str(r.attributes, "name"),
    bundleId: str(r.attributes, "bundleId"),
    sku: str(r.attributes, "sku"),
    primaryLocale: str(r.attributes, "primaryLocale"),
  };
}

function toBuild(res: Resource, included: Map<string, Resource>): BuildStatus {
  const train = related(included, res, "preReleaseVersion");
  return {
    id: String(res.id ?? ""),
    version: str(res.attributes, "version"),
    train: str(train?.attributes, "version"),
    platform: str(train?.attributes, "platform"),
    uploadedAt: str(res.attributes, "uploadedDate"),
    processingState: str(res.attributes, "processingState"),
    expired: res.attributes?.expired === true,
    minOsVersion: str(res.attributes, "minOsVersion"),
  };
}

function toTestFlightBuild(res: Resource, included: Map<string, Resource>): TestFlightBuild {
  const detail = related(included, res, "buildBetaDetail");
  const review = related(included, res, "betaAppReviewSubmission");
  const groups = relIds(res, "betaGroups")
    .map((r) => str(included.get(`${r.type}:${r.id}`)?.attributes, "name"))
    .filter((n): n is string => Boolean(n));
  return {
    ...toBuild(res, included),
    internalTesting: str(detail?.attributes, "internalBuildState"),
    externalTesting: str(detail?.attributes, "externalBuildState"),
    betaReview: str(review?.attributes, "betaReviewState"),
    groups,
  };
}

function toVersion(res: Resource): VersionSummary {
  const reviewState = str(res.attributes, "appVersionState") ?? str(res.attributes, "appStoreState");
  return {
    id: String(res.id ?? ""),
    version: str(res.attributes, "versionString"),
    platform: str(res.attributes, "platform"),
    reviewState,
    createdAt: str(res.attributes, "createdDate"),
  };
}

function clip(text: string): string {
  const t = text.replace(/\s+/g, " ").trim();
  return t.length > BODY_MAX ? `${t.slice(0, BODY_MAX)}…` : t;
}

function toReview(res: Resource): ReviewItem {
  const rating = res.attributes?.rating;
  return {
    id: String(res.id ?? ""),
    rating: typeof rating === "number" && Number.isInteger(rating) ? rating : null,
    title: str(res.attributes, "title"),
    body: clip(typeof res.attributes?.body === "string" ? res.attributes.body : ""),
    reviewer: str(res.attributes, "reviewerNickname"),
    territory: str(res.attributes, "territory"),
    createdAt: str(res.attributes, "createdDate"),
  };
}

const appLabel = (a: AppSummary) => `${a.name ?? "unnamed"} (${a.bundleId ?? "no bundle"}, id ${a.id})`;

/** Pick an app out of Apple's list. Id, then bundle id, then Apple's own name. */
export function resolveAscApp(apps: AppSummary[], query: string): AppSummary {
  const q = query.trim();
  const ql = q.toLowerCase();
  const byId = apps.find((a) => a.id === q);
  if (byId) return byId;
  const byBundle = apps.filter((a) => (a.bundleId ?? "").toLowerCase() === ql);
  if (byBundle.length === 1) return byBundle[0];
  if (byBundle.length > 1) throw new Error(`Several apps share the bundle id ${q}: ${byBundle.map(appLabel).join(", ")}.`);
  const exact = apps.filter((a) => (a.name ?? "").toLowerCase() === ql);
  if (exact.length === 1) return exact[0];
  if (exact.length > 1) {
    throw new Error(`Several apps are named "${q}": ${exact.map(appLabel).join(", ")}. Pass the bundle id or the app id.`);
  }
  const partial = ql.length >= 3 ? apps.filter((a) => (a.name ?? "").toLowerCase().includes(ql)) : [];
  if (partial.length === 1) return partial[0];
  if (partial.length > 1) {
    throw new Error(`Several apps match "${q}": ${partial.map(appLabel).join(", ")}. Pass the bundle id or the app id.`);
  }
  const listed = apps.slice(0, 30).map(appLabel).join(", ");
  throw new Error(listed ? `No App Store Connect app matches "${q}". Apps: ${listed}.` : `No App Store Connect app matches "${q}".`);
}

async function loadApps(bound: string | null = null): Promise<{ apps: AppSummary[]; truncated: boolean }> {
  const apps: AppSummary[] = [];
  let path: string | null = q("/v1/apps", { limit: 200 });
  for (let i = 0; path && i < 3; i++) {
    const page = await ascGet(path, bound);
    apps.push(...page.resources.map(toApp).filter((a) => a.id));
    path = page.nextCursor;
  }
  return { apps, truncated: path !== null };
}

async function resolveApp(query: string, bound: string | null = null): Promise<AppSummary> {
  const { apps, truncated } = await loadApps(bound);
  try {
    return resolveAscApp(apps, query);
  } catch (e) {
    if (truncated && /^\d{5,}$/.test(query.trim())) {
      return { id: query.trim(), name: null, bundleId: null, sku: null, primaryLocale: null };
    }
    throw e;
  }
}

function takeLimit(value: unknown, fallback: number, max: number): number {
  if (value === undefined) return fallback;
  const n = typeof value === "number" ? value : NaN;
  if (!Number.isInteger(n) || n < 1 || n > max) throw new Error(`"limit" must be a whole number from 1 to ${max}.`);
  return n;
}

function optionalCursor(value: unknown): string | null {
  if (value === undefined || value === null || value === "") return null;
  if (typeof value !== "string") throw new Error('"cursor" must be a string.');
  return ascPath(value);
}

function requiredApp(args: Record<string, unknown>): string {
  const v = args.app;
  if (typeof v !== "string" || !v.trim()) throw new Error('"app" must be the App Store Connect name, bundle id, or app id.');
  if (v.length > 200) throw new Error('"app" is too long.');
  return v.trim();
}

function optionalQuery(args: Record<string, unknown>): string | undefined {
  if (args.query === undefined || args.query === null || args.query === "") return undefined;
  if (typeof args.query !== "string") throw new Error('"query" must be a string.');
  const v = args.query.trim();
  if (!v) return undefined;
  if (v.length > 200) throw new Error('"query" is longer than 200 characters.');
  return v;
}

export async function listApps(opts: { query?: string; cursor?: string | null; boundSecretId?: string | null } = {}): Promise<{
  apps: AppSummary[];
  nextCursor: string | null;
  truncated: boolean;
}> {
  const bound = opts.boundSecretId ?? null;
  if (opts.cursor) {
    const page = await ascGet(opts.cursor, bound);
    return { apps: page.resources.map(toApp).filter((a) => a.id), nextCursor: page.nextCursor, truncated: false };
  }
  if (opts.query) {
    const { apps, truncated } = await loadApps(bound);
    const qy = opts.query.trim().toLowerCase();
    return {
      apps: apps.filter((a) => a.id === opts.query || (a.bundleId ?? "").toLowerCase() === qy || (a.name ?? "").toLowerCase().includes(qy)),
      nextCursor: null,
      truncated,
    };
  }
  const page = await ascGet(q("/v1/apps", { limit: 200 }), bound);
  return { apps: page.resources.map(toApp).filter((a) => a.id), nextCursor: page.nextCursor, truncated: false };
}

export async function listBuilds(appQuery: string, limit: number, cursor: string | null, bound: string | null = null): Promise<{
  app: AppSummary;
  builds: BuildStatus[];
  nextCursor: string | null;
}> {
  if (cursor) {
    const page = await ascGet(cursor, bound);
    return {
      app: { id: appQuery, name: null, bundleId: null, sku: null, primaryLocale: null },
      builds: page.resources.map((r) => toBuild(r, page.included)),
      nextCursor: page.nextCursor,
    };
  }
  const app = await resolveApp(appQuery, bound);
  const page = await ascGet(q("/v1/builds", { "filter[app]": app.id, sort: "-uploadedDate", limit, include: "preReleaseVersion" }), bound);
  return { app, builds: page.resources.map((r) => toBuild(r, page.included)), nextCursor: page.nextCursor };
}

export async function testFlight(appQuery: string, limit: number, cursor: string | null, bound: string | null = null): Promise<{
  app: AppSummary;
  groups: BetaGroupSummary[];
  moreGroups: boolean;
  builds: TestFlightBuild[];
  nextCursor: string | null;
}> {
  const app = await resolveApp(appQuery, bound);
  const buildsPath =
    cursor ??
    q("/v1/builds", {
      "filter[app]": app.id,
      sort: "-uploadedDate",
      limit,
      include: "preReleaseVersion,buildBetaDetail,betaAppReviewSubmission,betaGroups",
    });
  const [groupsPage, buildsPage] = await Promise.all([
    cursor ? Promise.resolve(null) : ascGet(q("/v1/betaGroups", { "filter[app]": app.id, limit: 50 }), bound),
    ascGet(buildsPath, bound),
  ]);
  const groups = (groupsPage?.resources ?? []).map((r) => ({
    id: String(r.id ?? ""),
    name: str(r.attributes, "name"),
    internal: r.attributes?.isInternalGroup === true,
    publicLink: r.attributes?.publicLinkEnabled === true,
  }));
  return {
    app,
    groups,
    moreGroups: Boolean(groupsPage?.nextCursor),
    builds: buildsPage.resources.map((r) => toTestFlightBuild(r, buildsPage.included)),
    nextCursor: buildsPage.nextCursor,
  };
}

export async function appVersions(
  appQuery: string,
  limit: number,
  platform: string | undefined,
  cursor: string | null,
  bound: string | null = null,
): Promise<{ app: AppSummary; versions: VersionSummary[]; nextCursor: string | null }> {
  if (cursor) {
    const page = await ascGet(cursor, bound);
    return {
      app: { id: appQuery, name: null, bundleId: null, sku: null, primaryLocale: null },
      versions: page.resources.map(toVersion),
      nextCursor: page.nextCursor,
    };
  }
  const app = await resolveApp(appQuery, bound);
  const plat = platform?.toUpperCase();
  if (plat && !PLATFORMS.has(plat)) throw new Error('"platform" must be IOS, MAC_OS, TV_OS or VISION_OS.');
  const page = await ascGet(
    q(`/v1/apps/${encodeURIComponent(app.id)}/appStoreVersions`, { limit, "filter[platform]": plat }),
    bound,
  );
  return { app, versions: page.resources.map(toVersion), nextCursor: page.nextCursor };
}

export async function customerReviews(
  appQuery: string,
  limit: number,
  territory: string | undefined,
  rating: number | undefined,
  cursor: string | null,
  bound: string | null = null,
): Promise<ReviewSummary> {
  const app = cursor
    ? { id: appQuery, name: null, bundleId: null, sku: null, primaryLocale: null }
    : await resolveApp(appQuery, bound);
  const path =
    cursor ??
    q(`/v1/apps/${encodeURIComponent(app.id)}/customerReviews`, {
      limit,
      sort: "-createdDate",
      "filter[territory]": territory,
      "filter[rating]": rating,
    });
  const page = await ascGet(path, bound);
  const reviews = page.resources.map(toReview);
  const ratings = { "1": 0, "2": 0, "3": 0, "4": 0, "5": 0 };
  let sum = 0;
  let n = 0;
  for (const review of reviews) {
    if (review.rating === 1 || review.rating === 2 || review.rating === 3 || review.rating === 4 || review.rating === 5) {
      ratings[String(review.rating) as "1" | "2" | "3" | "4" | "5"] += 1;
      sum += review.rating;
      n += 1;
    }
  }
  return {
    app,
    pageAverageRating: n ? Math.round((sum / n) * 100) / 100 : null,
    ratings,
    reviews,
    nextCursor: page.nextCursor,
  };
}

export async function projectMap(bound: string | null = null): Promise<ReturnType<typeof joinProjects> & { truncated: boolean }> {
  const { apps, truncated } = await loadApps(bound);
  const identities: AscIdentity[] = apps.map((a) => ({ id: a.id, name: a.name, bundleId: a.bundleId }));
  return { ...joinProjects(identities), truncated };
}

function platformOf(value: unknown): string | undefined {
  if (value === undefined || value === null || value === "") return undefined;
  if (typeof value !== "string" || !PLATFORMS.has(value.trim().toUpperCase())) {
    throw new Error('"platform" must be IOS, MAC_OS, TV_OS or VISION_OS.');
  }
  return value.trim().toUpperCase();
}

function territoryOf(value: unknown): string | undefined {
  if (value === undefined || value === null || value === "") return undefined;
  if (typeof value !== "string" || !/^[A-Za-z]{2,3}$/.test(value)) {
    throw new Error('"territory" must be a 2 or 3 letter code, for example USA or DEU.');
  }
  return value.toUpperCase();
}

function ratingOf(value: unknown): number | undefined {
  if (value === undefined || value === null || value === "") return undefined;
  const n = typeof value === "number" ? value : NaN;
  if (!Number.isInteger(n) || n < 1 || n > 5) throw new Error('"rating" must be a whole number from 1 to 5.');
  return n;
}

const appArg = { type: "string", description: "App Store Connect name, bundle id, or app id. Not a repo slug or a vault label." };
const limitArg = (max: number) => ({ type: "integer", minimum: 1, maximum: max, description: `How many to return, at most ${max}.` });
const cursorArg = { type: "string", description: "nextCursor from the previous page." };

export const ASC_TOOLS: AgentTool<{ tokenId: string; ascVaultSecretId?: string | null }>[] = [
  {
    name: "asc_list_apps",
    scope: "brain:read",
    description:
      "List the apps on Alain's App Store Connect account. Read-only. Identity is the bundle id and the app id Apple returns; names in the repo are not used. Pass query to filter Apple's own name, bundle id or id.",
    input: {
      query: { type: "string", description: "Optional filter against Apple's name, bundle id or id." },
      cursor: cursorArg,
    },
    run: async (ctx, args) =>
      listApps({ query: optionalQuery(args), cursor: optionalCursor(args.cursor), boundSecretId: ctx.ascVaultSecretId ?? null }),
  },
  {
    name: "asc_list_builds",
    scope: "brain:read",
    description:
      "Builds for one app and their processing state (PROCESSING, FAILED, INVALID, VALID), newest upload first. Read-only. version is the build number; train is the marketing version.",
    input: { app: appArg, limit: limitArg(20), cursor: cursorArg },
    required: ["app"],
    run: async (ctx, args) =>
      listBuilds(requiredApp(args), takeLimit(args.limit, 8, 20), optionalCursor(args.cursor), ctx.ascVaultSecretId ?? null),
  },
  {
    name: "asc_testflight",
    scope: "brain:read",
    description:
      "TestFlight for one app: beta groups, whether a group is internal, whether a public link is enabled (the link itself is not returned), and the newest builds with internal/external testing state and beta review state. Read-only.",
    input: { app: appArg, limit: limitArg(20), cursor: cursorArg },
    required: ["app"],
    run: async (ctx, args) =>
      testFlight(requiredApp(args), takeLimit(args.limit, 8, 20), optionalCursor(args.cursor), ctx.ascVaultSecretId ?? null),
  },
  {
    name: "asc_app_versions",
    scope: "brain:read",
    description:
      "App Store versions for one app and each version's review state (appVersionState, or appStoreState when Apple still sends that). Read-only. States look like WAITING_FOR_REVIEW, IN_REVIEW, REJECTED, READY_FOR_SALE, READY_FOR_DISTRIBUTION.",
    input: {
      app: appArg,
      limit: limitArg(20),
      platform: { type: "string", description: "Optional: IOS, MAC_OS, TV_OS or VISION_OS." },
      cursor: cursorArg,
    },
    required: ["app"],
    run: async (ctx, args) =>
      appVersions(
        requiredApp(args),
        takeLimit(args.limit, 10, 20),
        platformOf(args.platform),
        optionalCursor(args.cursor),
        ctx.ascVaultSecretId ?? null,
      ),
  },
  {
    name: "asc_reviews",
    scope: "brain:read",
    description:
      "Customer reviews for one app, newest first. Read-only. pageAverageRating and ratings count only the reviews in this page, not the lifetime store score. Review text is shortened.",
    input: {
      app: appArg,
      limit: limitArg(20),
      territory: { type: "string", description: "Optional storefront, for example USA or DEU." },
      rating: { type: "integer", minimum: 1, maximum: 5, description: "Optional star filter." },
      cursor: cursorArg,
    },
    required: ["app"],
    run: async (ctx, args) =>
      customerReviews(
        requiredApp(args),
        takeLimit(args.limit, 8, 20),
        territoryOf(args.territory),
        ratingOf(args.rating),
        optionalCursor(args.cursor),
        ctx.ascVaultSecretId ?? null,
      ),
  },
  {
    name: "asc_project_map",
    scope: "brain:read",
    description:
      "Join each App Store Connect app to the repo, Supabase project and PostHog property recorded for its bundle id. Read-only. matched means the bundle id lined up. mismatch means the bundle lined up but the Apple id or the name does not. bundle_id_missing means the repo only had the Apple id. unknown means this bundle id is not in the repo, and nothing was guessed from the name. notInAccount means a repo record was absent from Apple's list. sentryProject and vercelProject are null: this repo does not name them.",
    input: {},
    run: async (ctx) => projectMap(ctx.ascVaultSecretId ?? null),
  },
];
