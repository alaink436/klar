// Join table from an App Store Connect app to the projects this repo knows.
//
// The bundle id is the identity. Names, slugs and env keys in this repo
// disagree with each other (MyLoo/Pocketmate, wavelength/Basalt,
// promillio/Anime Vault, Podify/Learnbound). They are annotations on a record,
// never a lookup key. Apple's bundle id, app id and name win at request time.
// A record with no bundle id is joined only when the ASC app id equals the
// Apple id written next to that app, and the result says so.
//
// sentryProject and vercelProject are null on every record: this repo does not
// name a Sentry project or a Vercel project per app. Do not fill them in.

export type LocalProject = {
  bundleId: string | null;
  appleId: string | null;
  klarSlug: string;
  /** Every name this repo uses for the same app. Current brand first. */
  names: string[];
  /** Marketing-site repo, not the app repo. */
  landingRepo: string | null;
  supabaseRef: string | null;
  /** One PostHog project (POSTHOG_PROJECT_ID). Null when this app is not in POSTHOG_APPS. */
  posthogProjectId: number | null;
  /** Value of the `app` event property. Not the display name. */
  posthogAppProperty: string | null;
  sentryProject: null;
  vercelProject: null;
  issues: string[];
};

const POSTHOG = 277077;

export const LOCAL_PROJECTS: LocalProject[] = [
  {
    bundleId: "com.myloo.app",
    appleId: "6767200261",
    klarSlug: "myloo",
    names: ["Pocketmate", "MyLoo", "Pocketmate: Couple Widget"],
    landingRepo: "myloo-web",
    supabaseRef: "jkgymggxshtsljjvketi",
    posthogProjectId: POSTHOG,
    posthogAppProperty: "myloo",
    sentryProject: null,
    vercelProject: null,
    issues: [
      "KLAR_APPS and the PostHog label say MyLoo; the privacy pages, UserJot and the PostHog app name say Pocketmate. Same bundle id and the same Apple id. The PostHog property stays myloo.",
    ],
  },
  {
    bundleId: "com.wavelenght.app",
    appleId: "6762440839",
    klarSlug: "wavelength",
    names: ["Basalt", "Basalt- Follow Through", "Wavelength", "On Wavelength"],
    landingRepo: "wavelength-web",
    supabaseRef: "yxhzwzgnbmpjztkvdudr",
    posthogProjectId: POSTHOG,
    posthogAppProperty: "basalt",
    sentryProject: null,
    vercelProject: null,
    issues: [
      "The iOS bundle id is spelled wavelenght. The Klar slug, the landing repo and the domain say wavelength; the product, UserJot and the PostHog property say basalt. Android com.basalt.app is not this bundle. content/affiliate/wavelength.json still says Basalt was not submitted and that this bundle is the old Wavelength calendar.",
    ],
  },
  {
    bundleId: "com.animevault.app",
    appleId: "6759915617",
    klarSlug: "anime-vault",
    names: ["Anime Vault"],
    landingRepo: null,
    supabaseRef: "cmhxvhmxansithjjajld",
    posthogProjectId: POSTHOG,
    posthogAppProperty: "anime-vault",
    sentryProject: null,
    vercelProject: null,
    issues: [
      "Supabase cmhxvhmxansithjjajld and the KLAR_ADMIN_APPS / RevenueCat slug promillio still carry Promillo's name. They have served Anime Vault since the project was recycled.",
    ],
  },
  {
    bundleId: "com.yarnstash.app",
    appleId: "6761712550",
    klarSlug: "yarn-stash",
    names: ["Yarn Stash", "My Yarn Stash"],
    landingRepo: "klar",
    supabaseRef: null,
    posthogProjectId: null,
    posthogAppProperty: null,
    sentryProject: null,
    vercelProject: null,
    issues: [
      "KLAR_APPS says Yarn Stash; the legal pages say My Yarn Stash. The landing lives in the klar repo. No Supabase ref and no PostHog property are recorded.",
    ],
  },
  {
    bundleId: "com.podifyapp.app",
    appleId: "6778560113",
    klarSlug: "learnbound",
    names: ["Learnbound", "Podify", "Focus Crew"],
    landingRepo: null,
    supabaseRef: "xnalthywhcbgyhawqxlh",
    posthogProjectId: null,
    posthogAppProperty: null,
    sentryProject: null,
    vercelProject: null,
    issues: [
      "The bundle id is still Podify's, and a RevenueCat project label may still say Podify. The brand is Learnbound (Focus Crew until 2026-10-08). No PostHog property is recorded.",
    ],
  },
  {
    bundleId: "com.promillo.app",
    appleId: null,
    klarSlug: "promillio",
    names: ["Promillo"],
    landingRepo: null,
    supabaseRef: null,
    posthogProjectId: null,
    posthogAppProperty: null,
    sentryProject: null,
    vercelProject: null,
    issues: [
      "Paused. Its Supabase project was recycled to Anime Vault (cmhxvhmxansithjjajld). This record has no Supabase project of its own.",
    ],
  },
  {
    bundleId: null,
    appleId: "6761271923",
    klarSlug: "kelva",
    names: ["Kelva"],
    landingRepo: "kelva-web",
    supabaseRef: "absnjkjxbxeyekmcmpof",
    posthogProjectId: POSTHOG,
    posthogAppProperty: "kelva",
    sentryProject: null,
    vercelProject: null,
    issues: ["The iOS bundle id is not written anywhere in this repo."],
  },
  {
    bundleId: null,
    appleId: "6766649400",
    klarSlug: "trubel",
    names: ["Trubel"],
    landingRepo: "trubel-web",
    supabaseRef: null,
    posthogProjectId: null,
    posthogAppProperty: null,
    sentryProject: null,
    vercelProject: null,
    issues: [
      "KLAR_APPS status is LIVE, but the app was dissolved on 2026-09-18, its Supabase project was deleted, and listed is false. The iOS bundle id is not written down.",
    ],
  },
  {
    bundleId: null,
    appleId: "6761712527",
    klarSlug: "moto",
    names: ["ThrottleUp"],
    landingRepo: null,
    supabaseRef: null,
    posthogProjectId: null,
    posthogAppProperty: null,
    sentryProject: null,
    vercelProject: null,
    issues: [
      "KLAR_APPS status is LIVE, but the iTunes lookup found it gone from the store on 2026-10-01. Supabase mpqapdnixzgolmfyckla is Cakeday, not ThrottleUp, so it is not linked here. The iOS bundle id is not written down.",
    ],
  },
];

