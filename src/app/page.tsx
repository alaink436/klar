import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { findKlarApp } from "@/lib/klarApps";
import { AppleSvg, PlaySvg } from "./components/StoreBadges";
import Site, { SUPPORT_EMAIL } from "./components/home/Site";

// getklar.org's front page: the apps and nothing else (Alain, 2026-12-18: "keine
// consults", "einfach die Apps", "nicht mehr so lange scrollen"). One line of
// heading, then all six apps as cards that fit one desktop screen. Contact is the
// pill in the header (components/home/ContactButton). From 2026-11-23 the page
// led with consults, a 3D title, a phone stage and a film carousel; /consult
// still exists but is no longer linked from here.
//
// Names and lines follow the App Store listings as of 2026-10-01. Icon and
// store link come from lib/klarApps, so an icon swap there reaches this page.

export const metadata: Metadata = {
  title: "Klar Studios",
  description:
    "Six apps by Klar Studios, built by one person: Basalt, Kelva, Pocketmate, Learnbound, My Yarn Stash and Anime Vault. Made in Switzerland.",
  alternates: { canonical: "/" },
};


type App = {
  id: string;
  name: string;
  kind: string;
  line: string;
  icon: string;
  href: string;
  play?: string;
  soon: boolean;
  users: string;
};

function fromRegistry(slug: string) {
  const app = findKlarApp(slug)!;
  return { icon: app.icon, href: app.appStoreUrl!, play: app.playStoreUrl, soon: false };
}

// Order and the two not to promote: Alain, 2026-10-14.
// `users`: signed-up users from klar_app_stats() in each app's database, rounded
// down, measured 2026-11-23 (Basalt 903, Anime Vault 248, Pocketmate 186, Kelva 133,
// My Yarn Stash 114, Learnbound 30). Below 100 it reads "Under 100 users" (Alain:
// "bei den Apps welche noch nicht so klappen einfach ein unter 100").
const APPS: App[] = [
  { id: "basalt", name: "Basalt", kind: "Weekly habits", line: "Write down what you want to follow through on, then tick it off on the home screen.", ...fromRegistry("wavelength"), users: "900+ users" },
  { id: "kelva", name: "Kelva", kind: "64-day grid", line: "One goal, 64 small steps, one a day. Bring your girls.", ...fromRegistry("kelva"), users: "130+ users" },
  { id: "pocketmate", name: "Pocketmate", kind: "Couple widget", line: "A home-screen widget for two people who like each other.", ...fromRegistry("myloo"), users: "180+ users" },
  { id: "learnbound", name: "Learnbound", kind: "Put your phone in the box", line: "Set a box on your desk and put your phone in. Only the time it stays there counts as study time.", ...fromRegistry("learnbound"), icon: "/learnbound/icon-v2.webp", users: "Under 100 users" },
  { id: "yarnstash", name: "My Yarn Stash", kind: "Row counter", line: "A row counter built for the moment your hands are full.", ...fromRegistry("yarn-stash"), users: "110+ users" },
  { id: "animevault", name: "Anime Vault", kind: "Tracker & list", line: "Talk about anime, keep your list and never miss an episode.", ...fromRegistry("anime-vault"), users: "240+ users" },
];

// Up for sale (Alain, 2026-11-04: "available to be bought"): a label on the card
// that opens a mail for an offer.
const FOR_SALE = new Set(["yarnstash", "animevault"]);
const offerMail = (app: App) => `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(`Offer for ${app.name}`)}`;

function StoreButton({ app }: { app: App }) {
  if (app.soon) {
    return (
      <Link
        href={app.href}
        className="inline-flex h-10 items-center rounded-full border border-[var(--ink)] px-4 text-[13.5px] font-medium tracking-[-0.01em] transition hover:bg-[var(--ink)] hover:text-[var(--paper)]"
      >
        Coming soon
      </Link>
    );
  }
  return (
    <div className="flex flex-wrap gap-2">
      <a
        href={app.href}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex h-10 items-center gap-2 rounded-full bg-[var(--ink)] px-4 text-[13.5px] font-medium tracking-[-0.01em] text-[var(--paper)] shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] transition hover:opacity-85"
      >
        <AppleSvg size={14} />
        App Store
      </a>
      {app.play && (
        <a
          href={app.play}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-10 items-center gap-2 rounded-full border border-white/70 bg-white/50 px-4 text-[13.5px] font-medium tracking-[-0.01em] shadow-[0_8px_24px_-14px_rgba(0,0,0,0.3),inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-xl transition hover:bg-white/80"
        >
          <PlaySvg size={14} />
          Google Play
        </a>
      )}
    </div>
  );
}

function AppCard({ app }: { app: App }) {
  return (
    <li
      id={app.id}
      className="flex scroll-mt-24 flex-col rounded-[28px] border border-white/70 bg-white/45 p-5 shadow-[0_30px_60px_-40px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-xl"
    >
      <div className="flex items-center gap-4">
        <Image
          src={app.icon}
          alt=""
          width={56}
          height={56}
          className="size-14 shrink-0 rounded-[22.5%] shadow-[0_10px_24px_-12px_rgba(0,0,0,0.35)]"
        />
        <div className="min-w-0">
          <h2 className="text-[22px] font-medium leading-tight tracking-[-0.035em]">{app.name}</h2>
          <p className="mt-0.5 text-[13px] font-medium tracking-[-0.005em] text-[var(--ink-3)]">
            {app.kind} · {app.play ? "iPhone & Android" : "iPhone"} · {app.users}
          </p>
        </div>
      </div>
      <p className="mt-4 text-[15px] leading-[1.35] tracking-[-0.01em] text-[var(--ink-2)]">{app.line}</p>
      <div className="mt-auto flex flex-wrap items-center gap-2 pt-5">
        <StoreButton app={app} />
        {FOR_SALE.has(app.id) && (
          <a
            href={offerMail(app)}
            className="inline-flex h-10 items-center rounded-full border border-[var(--ink)] px-4 text-[13px] font-medium tracking-[-0.01em] transition hover:bg-[var(--ink)] hover:text-[var(--paper)]"
          >
            Available to be bought
          </a>
        )}
      </div>
    </li>
  );
}

export default function Home() {
  return (
    <Site>
      <main className="relative overflow-hidden">
        <div className="home-grid absolute inset-0" aria-hidden="true" />
        <div className="home-glow absolute inset-0" aria-hidden="true" />
        <div className="relative mx-auto max-w-[1180px] px-5 pb-16 pt-28 sm:px-8 sm:pt-32">
          <p className="text-[13px] font-medium tracking-[-0.005em] text-[var(--ink-3)]">Made in Switzerland</p>
          <h1 className="mt-3 text-[clamp(40px,6vw,72px)] font-medium leading-[0.95] tracking-[-0.055em]">Klar Studios.</h1>
          {/* 1,600+ is the sum of the users in APPS. */}
          <p className="mt-4 text-[clamp(16px,1.5vw,19px)] tracking-[-0.015em] text-[var(--ink-2)]">
            Six apps, 1,600+ users, built by one person.
          </p>
          <ul id="apps" aria-label="The apps" className="mt-10 grid scroll-mt-24 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {APPS.map((app) => (
              <AppCard key={app.id} app={app} />
            ))}
          </ul>
        </div>
      </main>
    </Site>
  );
}
