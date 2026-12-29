"use client";

// Vault management UI, built on the shadcn/ui kit (src/components/ui/*) which is
// themed to the admin tokens. Plaintext keys are never shown except the explicit
// "reveal" dialog (admin-only, fetched on demand and cleared on close).
//
// UI copy follows the admin language (DE/EN switch in the sidebar) via tAdmin().
// Vault DATA is not translated: labels, providers and category names are what
// the admin typed and stay byte-identical in both languages — the category
// datalist would otherwise write English names into rows that already group
// under German ones.

import { useState, type ComponentProps } from "react";
import { MoreHorizontal, Copy, Eye, Pencil, RefreshCw, Trash2, Plus, KeyRound, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { TextureCard, TextureCardHeader, TextureCardTitle } from "@/components/ui/texture-card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { loc, tAdmin, type AdminLang, type Localized } from "../_i18n";

export interface VaultRow {
  id: string;
  label: string;
  provider: string;
  category: string;
  baseUrl: string;
  authHeader: string;
  authScheme: string;
  proxy: string; // "" for store-only secrets (no base_url -> not proxyable)
  lastUsed: string;
}

// Suggested categories shown in the add form's datalist. Free text: the admin
// can also type a category that isn't in this list. Deliberately NOT translated
// — these are the values that get stored on the row.
const CATEGORY_SUGGESTIONS = [
  "KI / LLM",
  "Datenbank",
  "RevenueCat",
  "Payment",
  "Email",
  "Resend",
  "Automation",
  "Social / Marketing",
  "Scraping",
  "Mobile / Stores",
  "TMDB",
  "Analytics",
  "Infrastruktur",
  "Sonstiges",
];

// Per-category examples. The point is that each kind of key looks genuinely
// different (a Supabase JWT vs a Stripe sk_live_ vs an Apple .p8), so the add
// form shows a fitting, distinct example for the chosen category.
//   baseUrl     – hint text shown as the Base-URL placeholder
//   baseUrlFill – the value actually inserted into the field on category pick;
//                 "" = leave empty (store-only, or account-specific so there is
//                 no single correct URL to prefill)
// Fields typed `Localized` read as prose and therefore switch with the UI
// language; plain strings (URLs, key shapes) are the same in both.
interface CategoryExample {
  label: Localized;
  provider: string;
  baseUrl: Localized;
  baseUrlFill: string;
  key: Localized;
}
const DEFAULT_EXAMPLE: CategoryExample = {
  label: { de: "Mein Service", en: "My service" },
  provider: "custom",
  baseUrl: {
    de: "https://api.example.com  ·  leer = nur speichern",
    en: "https://api.example.com  ·  empty = store only",
  },
  baseUrlFill: "",
  key: { de: "Key / Token …", en: "Key / token …" },
};
const CATEGORY_EXAMPLES: Record<string, CategoryExample> = {
  "KI / LLM": { label: "OpenAI Prod", provider: "openai", baseUrl: "https://api.openai.com", baseUrlFill: "https://api.openai.com", key: "sk-proj-…  /  sk-ant-…" },
  Datenbank: {
    label: "Supabase Service Role – Klar",
    provider: "supabase",
    baseUrl: { de: "leer lassen = nur speichern (Service Role)", en: "leave empty = store only (service role)" },
    baseUrlFill: "",
    key: "eyJhbGci… (JWT)  /  sb_secret_…",
  },
  RevenueCat: { label: "RevenueCat – MyLoo (iOS)", provider: "revenuecat", baseUrl: "https://api.revenuecat.com", baseUrlFill: "https://api.revenuecat.com", key: "sk_… (secret)  /  appl_… (public)" },
  Payment: { label: "Stripe Live", provider: "stripe", baseUrl: "https://api.stripe.com", baseUrlFill: "https://api.stripe.com", key: "sk_live_…" },
  Email: { label: { de: "Brevo Transaktional", en: "Brevo transactional" }, provider: "brevo", baseUrl: "https://api.brevo.com/v3", baseUrlFill: "https://api.brevo.com/v3", key: "xkeysib-…" },
  Resend: { label: { de: "Resend – Transaktional", en: "Resend – transactional" }, provider: "resend", baseUrl: "https://api.resend.com", baseUrlFill: "https://api.resend.com", key: "re_…" },
  Automation: {
    label: "n8n Cloud API",
    provider: "n8n",
    baseUrl: { de: "https://<konto>.app.n8n.cloud/api/v1", en: "https://<account>.app.n8n.cloud/api/v1" },
    baseUrlFill: "",
    key: "eyJ… (JWT)",
  },
  "Social / Marketing": { label: "Blotato", provider: "blotato", baseUrl: "https://backend.blotato.com", baseUrlFill: "https://backend.blotato.com", key: { de: "Blotato API-Key", en: "Blotato API key" } },
  "Mobile / Stores": {
    label: "App Store Connect API",
    provider: "apple",
    baseUrl: "https://api.appstoreconnect.apple.com",
    baseUrlFill: "https://api.appstoreconnect.apple.com",
    key: "-----BEGIN PRIVATE KEY----- (.p8)",
  },
  TMDB: { label: "TMDB Read Access Token (v4)", provider: "tmdb", baseUrl: "https://api.themoviedb.org", baseUrlFill: "https://api.themoviedb.org", key: { de: "eyJ… (v4 Bearer) / 32-Hex (v3)", en: "eyJ… (v4 bearer) / 32-hex (v3)" } },
  Analytics: { label: "PostHog Personal API Key", provider: "posthog", baseUrl: "https://eu.posthog.com", baseUrlFill: "https://eu.posthog.com", key: "phx_…" },
  Infrastruktur: { label: "Vercel Token", provider: "vercel", baseUrl: "https://api.vercel.com", baseUrlFill: "https://api.vercel.com", key: { de: "Bearer-Token …", en: "Bearer token …" } },
  Sonstiges: DEFAULT_EXAMPLE,
};

// Ab lg stehen Proxy-URL und Zuletzt in eigenen Spalten. Darunter (Handy)
// waeren vier Spalten zu eng; dort steht Zuletzt als Zeile unter dem Namen,
// die Proxy-URL kopiert das Menue.
const BREIT = "hidden lg:table-cell";

function exampleFor(category: string): CategoryExample {
  return CATEGORY_EXAMPLES[category.trim()] ?? DEFAULT_EXAMPLE;
}

// Group rows by category, ordered by the suggestion list, then custom
// categories alphabetically, with "Sonstiges" always last.
function groupByCategory(rows: VaultRow[], lang: AdminLang): Array<{ category: string; rows: VaultRow[] }> {
  const map = new Map<string, VaultRow[]>();
  for (const r of rows) {
    const c = r.category || "Sonstiges";
    const bucket = map.get(c);
    if (bucket) bucket.push(r);
    else map.set(c, [r]);
  }
  const rank = (c: string) => {
    if (c === "Sonstiges") return 1000;
    const i = CATEGORY_SUGGESTIONS.indexOf(c);
    return i === -1 ? 500 : i;
  };
  return [...map.entries()]
    .sort((a, b) => rank(a[0]) - rank(b[0]) || a[0].localeCompare(b[0], lang))
    .map(([category, rs]) => ({ category, rows: rs }));
}

function Field({
  name,
  label,
  className,
  ...props
}: ComponentProps<typeof Input> & { label: string }) {
  return (
    <div className={`flex flex-col gap-1.5 ${className ?? ""}`}>
      <Label htmlFor={name}>{label}</Label>
      <Input id={name} name={name} {...props} />
    </div>
  );
}

// Known provider presets. Picking one auto-fills the base URL AND the correct
// auth header/scheme — these genuinely differ per provider: Anthropic uses
// `x-api-key` with no scheme prefix, Brevo/Postmark use their own header, most
// others a Bearer token on `authorization`. baseUrl "" = account-specific or
// store-only (no single correct URL), left for the user to fill in.
interface ProviderPreset {
  id: string;
  label: string;
  category: string; // matches a CATEGORY_SUGGESTIONS value (drives the filter)
  provider: string;
  baseUrl: string;
  authHeader: string;
  authScheme: string;
  authIn?: "header" | "query"; // "query" => authHeader is the query-param name (e.g. Evomi ?api_key=)
  // "asc" swaps the single key field for App Store Connect's three-part key
  // material (issuer id + key id + .p8). Auth routing is fixed server-side for
  // those, so the header/scheme fields are hidden.
  keyKind?: "asc";
  keyExample: Localized;
  labelExample: Localized;
  fillLabel?: boolean; // picking the preset writes labelExample into the label field
}
const PROVIDER_PRESETS: ProviderPreset[] = [
  // KI / LLM
  { id: "anthropic", label: "Anthropic (Claude)", category: "KI / LLM", provider: "anthropic", baseUrl: "https://api.anthropic.com", authHeader: "x-api-key", authScheme: "", keyExample: "sk-ant-…", labelExample: "Anthropic Prod" },
  // The agent gateway (/api/agent/mcp) finds this entry by its provider. Base URL = the routine's whole Fire URL.
  { id: "claude-routine", label: "Claude Routine (Fire-Token)", category: "KI / LLM", provider: "claude-routine", baseUrl: "", authHeader: "authorization", authScheme: "Bearer ", keyExample: "sk-ant-oat01-…", labelExample: "Claude Routine: Agent-Auftrag" },
  { id: "openai", label: "OpenAI", category: "KI / LLM", provider: "openai", baseUrl: "https://api.openai.com", authHeader: "authorization", authScheme: "Bearer ", keyExample: "sk-proj-… / sk-…", labelExample: "OpenAI Prod" },
  { id: "gemini", label: "Google Gemini", category: "KI / LLM", provider: "google", baseUrl: "https://generativelanguage.googleapis.com", authHeader: "x-goog-api-key", authScheme: "", keyExample: "AIza…", labelExample: "Gemini" },
  { id: "mistral", label: "Mistral", category: "KI / LLM", provider: "mistral", baseUrl: "https://api.mistral.ai", authHeader: "authorization", authScheme: "Bearer ", keyExample: { de: "API-Key …", en: "API key …" }, labelExample: "Mistral" },
  { id: "groq", label: "Groq", category: "KI / LLM", provider: "groq", baseUrl: "https://api.groq.com/openai/v1", authHeader: "authorization", authScheme: "Bearer ", keyExample: "gsk_…", labelExample: "Groq" },
  { id: "openrouter", label: "OpenRouter", category: "KI / LLM", provider: "openrouter", baseUrl: "https://openrouter.ai/api/v1", authHeader: "authorization", authScheme: "Bearer ", keyExample: "sk-or-…", labelExample: "OpenRouter" },
  { id: "perplexity", label: "Perplexity", category: "KI / LLM", provider: "perplexity", baseUrl: "https://api.perplexity.ai", authHeader: "authorization", authScheme: "Bearer ", keyExample: "pplx-…", labelExample: "Perplexity" },
  { id: "xai", label: "xAI (Grok)", category: "KI / LLM", provider: "xai", baseUrl: "https://api.x.ai", authHeader: "authorization", authScheme: "Bearer ", keyExample: "xai-…", labelExample: "xAI" },
  { id: "deepseek", label: "DeepSeek", category: "KI / LLM", provider: "deepseek", baseUrl: "https://api.deepseek.com", authHeader: "authorization", authScheme: "Bearer ", keyExample: "sk-…", labelExample: "DeepSeek" },
  // fal hosts image, video and audio models (Mirelo SFX among them) and
  // authenticates with "Key " on the standard authorization header — NOT
  // Bearer; with Bearer every call comes back 401 and nothing says why.
  // base_url is the QUEUE host: everything longer than a few seconds is
  // submitted there and polled, e.g. `mirelo-ai/sfx-v1.5/video-to-audio` and
  // then `…/requests/<id>/status`. Billed per use, per second of output.
  { id: "fal", label: "fal.ai (Key)", category: "KI / LLM", provider: "fal", baseUrl: "https://queue.fal.run", authHeader: "authorization", authScheme: "Key ", keyExample: { de: "Key aus fal.ai/dashboard/keys, ganz einfügen", en: "key from fal.ai/dashboard/keys, paste it whole" }, labelExample: "fal.ai API Key" },
  // Higgsfield (image and video models) also takes "Key " on authorization,
  // but the value is TWO parts joined by a colon: `<key id>:<secret>`, both
  // from console.higgsfield.ai. Generations are queued: the POST answers with
  // a status_url on the same host, polled through this entry
  // (`requests/<id>/status`). Docs: docs.higgsfield.ai/docs/authentication.
  { id: "higgsfield", label: "Higgsfield", category: "KI / LLM", provider: "higgsfield", baseUrl: "https://api.higgsfield.ai", authHeader: "authorization", authScheme: "Key ", keyExample: { de: "KEY_ID:SECRET aus console.higgsfield.ai, mit Doppelpunkt", en: "KEY_ID:SECRET from console.higgsfield.ai, joined by a colon" }, labelExample: "Higgsfield API" },
  // Juice (tryjuice.ai), a design model: a prompt becomes one self-contained
  // HTML page with its own hosted images. Queued like Higgsfield: POST
  // `generations`, poll `generations/<id>`, fetch `generations/<id>/html`.
  // Keys from tryjuice.ai/platform/dashboard/keys, shown once. One account per
  // company, so one entry each; the provider tells them apart for agents.
  { id: "juice-klar", label: "Juice (Klar Studios)", category: "KI / LLM", provider: "juice-klar", baseUrl: "https://api.tryjuice.ai/v1", authHeader: "authorization", authScheme: "Bearer ", keyExample: "ms_live_…", labelExample: "Juice Klar Studios" },
  { id: "juice-ourapps", label: "Juice (OurApps LLC)", category: "KI / LLM", provider: "juice-ourapps", baseUrl: "https://api.tryjuice.ai/v1", authHeader: "authorization", authScheme: "Bearer ", keyExample: "ms_live_…", labelExample: "Juice OurApps" },
  // Datenbank
  { id: "supabase", label: "Supabase (Service Role)", category: "Datenbank", provider: "supabase", baseUrl: "", authHeader: "authorization", authScheme: "Bearer ", keyExample: "eyJ… (JWT) / sb_secret_…", labelExample: "Supabase Service Role" },
  // RevenueCat
  { id: "revenuecat", label: "RevenueCat (Secret)", category: "RevenueCat", provider: "revenuecat", baseUrl: "https://api.revenuecat.com", authHeader: "authorization", authScheme: "Bearer ", keyExample: "sk_…", labelExample: "RevenueCat" },
  // One v2 secret key per RevenueCat project. The label tells the entries apart, the provider stays the same.
  ...["Chef", "Fax", "Foto", "Genetic", "Saga", "Wipe"].map((app): ProviderPreset => ({
    id: `revenuecat-${app.toLowerCase()}`, label: `RevenueCat ${app}`, category: "RevenueCat", provider: "revenuecat", baseUrl: "https://api.revenuecat.com", authHeader: "authorization", authScheme: "Bearer ", keyExample: "sk_…", labelExample: `RevenueCat ${app}`, fillLabel: true,
  })),
  // Payment
  { id: "stripe", label: "Stripe", category: "Payment", provider: "stripe", baseUrl: "https://api.stripe.com", authHeader: "authorization", authScheme: "Bearer ", keyExample: "sk_live_…", labelExample: "Stripe Live" },
  { id: "wise", label: "Wise", category: "Payment", provider: "wise", baseUrl: "https://api.wise.com", authHeader: "authorization", authScheme: "Bearer ", keyExample: "Personal API Token (UUID)", labelExample: "Wise Payouts" },
  // Email
  { id: "brevo", label: "Brevo", category: "Email", provider: "brevo", baseUrl: "https://api.brevo.com/v3", authHeader: "api-key", authScheme: "", keyExample: "xkeysib-…", labelExample: { de: "Brevo Transaktional", en: "Brevo transactional" } },
  { id: "resend-email", label: "Resend", category: "Email", provider: "resend", baseUrl: "https://api.resend.com", authHeader: "authorization", authScheme: "Bearer ", keyExample: "re_…", labelExample: "Resend" },
  { id: "sendgrid", label: "SendGrid", category: "Email", provider: "sendgrid", baseUrl: "https://api.sendgrid.com", authHeader: "authorization", authScheme: "Bearer ", keyExample: "SG.…", labelExample: "SendGrid" },
  { id: "postmark", label: "Postmark", category: "Email", provider: "postmark", baseUrl: "https://api.postmarkapp.com", authHeader: "x-postmark-server-token", authScheme: "", keyExample: { de: "Server-Token …", en: "Server token …" }, labelExample: "Postmark" },
  // Resend (eigene Kategorie)
  { id: "resend", label: "Resend", category: "Resend", provider: "resend", baseUrl: "https://api.resend.com", authHeader: "authorization", authScheme: "Bearer ", keyExample: "re_…", labelExample: { de: "Resend Transaktional", en: "Resend transactional" } },
  // Automation
  { id: "n8n", label: "n8n Cloud", category: "Automation", provider: "n8n", baseUrl: "", authHeader: "x-n8n-api-key", authScheme: "", keyExample: "eyJ… (JWT)", labelExample: "n8n Cloud API" },
  { id: "apify", label: "Apify", category: "Automation", provider: "apify", baseUrl: "https://api.apify.com/v2", authHeader: "authorization", authScheme: "Bearer ", keyExample: "apify_api_…", labelExample: "Apify" },
  // Social / Marketing
  { id: "blotato", label: "Blotato", category: "Social / Marketing", provider: "blotato", baseUrl: "https://backend.blotato.com/v2", authHeader: "blotato-api-key", authScheme: "", keyExample: { de: "…== (Base64, = gehört dazu)", en: "…== (Base64, the = is part of it)" }, labelExample: "Blotato" },
  // Post for Me (trial as Blotato replacement, 2026-11-18). base_url stops before
  // /v1, so proxy paths start with v1/ (v1/social-posts, v1/media/create-upload-url).
  { id: "postforme", label: "Post for Me", category: "Social / Marketing", provider: "postforme", baseUrl: "https://api.postforme.dev", authHeader: "authorization", authScheme: "Bearer ", keyExample: { de: "API-Key …", en: "API key …" }, labelExample: "Post for Me API" },
  // SlideYourApp keys are shown once and stored hashed on their side — losing
  // one means replacing it, not looking it up. base_url carries the /api/v1
  // segment because their MCP server sits outside it (app.slideyourapp.com/mcp)
  // and is not reachable through this entry.
  { id: "slideyourapp", label: "SlideYourApp", category: "Social / Marketing", provider: "slideyourapp", baseUrl: "https://app.slideyourapp.com/api/v1", authHeader: "authorization", authScheme: "Bearer ", keyExample: "nl_…", labelExample: "SlideYourApp" },
  // App Store Tracker (competitor apps: charts, revenue estimates, ads, captured
  // screens). Every MCP tool is also `GET /api/v1/<tool>` with its arguments as
  // query, so base_url carries /api/v1 and the MCP endpoint (/api/mcp) is not
  // reachable through this entry. Keys come from /account/api, shown once.
  { id: "appstoretracker", label: "App Store Tracker", category: "Social / Marketing", provider: "appstoretracker", baseUrl: "https://www.appstoretracker.com/api/v1", authHeader: "authorization", authScheme: "Bearer ", keyExample: "sk_mcp_…", labelExample: "App Store Tracker API" },
  // Scraping
  { id: "evomi", label: "Evomi (Scraper API)", category: "Scraping", provider: "evomi", baseUrl: "https://scrape.evomi.com/api/v1/scraper", authHeader: "api_key", authScheme: "", authIn: "query", keyExample: { de: "Evomi api_key (Query-Param)", en: "Evomi api_key (query param)" }, labelExample: "Evomi Scraper API" },
  // Personal API Key (my.evomi.com → Settings → API) — account-level: balance,
  // credits, proxy data. NOT the scraper key. Feeds the Evomi-Credits billing card.
  { id: "evomi-public", label: "Evomi (Public API / Credits)", category: "Scraping", provider: "evomi", baseUrl: "https://api.evomi.com/public", authHeader: "x-apikey", authScheme: "", keyExample: "Personal API Key (Settings → API)", labelExample: "Evomi Public API" },
  // Mobile / Stores
  // Proxyable despite the .p8: the vault stores the key material and signs a
  // fresh ES256 JWT per request (src/lib/ascJwt.ts), because Apple accepts
  // nothing else. base_url deliberately without a version segment so both
  // `v1/apps` and the reporting endpoints are reachable through one entry.
  // The agent gateway finds this entry by provider "apple" (or ASC_VAULT_SECRET_ID
  // when more than one matches) and signs the JWT in getForProxy. The caller
  // only needs brain:read; the .p8 never goes to the agent.
  { id: "appstore", label: "App Store Connect (.p8)", category: "Mobile / Stores", provider: "apple", baseUrl: "https://api.appstoreconnect.apple.com", authHeader: "authorization", authScheme: "Bearer ", keyKind: "asc", keyExample: "-----BEGIN PRIVATE KEY----- (.p8)", labelExample: "App Store Connect API" },
  { id: "expo", label: "Expo / EAS", category: "Mobile / Stores", provider: "expo", baseUrl: "https://api.expo.dev", authHeader: "authorization", authScheme: "Bearer ", keyExample: { de: "Expo Access-Token", en: "Expo access token" }, labelExample: "Expo EAS" },
  // Sonar (trysonar.app): App Store and Google Play ASO, keyword difficulty and
  // popularity, app search and lookup, rank tracking. Paths under `api/v1`
  // (`keywords/metrics`, `apps/search`, `apps/lookup`); prepaid credits, so a
  // keyword call costs money. Key from trysonar.app/developers.
  { id: "sonar", label: "Sonar (ASO)", category: "Mobile / Stores", provider: "sonar", baseUrl: "https://trysonar.app/api/v1", authHeader: "authorization", authScheme: "Bearer ", keyExample: "aso_…", labelExample: "Sonar ASO" },
  // Superwall (paywalls and subscriptions) for OurApps LLC, Vincent's
  // organization, where OurWipe lives. The ORGANIZATION key from Settings ›
  // API Keys drives the REST API (`v2/projects`, `v2/products`,
  // `v2/entitlements`, `v2/campaigns`, `v2/paywalls`) as a Bearer token; its
  // scopes and project access are set when it is created. The public SDK key
  // belongs in the app as a build variable, not here.
  { id: "superwall", label: "Superwall (OurApps LLC)", category: "Mobile / Stores", provider: "superwall", baseUrl: "https://api.superwall.com", authHeader: "authorization", authScheme: "Bearer ", keyExample: { de: "Organisations-API-Key aus Settings › API Keys", en: "Organization API key from Settings › API Keys" }, labelExample: "Superwall OurApps LLC" },
  // Telnyx (phone numbers, SMS, calls, fax) for OurApps LLC: FaxAI and Second
  // Number. V2 API key as a Bearer token. base_url stops before the version, so
  // paths start with `v2/` (`v2/balance`, `v2/phone_numbers`,
  // `v2/messaging_profiles`). Buying numbers and sending cost real money.
  { id: "telnyx", label: "Telnyx (OurApps LLC)", category: "Infrastruktur", provider: "telnyx", baseUrl: "https://api.telnyx.com", authHeader: "authorization", authScheme: "Bearer ", keyExample: "KEY…", labelExample: "Telnyx OurApps LLC" },
  // Roblox Open Cloud: one user-owned key for every Roblox project, created on
  // create.roblox.com/dashboard/credentials with `assets` (Read + Write) and
  // `universe-places` (Write), not restricted to one game. The raw key goes on
  // `x-api-key` with no scheme. base_url without a service segment so both
  // `assets/v1/assets` (mesh and model uploads) and
  // `universes/v1/<universe>/places/<place>/versions` (place publishing) go
  // through one entry. Roblox expires a key after 60 days without use.
  { id: "roblox", label: "Roblox Open Cloud", category: "Mobile / Stores", provider: "roblox", baseUrl: "https://apis.roblox.com", authHeader: "x-api-key", authScheme: "", keyExample: { de: "API-Key aus dem Creator Dashboard, ganz einfügen", en: "API key from the Creator Dashboard, paste it whole" }, labelExample: "Roblox Open Cloud" },
  // Google Play: the Android counterpart to the .p8 above, but store-only for
  // now. The secret is the whole service-account JSON (client_email plus an RS256
  // private_key), and androidpublisher accepts no static header: the key has to
  // be swapped for an OAuth2 access token first, the way ascJwt.ts signs for
  // Apple. Until that exists, base_url stays empty so the entry cannot be
  // proxied by accident; the JSON is revealed through "Key anzeigen" and handed
  // to `eas credentials --platform android`. One key covers every app of the
  // developer account, so it is as powerful as the ASC key: it can ship releases.
  { id: "google-play", label: "Google Play (Service-Account JSON)", category: "Mobile / Stores", provider: "google", baseUrl: "", authHeader: "authorization", authScheme: "Bearer ", keyExample: { de: 'die ganze JSON-Datei aus der Cloud Console: {"type":"service_account","client_email":"…","private_key":"-----BEGIN PRIVATE KEY-----…"}', en: 'the whole JSON file from the Cloud Console: {"type":"service_account","client_email":"…","private_key":"-----BEGIN PRIVATE KEY-----…"}' }, labelExample: "Google Play Service Account" },
  // TMDB (eigene Kategorie) — v4-Token läuft als Bearer über den Proxy, der
  // v3-Key via Query-Param-Injection (?api_key=…, wie Evomi).
  { id: "tmdb-v4", label: "TMDB Read Access Token (v4, Proxy)", category: "TMDB", provider: "tmdb", baseUrl: "https://api.themoviedb.org", authHeader: "authorization", authScheme: "Bearer ", keyExample: "eyJhbGci… (v4 JWT)", labelExample: "TMDB Read Access Token (v4)" },
  { id: "tmdb-v3", label: "TMDB API Key (v3, Query-Param)", category: "TMDB", provider: "tmdb", baseUrl: "https://api.themoviedb.org", authHeader: "api_key", authScheme: "", authIn: "query", keyExample: { de: "32-stelliger Hex-Key (v3)", en: "32-character hex key (v3)" }, labelExample: "TMDB API Key (v3)" },
  // Sonstiges
  // Unsplash authenticates public requests with a "Client-ID " scheme on the
  // standard authorization header — not Bearer. The stored key is the ACCESS
  // key (the secret key is only for the OAuth user flow and must not go here).
  // Demo apps get 50 req/h, 1000 after approval; image file downloads from
  // images.unsplash.com do not count against that.
  { id: "unsplash", label: "Unsplash (Access Key)", category: "Sonstiges", provider: "unsplash", baseUrl: "https://api.unsplash.com", authHeader: "authorization", authScheme: "Client-ID ", keyExample: { de: "Access Key (43 Zeichen)", en: "Access key (43 characters)" }, labelExample: "Unsplash Access Key" },
  // Pexels sends the raw key on `authorization` with NO scheme prefix at all —
  // not Bearer, not Client-ID. base_url deliberately without a version segment
  // so both APIs are reachable through one entry: photos live under `v1/…`
  // (e.g. `v1/search?query=roadtrip`), videos under `videos/…`.
  // Limits: 200 req/h and 20'000/month; image/video file downloads don't count.
  { id: "pexels", label: "Pexels (API Key)", category: "Sonstiges", provider: "pexels", baseUrl: "https://api.pexels.com", authHeader: "authorization", authScheme: "", keyExample: { de: "56-stelliger alphanumerischer Key", en: "56-character alphanumeric key" }, labelExample: "Pexels API Key" },
  // UserJot: one workspace ("Klar Studios") with a board per app, one token for
  // all of them. Feedback > UserJot finds it by provider "userjot" (lib/userjot).
  { id: "userjot", label: "UserJot (API Token)", category: "Sonstiges", provider: "userjot", baseUrl: "https://api.userjot.com/v1", authHeader: "authorization", authScheme: "Bearer ", keyExample: { de: "API-Token aus den Workspace-Einstellungen", en: "API token from the workspace settings" }, labelExample: "UserJot Klar Studios" },
  // The project secret that signs app users into their board (automatic login,
  // /api/userjot/sign). Store-only: it is never sent anywhere, only used to sign.
  { id: "userjot-login", label: "UserJot (Login-Geheimnis)", category: "Sonstiges", provider: "userjot-login", baseUrl: "", authHeader: "authorization", authScheme: "", keyExample: { de: "Project secret aus UserJot: Settings > Login > Secrets", en: "Project secret from UserJot: Settings > Login > Secrets" }, labelExample: "UserJot Login-Geheimnis" },
  // Analytics
  // PostHog: the PERSONAL API key (phx_…) is the one that drives the private
  // REST API (projects, insights, dashboards, flags) and the MCP server. It is
  // a Bearer token. The per-project token (phc_…) is public and lives in the
  // app code, not here. base_url is the EU cloud without a version segment so
  // `api/projects/…` and `api/organizations/…` both go through one entry.
  { id: "posthog", label: "PostHog (Personal API Key)", category: "Analytics", provider: "posthog", baseUrl: "https://eu.posthog.com", authHeader: "authorization", authScheme: "Bearer ", keyExample: "phx_…", labelExample: "PostHog Personal API Key" },
  // Sentry (crash reports): a PERSONAL token (sntryu_…, User Settings › Personal
  // Tokens) with org:read, project:read, project:write, project:releases and
  // event:read drives `api/0/…` (projects, DSN keys, issues) as a Bearer token
  // and doubles as SENTRY_AUTH_TOKEN for the source-map upload in the EAS build.
  // The DSN is public and lives in the app code, not here. An organization in
  // the EU region needs https://de.sentry.io as base_url.
  { id: "sentry", label: "Sentry (Personal Token)", category: "Analytics", provider: "sentry", baseUrl: "https://sentry.io", authHeader: "authorization", authScheme: "Bearer ", keyExample: "sntryu_…", labelExample: "Sentry OurApps" },
  // Infrastruktur
  // OurApps dashboard (Postwerk, OurApps LLC): an agent key (oa_…) from Einstellungen › "Schlüssel für
  // alle Organisationen" drives its MCP server as a Bearer token. Proxy path `api/mcp`, JSON-RPC per POST;
  // `?org=<slug>` picks the organisation (without: the first). base_url stays the origin, so the path
  // never ends in a slash.
  { id: "ourapps-dashboard", label: "OurApps Dashboard (Agenten-Schlüssel)", category: "Infrastruktur", provider: "ourapps", baseUrl: "https://ourapps-dashboard.vercel.app", authHeader: "authorization", authScheme: "Bearer ", keyExample: "oa_…", labelExample: "OurApps Dashboard Agent" },
  { id: "vercel", label: "Vercel", category: "Infrastruktur", provider: "vercel", baseUrl: "https://api.vercel.com", authHeader: "authorization", authScheme: "Bearer ", keyExample: { de: "Bearer-Token …", en: "Bearer token …" }, labelExample: "Vercel Token" },
  // Scaleway: an API key is an access key (SCW…) plus a secret key (UUID). Only
  // the SECRET key authenticates, raw on `x-auth-token` with no scheme. base_url
  // without a product segment so Apple silicon (`apple-silicon/v1alpha1/…`),
  // Instances and IAM all go through one entry.
  { id: "scaleway", label: "Scaleway", category: "Infrastruktur", provider: "scaleway", baseUrl: "https://api.scaleway.com", authHeader: "x-auth-token", authScheme: "", keyExample: { de: "Secret Key (UUID), nicht der Access Key SCW…", en: "secret key (UUID), not the SCW… access key" }, labelExample: "Scaleway API Key" },
  { id: "github", label: "GitHub", category: "Infrastruktur", provider: "github", baseUrl: "https://api.github.com", authHeader: "authorization", authScheme: "Bearer ", keyExample: "ghp_… / github_pat_…", labelExample: "GitHub PAT" },
  // Nanite's GitHub App is six values: app id, slug, client id, client secret,
  // webhook secret and the private key. Six entries here would mean six chances
  // to paste one into the wrong field, so they travel as one JSON blob that
  // scripts/github-app-bundle.ps1 in the nanite repo builds and puts on the
  // clipboard. base_url stays empty: store only, revealed through "Key
  // anzeigen", never proxied. The same blob sits in Vercel as NANITE_GITHUB_APP.
  { id: "nanite-github-app", label: "Nanite – GitHub App (alle Werte)", category: "Infrastruktur", provider: "github", baseUrl: "", authHeader: "authorization", authScheme: "", keyExample: { de: '{"appId":"…","slug":"nanite","clientId":"…",…} aus github-app-bundle.ps1', en: '{"appId":"…","slug":"nanite","clientId":"…",…} from github-app-bundle.ps1' }, labelExample: "Nanite GitHub App" },
];

const SELECT_CLASS =
  "w-full px-3.5 py-3 text-sm [font-family:var(--font-body)] text-fg bg-bg border border-line-strong rounded-[var(--radius-sm)] transition-[border-color,box-shadow,background] focus:border-fg focus:bg-surface focus:outline-none focus:shadow-[0_0_0_3px_color-mix(in_oklab,var(--fg)_12%,transparent)] cursor-pointer";

// Same look as SELECT_CLASS, minus the pointer: a .p8 is a multi-line PEM and
// does not fit the single-line key input.
const TEXTAREA_CLASS =
  "w-full px-3.5 py-3 text-sm [font-family:var(--font-mono)] text-fg bg-bg border border-line-strong rounded-[var(--radius-sm)] transition-[border-color,box-shadow,background] focus:border-fg focus:bg-surface focus:outline-none focus:shadow-[0_0_0_3px_color-mix(in_oklab,var(--fg)_12%,transparent)] resize-y";

const P8_PLACEHOLDER = "-----BEGIN PRIVATE KEY-----\nMIGTAgEAMBMGByqGSM49AgEGCCqGSM49…\n-----END PRIVATE KEY-----";

// The metadata + key fields for the add form; rotate reuses only the key field.
// Picking a category narrows the provider-preset dropdown; picking a preset
// auto-fills provider + base URL + the matching auth header/scheme, and the
// placeholders switch to a fitting example.
function KeyFields({
  includeMeta,
  lang,
  asc: ascRow = false,
  optional = false,
}: {
  includeMeta: boolean;
  lang: AdminLang;
  /** Rotate mode only: the row being rotated holds ASC key material, so the
   *  form must ask for the same three parts again instead of one key. */
  asc?: boolean;
  /** Edit mode: the key may stay empty, which means "keep the stored one"
   *  (Alain, 2026-09-06: editing an entry had no way to change its key). */
  optional?: boolean;
}) {
  const t = tAdmin(lang);
  const [label, setLabel] = useState("");
  const [category, setCategory] = useState("");
  const [provider, setProvider] = useState("");
  const [baseUrl, setBaseUrl] = useState("");
  const [authHeader, setAuthHeader] = useState("authorization");
  const [authScheme, setAuthScheme] = useState("Bearer ");
  const [authIn, setAuthIn] = useState<"header" | "query">("header");
  const [presetId, setPresetId] = useState("");

  const catEx = exampleFor(category);
  const preset = PROVIDER_PRESETS.find((p) => p.id === presetId);
  // Add form: the picked preset decides. Rotate form: the row does.
  const isAsc = includeMeta ? preset?.keyKind === "asc" : ascRow;
  const keyHint = loc(preset?.keyExample ?? catEx.key, lang);
  const labelHint = loc(preset?.labelExample ?? catEx.label, lang);

  // Presets for the typed category (exact, case-insensitive). With a match the
  // dropdown lists just those; otherwise it lists all, grouped by category.
  const catKey = category.trim().toLowerCase();
  const matching = PROVIDER_PRESETS.filter((p) => p.category.toLowerCase() === catKey);
  const showGrouped = matching.length === 0;

  function pickCategory(value: string) {
    setCategory(value);
    setPresetId(""); // a new category invalidates the chosen preset
  }
  function pickPreset(id: string) {
    setPresetId(id);
    const p = PROVIDER_PRESETS.find((x) => x.id === id);
    if (!p) return;
    // Never over a label typed by hand, only over an empty one or the last preset's.
    const filled = preset?.fillLabel ? loc(preset.labelExample, lang) : "";
    if (!label.trim() || label === filled) setLabel(p.fillLabel ? loc(p.labelExample, lang) : "");
    setProvider(p.provider);
    setBaseUrl(p.baseUrl);
    setAuthHeader(p.authHeader);
    setAuthScheme(p.authScheme);
    setAuthIn(p.authIn === "query" ? "query" : "header");
    if (!category.trim()) setCategory(p.category);
  }

  return (
    <div className="grid grid-cols-2 gap-3.5">
      {includeMeta && (
        <>
          <Field
            name="label"
            label={t.fieldLabel}
            required
            placeholder={t.eg(labelHint)}
            value={label}
            onChange={(e) => setLabel(e.target.value)}
          />
          <Field
            name="category"
            label={t.fieldCategory}
            list="vault-categories"
            autoComplete="off"
            placeholder={t.fieldCategoryPlaceholder}
            value={category}
            onChange={(e) => pickCategory(e.target.value)}
          />
          <datalist id="vault-categories">
            {CATEGORY_SUGGESTIONS.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>

          {/* Provider preset — fills provider + URL + auth header/scheme. */}
          <div className="col-span-2 flex flex-col gap-1.5">
            <Label htmlFor="provider-preset">
              {t.fieldPreset} <span className="text-fg-4 font-normal">{t.fieldPresetHint}</span>
            </Label>
            <select
              id="provider-preset"
              className={SELECT_CLASS}
              value={presetId}
              onChange={(e) => pickPreset(e.target.value)}
            >
              <option value="">{category.trim() ? t.presetPickIn(category.trim()) : t.presetPickAny}</option>
              {showGrouped
                ? CATEGORY_SUGGESTIONS.map((c) => {
                    const items = PROVIDER_PRESETS.filter((p) => p.category === c);
                    if (items.length === 0) return null;
                    return (
                      <optgroup key={c} label={c}>
                        {items.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.label}
                          </option>
                        ))}
                      </optgroup>
                    );
                  })
                : matching.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
            </select>
          </div>

          <Field
            name="provider"
            label={t.fieldProvider}
            placeholder={t.eg(preset?.provider ?? catEx.provider)}
            value={provider}
            onChange={(e) => setProvider(e.target.value)}
          />
          {!isAsc && (
            <Field
              name="auth_header"
              label={authIn === "query" ? t.fieldQueryParam : t.fieldAuthHeader}
              value={authHeader}
              onChange={(e) => setAuthHeader(e.target.value)}
            />
          )}
          <Field
            name="base_url"
            label={t.fieldBaseUrl}
            type="url"
            placeholder={preset?.baseUrl || loc(catEx.baseUrl, lang)}
            value={baseUrl}
            onChange={(e) => setBaseUrl(e.target.value)}
            className="col-span-2"
          />
          {/* App Store Connect has no choice of auth routing: the proxy always
              sends the freshly signed JWT as `Authorization: Bearer …`, so
              showing these would only invite a config that silently 401s. */}
          {!isAsc && (
            <>
              <Field
                name="auth_scheme"
                label={t.fieldAuthScheme}
                placeholder="Bearer "
                value={authScheme}
                onChange={(e) => setAuthScheme(e.target.value)}
                className="col-span-2"
              />
              <div className="col-span-2 flex flex-col gap-1.5">
                <Label htmlFor="auth_in">
                  {t.fieldAuthIn}{" "}
                  <span className="text-fg-4 font-normal">
                    {t.fieldAuthInHintA}
                    <code>?api_key=</code>
                    {t.fieldAuthInHintB}
                  </span>
                </Label>
                <select
                  id="auth_in"
                  name="auth_in"
                  className={SELECT_CLASS}
                  value={authIn}
                  onChange={(e) => setAuthIn(e.target.value === "query" ? "query" : "header")}
                >
                  <option value="header">{t.optHeader}</option>
                  <option value="query">{t.optQuery}</option>
                </select>
              </div>
            </>
          )}
        </>
      )}
      {isAsc ? (
        <>
          {/* Three parts instead of one key — packed into a single encrypted
              blob by /admin/vault/save, which test-signs it before storing. */}
          <input type="hidden" name="key_kind" value="asc" />
          <Field
            name="asc_issuer_id"
            label={t.fieldAscIssuer}
            required={!optional}
            autoComplete="off"
            placeholder="00000000-1111-2222-3333-444444444444"
            style={{ fontFamily: "var(--font-mono)" }}
            className="col-span-2"
          />
          <Field
            name="asc_key_id"
            label={t.fieldAscKeyId}
            required={!optional}
            autoComplete="off"
            placeholder="ABCD1EF2GH"
            style={{ fontFamily: "var(--font-mono)" }}
            className="col-span-2"
          />
          <div className="col-span-2 flex flex-col gap-1.5">
            <Label htmlFor="asc_p8">{t.fieldAscP8}</Label>
            <textarea
              id="asc_p8"
              name="asc_p8"
              required={!optional}
              rows={5}
              spellCheck={false}
              autoComplete="off"
              className={TEXTAREA_CLASS}
              placeholder={P8_PLACEHOLDER}
            />
            <p className="text-[11px] text-fg-4">{t.ascHint}</p>
          </div>
        </>
      ) : (
        <div className="col-span-2 flex flex-col gap-1.5">
          <Label htmlFor="secret">{optional ? t.fieldSecretOptional : t.fieldSecret}</Label>
          <Input
            id="secret"
            name="secret"
            type="password"
            required={!optional}
            autoComplete="new-password"
            placeholder={includeMeta ? keyHint : optional ? t.secretPlaceholderEdit : t.secretPlaceholderRotate}
            style={{ fontFamily: "var(--font-mono)" }}
          />
          {includeMeta && (
            <p className="text-[11px] text-fg-4">
              {t.exampleFor(preset?.label || category.trim() || t.thisCategory)}{" "}
              <code className="[font-family:var(--font-mono)]">{keyHint}</code>
            </p>
          )}
        </div>
      )}
    </div>
  );
}