export type AscIdentity = { id: string; name: string | null; bundleId: string | null };

export type ProjectView = {
  klarSlug: string;
  names: string[];
  landingRepo: string | null;
  supabaseRef: string | null;
  posthogProjectId: number | null;
  posthogAppProperty: string | null;
  sentryProject: null;
  vercelProject: null;
};

export type ProjectJoin = {
  status: "matched" | "mismatch" | "unknown" | "bundle_id_missing" | "not_in_account";
  asc: AscIdentity | null;
  project: ProjectView | null;
  issues: string[];
};

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "");

function view(p: LocalProject): ProjectView {
  return {
    klarSlug: p.klarSlug,
    names: p.names,
    landingRepo: p.landingRepo,
    supabaseRef: p.supabaseRef,
    posthogProjectId: p.posthogProjectId,
    posthogAppProperty: p.posthogAppProperty,
    sentryProject: null,
    vercelProject: null,
  };
}

function nameIssue(ascName: string | null, names: string[]): string | null {
  if (!ascName) return "App Store Connect returned no name.";
  const n = norm(ascName);
  const hit = names.some((name) => {
    const m = norm(name);
    return m.length > 0 && (n.includes(m) || m.includes(n));
  });
  return hit ? null : `App Store Connect calls this "${ascName}", which matches none of the names in the repo (${names.join(", ")}).`;
}

/** Pair ASC apps with local projects. Bundle id joins first. Nothing is matched by name. */
export function joinProjects(apps: AscIdentity[]): { apps: ProjectJoin[]; notInAccount: ProjectJoin[] } {
  const used = new Set<LocalProject>();
  const joined: ProjectJoin[] = [];

  for (const asc of apps) {
    const bundle = asc.bundleId?.toLowerCase() ?? "";
    const byBundle = bundle ? LOCAL_PROJECTS.find((p) => p.bundleId?.toLowerCase() === bundle) : undefined;
    if (byBundle) {
      used.add(byBundle);
      const issues = [...byBundle.issues];
      let status: ProjectJoin["status"] = "matched";
      if (byBundle.appleId && byBundle.appleId !== asc.id) {
        status = "mismatch";
        issues.push(
          `The repo's App Store URL says id ${byBundle.appleId}; App Store Connect says ${asc.id}. The bundle id was the join key.`,
        );
      }
      const name = nameIssue(asc.name, byBundle.names);
      if (name) {
        status = "mismatch";
        issues.push(name);
      }
      joined.push({ status, asc, project: view(byBundle), issues });
      continue;
    }

    const byApple = LOCAL_PROJECTS.find((p) => p.appleId === asc.id && !p.bundleId);
    if (byApple) {
      used.add(byApple);
      joined.push({
        status: "bundle_id_missing",
        asc,
        project: view(byApple),
        issues: [
          ...byApple.issues,
          "Joined on the Apple id from the repo's store URL only, not on a name. Write the bundle id from App Store Connect onto this record.",
        ],
      });
      continue;
    }

    const idConflict = LOCAL_PROJECTS.find((p) => p.appleId === asc.id && p.bundleId);
    if (idConflict) {
      used.add(idConflict);
      const reported = asc.bundleId ? `bundle ${asc.bundleId}` : "no bundle id";
      joined.push({
        status: "mismatch",
        asc,
        project: view(idConflict),
        issues: [
          ...idConflict.issues,
          `Apple id ${asc.id} is recorded for bundle ${idConflict.bundleId}, but App Store Connect reports ${reported}. Not relinked by name.`,
        ],
      });
      continue;
    }

    joined.push({
      status: "unknown",
      asc,
      project: null,
      issues: ["No repo record for this bundle id. Nothing was guessed from the name."],
    });
  }

  const notInAccount: ProjectJoin[] = [];
  for (const p of LOCAL_PROJECTS) {
    if (used.has(p)) continue;
    notInAccount.push({
      status: "not_in_account",
      asc: null,
      project: view(p),
      issues: [
        ...p.issues,
        p.bundleId
          ? `Bundle ${p.bundleId} was not in the App Store Connect list.`
          : `Apple id ${p.appleId ?? "unknown"} was not in the App Store Connect list.`,
      ],
    });
  }
  return { apps: joined, notInAccount };
}
