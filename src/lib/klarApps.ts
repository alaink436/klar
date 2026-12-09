// Slim metadata for the Klar apps. Single source of truth for:
//   - /admin Overview (app tiles)
//   - /admin/analytics (App-Klick-Attribution auf /i/<slug>/<CODE>)
//   - Klar Marketing page — page.tsx now READS status, release and store URL
//     from here instead of keeping its own copy. Only the marketing prose
//     (pitch, description, business model) still lives in page.tsx.
//
// Status, release and appStoreUrl are maintained HERE and nowhere else. The
// three lists used to drift apart (2026-08: the marketing page still showed
// Trubel/MyLoo/ThrottleUp as unreleased and Promillo as live) — that is what
// this consolidation prevents.
//
// Apps whose Supabase Klar Control reads user numbers from appear in
// process.env.KLAR_ADMIN_APPS via `AdminApp` (see lib/adminApps). The slugs
// here are the keys for cross-referencing.

export type KlarAppStatus = "LIVE" | "BETA" | "BUILD" | "PLAN" | "PAUSED";

export interface KlarAppMeta {
  slug: string;
  name: string;
  icon: string;
  status: KlarAppStatus;
  /** Shipped App Store version + build. Only set for apps that are LIVE. */
  release?: string;
  appStoreUrl?: string;
  /** Only for apps that are public on Google Play (measured: page answers 200, not 404). */
  playStoreUrl?: string;
  /** false = kept for data continuity, but never shown on the public site. */
  publicSite?: boolean;
  /**
   * Key into KLAR_ADMIN_APPS / KLAR_REVENUECAT_KEYS when the backend was
   * inherited from another app. Only set when it differs from `slug`: a
   * recycled Supabase project keeps its historical key everywhere (metrics
   * history, env, routes) while the brand up front is a different app.
   */
  backendSlug?: string;
  /**
   * false = the entry exists ONLY so historical rows (outreach, affiliates,
   * pageviews) still resolve to a name. It is never listed in the admin —
   * otherwise the app whose backend it handed over shows up twice.
   */
  listed?: boolean;
  /** Older names a vault label may still carry ("Revenuecat Podify" for Learnbound). */
  aliases?: string[];
}

