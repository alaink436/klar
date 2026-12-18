import type { Metadata } from "next";
import JoinForm from "./JoinForm";

// Grandmode's waitlist, /grandmode: the page the first Meta ad points at, before
// the app exists (Alain, 2026-12-18). One screen, no scrolling: headline, email
// field, and the painted iPhone with big tiles as the one thing to look at.
// White with black pills like the app will be, so it does not use the Klar
// Studios frame. Objects: AI-Brain Projects/Grandmode/Content/objekte.

export const metadata: Metadata = {
  title: "Grandmode: make Mom's iPhone simple again",
  description:
    "Big buttons, only the apps she needs, and one button to reach you. Set up your parent's iPhone in 10 minutes.",
  alternates: { canonical: "/grandmode" },
};

const FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, sans-serif';

export default function Grandmode() {
  return (
    <div className="relative min-h-svh bg-white text-[#0b0b0c] antialiased" style={{ fontFamily: FONT }}>
      <p className="absolute left-6 top-6 text-[17px] font-semibold tracking-[-0.01em]">Grandmode</p>
      <main className="mx-auto grid min-h-svh max-w-[1080px] content-center items-center gap-2 px-6 pb-6 pt-16 md:grid-cols-2 md:gap-10 md:pt-6">
        <section>
          <h1 className="text-[clamp(34px,5vw,56px)] font-semibold leading-[1.04] tracking-[-0.03em]">
            Make Mom&apos;s iPhone simple again.
          </h1>
          <p className="mt-[18px] max-w-[30em] text-[19px] leading-[1.45] text-[#6b6b70]">
            Big buttons, only the apps she needs, and one button to reach you. You set it up in 10 minutes.
          </p>
          <JoinForm />
        </section>
        {/* eslint-disable @next/next/no-img-element */}
        <div className="relative order-first mx-auto aspect-square w-[70%] max-w-[300px] md:order-none md:w-full md:max-w-none" aria-hidden="true">
          <img src="/grandmode/phone.webp" alt="" width={1000} height={1000} className="absolute inset-0 size-full object-contain" />
          <img src="/grandmode/heart.webp" alt="" width={1000} height={1000} className="absolute left-[-4%] top-[6%] w-[26%]" />
          <img src="/grandmode/bell.webp" alt="" width={1000} height={1000} className="absolute right-[-2%] top-0 w-[24%]" />
          <img src="/grandmode/handset.webp" alt="" width={1000} height={1000} className="absolute bottom-[4%] right-[-4%] w-[26%]" />
        </div>
        {/* eslint-enable @next/next/no-img-element */}
      </main>
    </div>
  );
}