// Pre-filled metadata fields for the edit dialog (no key field — the stored key
// is never touched here). Uncontrolled defaults; the form is remounted per row
// (key={editRow.id}) so the defaults always reflect the row being edited.
function MetaFields({ row, lang }: { row: VaultRow; lang: AdminLang }) {
  const t = tAdmin(lang);
  return (
    <div className="grid grid-cols-2 gap-3.5">
      <Field name="label" label={t.fieldLabel} required defaultValue={row.label} />
      <Field
        name="category"
        label={t.fieldCategory}
        list="vault-categories-edit"
        autoComplete="off"
        placeholder={t.eg("Datenbank")}
        defaultValue={row.category === "Sonstiges" ? "" : row.category}
      />
      <datalist id="vault-categories-edit">
        {CATEGORY_SUGGESTIONS.map((c) => (
          <option key={c} value={c} />
        ))}
      </datalist>
      <Field name="provider" label={t.fieldProvider} defaultValue={row.provider} />
      <Field name="auth_header" label={t.fieldAuthHeader} defaultValue={row.authHeader || "authorization"} />
      <Field
        name="base_url"
        label={t.fieldBaseUrl}
        type="url"
        placeholder="https://api.example.com"
        defaultValue={row.baseUrl}
        className="col-span-2"
      />
      <Field name="auth_scheme" label={t.fieldAuthSchemeShort} defaultValue={row.authScheme || "Bearer "} className="col-span-2" />
    </div>
  );
}