export const KLAR_APPS: KlarAppMeta[] = [
  // Releases measured against the iTunes lookup on 2026-09-21 (store version,
  // not the repo's). -v3 = the real App Store icons, supplied 2026-08-16 and resized from the
  // 1024px originals. New filenames rather than new bytes, for the reason
  // spelled out on Anime Vault below: /public is served immutable, so replacing
  // an icon's content changes nothing for anyone who already loaded it.
  // Trubel was dissolved on 2026-09-18: its Supabase project is deleted, so
  // there is no backend left to count users or revenue from. `listed: false`
  // takes it out of every admin list, the same way as ThrottleUp below.
  // Historical rows keep resolving to the name.
  {
    slug: "trubel",
    name: "Trubel",
    icon: "/icons/trubel-v3.webp",
    status: "LIVE",
    release: "v1.0.9",
    appStoreUrl: "https://apps.apple.com/app/id6766649400",
    publicSite: true,
    listed: false,
  },
  {
    slug: "myloo",
    name: "MyLoo",
    icon: "/icons/myloo-v3.webp",
    status: "LIVE",
    release: "v1.0.10",
    appStoreUrl: "https://apps.apple.com/app/id6767200261",
    // Live on Google Play as "Pocketmate: Couple Widget" (listing read 2026-11-23).
    playStoreUrl: "https://play.google.com/store/apps/details?id=com.myloo.app",
    publicSite: true,
  },
  // Runs on promillio's old Supabase project (recycled 2026-06-30), so every
  // backend number — users, funnel, RevenueCat — is keyed `promillio`.
  {
    slug: "anime-vault",
    name: "Anime Vault",
    // -v2 is not cosmetic: Vercel serves /public with `immutable, max-age=1y`,
    // so replacing an icon's BYTES changes nothing for anyone who already
    // loaded the old one. Swapping an icon means a new filename. Hence -v3.
    icon: "/icons/animevault-v4.webp", // the "AV" store icon, pulled from the App Store 2026-11-23
    status: "LIVE",
    release: "v1.2.1",
    appStoreUrl: "https://apps.apple.com/app/id6759915617",
    playStoreUrl: "https://play.google.com/store/apps/details?id=com.animevault.app",
    publicSite: true,
    backendSlug: "promillio",
  },
  {
    slug: "yarn-stash",
    name: "Yarn Stash",
    icon: "/icons/yarnstash-v3.webp",
    status: "LIVE",
    release: "v1.0.6",
    appStoreUrl: "https://apps.apple.com/app/id6761712550",
    publicSite: true,
  },
  {
    slug: "kelva",
    name: "Kelva",
    icon: "/icons/kelva-v4.webp", // the "64" store icon since the relaunch, pulled from the App Store 2026-11-23
    status: "LIVE",
    release: "v1.4.2",
    appStoreUrl: "https://apps.apple.com/app/id6761271923",
    publicSite: true,
  },
  // ThrottleUp hat sein Supabase-Projekt am 2026-08-24 an Cakeday abgegeben,
  // derselbe Vorgang wie Promillo -> Anime Vault weiter unten. Nachgemessen im
  // Projekt mpqapdnixzgolmfyckla, nicht angenommen: das Schema heisst dort
  // `moto_archiv` (5 Tabellen), daneben liegt `cakeday` mit 29, und die
  // einzigen drei auth.users stammen alle vom 24.08. Was Klar Control unter
  // "ThrottleUp" zaehlte, waren also Cakeday-Konten.
  //
  // `listed: false` haelt den Eintrag aus jeder Admin-Liste heraus (Analytics,
  // Kacheln der Uebersicht, Schiene), laesst aber historische Zeilen aus
  // Outreach, Affiliate und Pageviews weiter einen Namen finden.
  //
  // `publicSite: false` seit 2026-10-01: die iTunes-Abfrage fuer id6761712527
  // liefert in CH, US und DE kein Ergebnis mehr, die App ist nicht mehr im
  // Store. Vorher stand hier, sie sei es noch.
  {
    slug: "moto",
    name: "ThrottleUp",
    icon: "/icons/moto-v3.webp",
    status: "LIVE",
    release: "v1.0.3 · build 14",
    appStoreUrl: "https://apps.apple.com/app/id6761712527",
    publicSite: false,
    listed: false,
  },
  // slug stays "wavelength": it is the key into the affiliate schema, the
  // Supabase project and referrals.app. Only the display name changed.
  //
  // LIVE since 2026-08-13. This entry read BUILD ("Basalt has not been
  // submitted yet") until 2026-08-20, which was wrong by a week and made the
  // marketing page understate a shipped app. Measured, not assumed: the iTunes
  // lookup for id6762440839 returns "Basalt- Follow Through", version 2.0.0,
  // currentVersionReleaseDate 2026-08-13. The repo is already on 2.1.0 build
  // 14, so `release` carries the STORE version, not the local one.
  {
    slug: "wavelength",
    name: "Basalt",
    // The slug stays historical, the icon does not: this is Basalt's own.
    icon: "/icons/basalt-v4.webp", // store icon, iTunes artworkUrl512, 2026-12-08
    status: "LIVE",
    release: "v2.3.0",
    appStoreUrl: "https://apps.apple.com/app/id6762440839",
    // Play lists Basalt as com.basalt.app (public since 2026-10-12), not under
    // the com.wavelenght.app that app.json still carries.
    playStoreUrl: "https://play.google.com/store/apps/details?id=com.basalt.app",
    publicSite: true,
  },
  // Promillo was paused 2026-06-30 and its Supabase project was recycled for
  // Anime Vault. The slug is kept so historical affiliate, outreach and
  // analytics rows still resolve to a name — but `listed: false` keeps it out
  // of every admin list, because Anime Vault now speaks for that backend and
  // showing both put two Anime-Vault rows next to each other.
  {
    slug: "promillio",
    name: "Promillo",
    // Promillo is retired, and its app icon went with the rest of the old
    // artwork. The entry survives only so historical rows resolve to a name,
    // and nothing renders this field for an unlisted app, but the type wants
    // one: the studio mark stands in.
    icon: "/logo/klar-symbol.png",
    status: "PAUSED",
    publicSite: false,
    listed: false,
  },
  // Learnbound (repo Podify, formerly Focus Crew) since 2026-10-21: users from
  // its Supabase, revenue from the RevenueCat project that is still called
  // "Podify". Out on both stores, measured 2026-11-04 (iTunes lookup 1.2.0 in
  // CH, US, DE, GB; Play page 200). Last in the list so every other app keeps
  // its chart colour.
  {
    slug: "learnbound",
    name: "Learnbound",
    icon: "/icons/learnbound-v3.webp",
    status: "LIVE",
    release: "v1.2.0",
    appStoreUrl: "https://apps.apple.com/app/id6778560113",
    playStoreUrl: "https://play.google.com/store/apps/details?id=com.podifyapp.app",
    publicSite: false,
    aliases: ["Podify"],
  },
];

/** Apps shown on the public marketing site, in display order. */
export const PUBLIC_APPS: KlarAppMeta[] = KLAR_APPS.filter((a) => a.publicSite);

/**
 * The roster the admin shows: one row per app that still stands for itself.
 * Use this for every list/table/nav; use KLAR_APPS only to resolve a slug that
 * came out of the database.
 */
export const LISTED_APPS: KlarAppMeta[] = KLAR_APPS.filter((a) => a.listed !== false);

/** Which KLAR_ADMIN_APPS / KLAR_REVENUECAT_KEYS entry feeds this app. */
export function appBackendKey(app: Pick<KlarAppMeta, "slug" | "backendSlug">): string {
  return app.backendSlug ?? app.slug;
}

/**
 * Same question, but answered against the keys that actually exist (an env
 * map, a Set of configured slugs). The env vars are hand-edited, so a recycled
 * backend may sit under the historical key OR have been renamed to the brand
 * slug at some point. Try the historical key, then the brand slug, and fall
 * back to the historical one so the caller always gets a stable string —
 * whichever way the env reads, the app is listed exactly once.
 */
export function resolveBackendKey(
  app: Pick<KlarAppMeta, "slug" | "backendSlug">,
  known: { has(key: string): boolean },
): string {
  const historical = appBackendKey(app);
  if (known.has(historical)) return historical;
  if (known.has(app.slug)) return app.slug;
  return historical;
}

export function findKlarApp(slug: string): KlarAppMeta | undefined {
  return KLAR_APPS.find((a) => a.slug === slug);
}
