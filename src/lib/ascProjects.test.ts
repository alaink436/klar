import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { POSTHOG_APPS, POSTHOG_PROJECT_ID } from "./posthog";
import { joinProjects, type AscIdentity } from "./ascProjects";

const asc = (id: string, name: string | null, bundleId: string | null): AscIdentity => ({ id, name, bundleId });
const row = (apps: AscIdentity[], bundleOrId: string) =>
  joinProjects(apps).apps.find((a) => a.asc?.bundleId === bundleOrId || a.asc?.id === bundleOrId);

describe("joinProjects", () => {
  it("keeps the PostHog project id in step with the analytics module", () => {
    expect(POSTHOG_PROJECT_ID).toBe(277077);
    expect(POSTHOG_APPS.map((a) => a.slug).sort()).toEqual(["anime-vault", "basalt", "kelva", "myloo"]);
  });

  it("joins Pocketmate by bundle id even when Apple's name is not MyLoo", () => {
    const hit = row([asc("6767200261", "Pocketmate", "com.myloo.app")], "com.myloo.app");
    expect(hit?.status).toBe("matched");
    expect(hit?.project).toMatchObject({
      klarSlug: "myloo",
      supabaseRef: "jkgymggxshtsljjvketi",
      posthogAppProperty: "myloo",
      posthogProjectId: 277077,
      sentryProject: null,
      vercelProject: null,
    });
    expect(hit?.issues.join(" ")).toMatch(/MyLoo/);
    expect(hit?.issues.join(" ")).toMatch(/Pocketmate/);
  });

  it("does not give Kelva's Supabase project to an app that is only named Kelva", () => {
    const hit = row([asc("999", "Kelva", "com.example.not-kelva")], "com.example.not-kelva");
    expect(hit).toMatchObject({ status: "unknown", project: null });
    expect(hit?.issues[0]).toMatch(/Nothing was guessed from the name/);
    expect(JSON.stringify(hit)).not.toContain("absnjkjxbxeyekmcmpof");
  });

  it("joins Kelva on the Apple id and says the bundle id is missing from the repo", () => {
    const hit = row([asc("6761271923", "Kelva", "com.kelva.ios")], "6761271923");
    expect(hit?.status).toBe("bundle_id_missing");
    expect(hit?.project?.supabaseRef).toBe("absnjkjxbxeyekmcmpof");
    expect(hit?.project?.landingRepo).toBe("kelva-web");
    expect(hit?.issues.join(" ")).toMatch(/bundle id/i);
  });

  it("keeps Basalt on the misspelled bundle id and flags a disagreeing Apple id", () => {
    const ok = row([asc("6762440839", "Basalt- Follow Through", "com.wavelenght.app")], "com.wavelenght.app");
    expect(ok?.status).toBe("matched");
    expect(ok?.project).toMatchObject({ klarSlug: "wavelength", posthogAppProperty: "basalt", landingRepo: "wavelength-web" });
    expect(ok?.issues.join(" ")).toMatch(/wavelenght/);
    const bad = row([asc("111", "Basalt", "com.wavelenght.app")], "com.wavelenght.app");
    expect(bad?.status).toBe("mismatch");
    expect(bad?.project?.supabaseRef).toBe("yxhzwzgnbmpjztkvdudr");
    expect(bad?.issues.join(" ")).toMatch(/6762440839/);
  });

  it("does not treat the Android package as Basalt's iOS bundle", () => {
    const hit = row([asc("1", "Basalt", "com.basalt.app")], "com.basalt.app");
    expect(hit?.status).toBe("unknown");
    expect(hit?.project).toBeNull();
  });

  it("leaves OurWipe unknown and does not attach a Klar project", () => {
    const hit = row([asc("42", "OurWipe", "com.ourwipe.app")], "com.ourwipe.app");
    expect(hit).toMatchObject({ status: "unknown", project: null });
  });

  it("does not hand Promillo's recycled Supabase project back to Promillo", () => {
    const promo = row([asc("7", "Promillo", "com.promillo.app")], "com.promillo.app");
    expect(promo?.status).toBe("matched");
    expect(promo?.project?.supabaseRef).toBeNull();
    expect(promo?.issues.join(" ")).toMatch(/cmhxvhmxansithjjajld/);
    const anime = row([asc("6759915617", "Anime Vault", "com.animevault.app")], "com.animevault.app");
    expect(anime?.project?.supabaseRef).toBe("cmhxvhmxansithjjajld");
    expect(anime?.issues.join(" ")).toMatch(/promillio/);
  });

  it("reports a repo bundle Apple did not return", () => {
    const { notInAccount } = joinProjects([]);
    const promo = notInAccount.find((r) => r.project?.klarSlug === "promillio");
    expect(promo?.status).toBe("not_in_account");
    expect(promo?.issues.join(" ")).toMatch(/com\.promillo\.app/);
  });

  it("flags an Apple id whose bundle id is not the one the repo recorded", () => {
    const hit = row([asc("6767200261", "Pocketmate", "com.other.app")], "com.other.app");
    expect(hit?.status).toBe("mismatch");
    expect(hit?.project?.klarSlug).toBe("myloo");
    expect(hit?.issues.join(" ")).toMatch(/com\.myloo\.app/);
  });
});