export default function VaultManager({ rows, lang }: { rows: VaultRow[]; lang: AdminLang }) {
  const t = tAdmin(lang);
  const [rotateRow, setRotateRow] = useState<VaultRow | null>(null);
  const [editRow, setEditRow] = useState<VaultRow | null>(null);
  const [deleteRow, setDeleteRow] = useState<VaultRow | null>(null);
  const [revealRow, setRevealRow] = useState<VaultRow | null>(null);
  const [reveal, setReveal] = useState<{ loading: boolean; key: string | null; error: string | null }>({
    loading: false,
    key: null,
    error: null,
  });
  const [revealCopied, setRevealCopied] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  // Client-side filter over the already-loaded rows (label / provider /
  // category / base URL). Empty query shows everything.
  const q = query.trim().toLowerCase();
  const filtered = q
    ? rows.filter((r) => [r.label, r.provider, r.category, r.baseUrl].some((v) => v.toLowerCase().includes(q)))
    : rows;

  // Reveal: fetch the plaintext on demand from the click handler (not an effect),
  // and clear it the moment the dialog closes so it never lingers in memory.
  function openReveal(r: VaultRow) {
    setRevealRow(r);
    setRevealCopied(false);
    setReveal({ loading: true, key: null, error: null });
    const fd = new FormData();
    fd.set("id", r.id);
    fetch("/admin/vault/reveal", { method: "POST", body: fd })
      .then(async (res) => {
        const data = (await res.json().catch(() => ({}))) as { key?: string; error?: string };
        if (!res.ok || typeof data.key !== "string") {
          setReveal({ loading: false, key: null, error: data.error || t.revealError(res.status) });
        } else {
          setReveal({ loading: false, key: data.key, error: null });
        }
      })
      .catch(() => setReveal({ loading: false, key: null, error: t.revealNetworkError }));
  }

  function closeReveal() {
    setRevealRow(null);
    setReveal({ loading: false, key: null, error: null });
    setRevealCopied(false);
  }

  function copyProxy(r: VaultRow) {
    navigator.clipboard.writeText(r.proxy).then(
      () => {
        setCopiedId(r.id);
        setTimeout(() => setCopiedId((c) => (c === r.id ? null : c)), 1400);
      },
      () => {},
    );
  }

  function renderRow(r: VaultRow) {
    return (
      <TableRow key={r.id}>
        <TableCell>
          <div className="font-medium text-fg">{r.label}</div>
          <div className="break-all text-[11px] text-fg-4 [font-family:var(--font-mono)]">
            {r.provider}
            {r.baseUrl ? ` · ${r.baseUrl}` : ""}
          </div>
          <div className="mt-1 text-[11px] text-fg-3 lg:hidden">
            {t.colLastUsed} {r.lastUsed}
            {r.proxy ? "" : ` · ${t.storeOnly}`}
          </div>
        </TableCell>
        <TableCell className={BREIT}>
          {r.proxy ? (
            <code className="[font-family:var(--font-mono)] text-[11px] text-fg-3 break-all">{r.proxy}…</code>
          ) : (
            <span className="text-[11px] text-fg-4">{t.storeOnly}</span>
          )}
        </TableCell>
        <TableCell className={`${BREIT} text-right text-fg-3`}>{r.lastUsed}</TableCell>
        <TableCell className="text-right">
          <div className="flex items-center justify-end gap-2">
            <Button variant="pill-dark" size="sm" onClick={() => openReveal(r)}>
              <Eye /> {t.showKey}
            </Button>
            {/* modal={false}: a modal dropdown locks body pointer-events while
                open and, when an item opens a Dialog/AlertDialog, leaves
                `pointer-events: none` stuck on <body> — freezing every control
                inside that dialog (the rotate/delete buttons would not respond).
                Non-modal here avoids that; the dialogs are modal themselves. */}
            <DropdownMenu modal={false}>
              <DropdownMenuTrigger asChild>
                <Button variant="pill-dark" size="icon" aria-label={t.moreActions}>
                  <MoreHorizontal />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                {r.proxy && (
                  <DropdownMenuItem
                    onSelect={(e) => {
                      e.preventDefault();
                      copyProxy(r);
                    }}
                  >
                    <Copy /> {copiedId === r.id ? t.copied : t.copyProxy}
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem onSelect={() => setEditRow(r)}>
                  <Pencil /> {t.edit}
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => setRotateRow(r)}>
                  <RefreshCw /> {t.rotate}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem danger onSelect={() => setDeleteRow(r)}>
                  <Trash2 /> {t.delete}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </TableCell>
      </TableRow>
    );
  }

  return (
    <>
      {/* Toolbar: search + add key */}
      <div className="flex items-center justify-between gap-3 mb-3.5">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-fg-4 pointer-events-none" />
          <Input
            type="search"
            placeholder={t.searchPlaceholder}
            aria-label={t.searchAria}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="h-9 rounded-full py-0 pl-9 text-[13px]"
          />
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="pill">
              <Plus /> {t.addKey}
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{t.addTitle}</DialogTitle>
              <DialogDescription>{t.addBody}</DialogDescription>
            </DialogHeader>
            <form method="POST" action="/admin/vault/save" autoComplete="off">
              <input type="hidden" name="action" value="add" />
              <KeyFields includeMeta lang={lang} />
              <DialogFooter>
                <DialogClose asChild>
                  <Button type="button" variant="pill-dark">
                    {t.cancel}
                  </Button>
                </DialogClose>
                <Button type="submit" variant="pill">{t.addSubmit}</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {rows.length === 0 ? (
        <TextureCard className="flex flex-col items-center justify-center gap-2 text-center px-6 py-10 text-fg-3">
          <span className="klar-kachel size-10 mb-1">
            <KeyRound className="size-4" />
          </span>
          <div className="text-sm font-medium text-fg">{t.emptyTitle}</div>
          <div className="text-[13px] text-fg-3 max-w-[42ch] leading-relaxed">{t.emptyBody}</div>
        </TextureCard>
      ) : filtered.length === 0 ? (
        <TextureCard className="flex flex-col items-center justify-center gap-2 text-center px-6 py-10 text-fg-3">
          <span className="klar-kachel size-10 mb-1">
            <Search className="size-4" />
          </span>
          <div className="text-sm font-medium text-fg">{t.noHits(query.trim())}</div>
          <button type="button" onClick={() => setQuery("")} className="text-[13px] text-fg-3 underline underline-offset-2 hover:text-fg">
            {t.resetSearch}
          </button>
        </TextureCard>
      ) : (
        groupByCategory(filtered, lang).map(({ category, rows: catRows }) => (
          // Je Kategorie eine Karte; die Tabelle darin steht ohne eigenen Rahmen.
          <TextureCard key={category} className="mb-4 last:mb-0">
            <TextureCardHeader className="pb-1">
              <TextureCardTitle>
                {category}
                <span className="ml-2.5 [font-family:var(--font-mono)] text-[11.5px] font-normal text-fg-4">{catRows.length}</span>
              </TextureCardTitle>
            </TextureCardHeader>
            <Table className="rounded-none border-0 bg-transparent [&_th]:bg-transparent lg:[&_td]:align-middle">
              <TableHeader>
                <TableRow>
                  <TableHead className="lg:w-[30%]">{t.colKey}</TableHead>
                  <TableHead className={BREIT}>{t.colProxy}</TableHead>
                  <TableHead className={`${BREIT} text-right`}>{t.colLastUsed}</TableHead>
                  <TableHead className="w-px" />
                </TableRow>
              </TableHeader>
              <TableBody>{catRows.map(renderRow)}</TableBody>
            </Table>
          </TextureCard>
        ))
      )}

      {/* Rotate */}
      <Dialog open={rotateRow !== null} onOpenChange={(o) => !o && setRotateRow(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t.rotateTitle}</DialogTitle>
            <DialogDescription>{t.rotateBody(rotateRow?.label ?? "")}</DialogDescription>
          </DialogHeader>
          <form method="POST" action="/admin/vault/save" autoComplete="off">
            <input type="hidden" name="action" value="rotate" />
            <input type="hidden" name="id" value={rotateRow?.id ?? ""} />
            {/* An ASC row rotates by re-entering the three key parts. The
                upstream URL is the only ASC marker the client can see — the
                key material itself never leaves the server. */}
            <KeyFields
              includeMeta={false}
              lang={lang}
              asc={(rotateRow?.baseUrl ?? "").includes("appstoreconnect.apple.com")}
            />
            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="pill-dark">
                  {t.cancel}
                </Button>
              </DialogClose>
              <Button type="submit" variant="pill">{t.rotateSubmit}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit metadata (label / category / provider / routing) — key untouched */}
      <Dialog open={editRow !== null} onOpenChange={(o) => !o && setEditRow(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t.editTitle}</DialogTitle>
            <DialogDescription>{t.editBody(editRow?.label ?? "")}</DialogDescription>
          </DialogHeader>
          {editRow && (
            <form key={editRow.id} method="POST" action="/admin/vault/save" autoComplete="off">
              <input type="hidden" name="action" value="edit" />
              <input type="hidden" name="id" value={editRow.id} />
              <MetaFields row={editRow} lang={lang} />
              {/* The key too, optional: left empty it stays; filled it is
                  re-encrypted in place, same id, same proxy URL. */}
              <KeyFields
                includeMeta={false}
                lang={lang}
                asc={(editRow.baseUrl ?? "").includes("appstoreconnect.apple.com")}
                optional
              />
              <DialogFooter>
                <DialogClose asChild>
                  <Button type="button" variant="pill-dark">
                    {t.cancel}
                  </Button>
                </DialogClose>
                <Button type="submit" variant="pill">{t.editSubmit}</Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Reveal (read the plaintext back — admin only) */}
      <Dialog open={revealRow !== null} onOpenChange={(o) => !o && closeReveal()}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t.revealTitle(revealRow?.label ?? "")}</DialogTitle>
            <DialogDescription>{t.revealBody}</DialogDescription>
          </DialogHeader>
          {reveal.loading ? (
            <p className="text-fg-3 text-sm">{t.revealLoading}</p>
          ) : reveal.error ? (
            <p className="text-danger text-sm">{reveal.error}</p>
          ) : (
            <>
              <code className="block [font-family:var(--font-mono)] text-[13px] bg-black/40 border border-line rounded-[var(--radius-sm)] px-4 py-3.5 text-fg break-all leading-relaxed">
                {reveal.key}
              </code>
              <DialogFooter>
                <DialogClose asChild>
                  <Button type="button" variant="pill-dark">
                    {t.close}
                  </Button>
                </DialogClose>
                <Button
                  type="button"
                  variant="pill"
                  onClick={() => {
                    if (reveal.key) {
                      navigator.clipboard.writeText(reveal.key).then(
                        () => {
                          setRevealCopied(true);
                          setTimeout(() => setRevealCopied(false), 1400);
                        },
                        () => {},
                      );
                    }
                  }}
                >
                  {revealCopied ? t.copiedKey : t.copyKey}
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete confirm */}
      <AlertDialog open={deleteRow !== null} onOpenChange={(o) => !o && setDeleteRow(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t.deleteTitle}</AlertDialogTitle>
            <AlertDialogDescription>{t.deleteBody(deleteRow?.label ?? "")}</AlertDialogDescription>
          </AlertDialogHeader>
          <form method="POST" action="/admin/vault/save">
            <input type="hidden" name="action" value="delete" />
            <input type="hidden" name="id" value={deleteRow?.id ?? ""} />
            <AlertDialogFooter>
              <AlertDialogCancel asChild>
                <Button type="button" variant="pill-dark">
                  {t.cancel}
                </Button>
              </AlertDialogCancel>
              {/* NOT wrapped in AlertDialogAction: that renders a
                  DialogPrimitive.Close, so the click closes the dialog, React
                  unmounts this <form>, and the POST never leaves the browser.
                  The delete silently did nothing while the UI looked fine.
                  The rotate dialog above submits with a plain button for the
                  same reason; only Cancel belongs in AlertDialogCancel. */}
              <Button type="submit" variant="pill-dark" className="text-danger">
                {t.deleteSubmit}
              </Button>
            </AlertDialogFooter>
          </form>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
