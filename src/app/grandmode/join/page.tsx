import type { Metadata } from "next";

// /grandmode/join?c=CODE: the page behind the link a helper sends to the phone
// they want to simplify. It hands the code to the app (grandmode://join?c=CODE)
// and shows it large, in case the button does nothing because the app is not
// installed yet. The code is only used when it has the server's exact shape.
// The app is not in the App Store yet, so there is no store link here.

export const metadata: Metadata = {
  title: "Open Grandmode",
  robots: { index: false, follow: false },
};

const CODE = /^[A-HJ-NP-Z2-9]{10}$/;
const FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, sans-serif';

export default async function Join({ searchParams }: { searchParams: Promise<{ c?: string | string[] }> }) {
  const raw = (await searchParams).c;
  const code = typeof raw === "string" && CODE.test(raw.toUpperCase()) ? raw.toUpperCase() : null;

  return (
    <div className="relative min-h-svh bg-white text-[#0b0b0c] antialiased" style={{ fontFamily: FONT }}>
      <p className="absolute left-6 top-6 text-[17px] font-semibold tracking-[-0.01em]">Grandmode</p>
      <main className="mx-auto flex min-h-svh max-w-[440px] flex-col justify-center px-6 pb-6 pt-16">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/grandmode/phone.webp" alt="" width={1000} height={1000} className="mx-auto w-[52%]" />
        {code ? (
          <>
            <h1 className="mt-4 text-[34px] font-semibold leading-[1.06] tracking-[-0.03em]">Make this iPhone simple.</h1>
            <p className="mt-3 text-[19px] leading-[1.4] text-[#6b6b70]">
              Install Grandmode on this iPhone first. Then tap the button.
            </p>
            <a
              href={`grandmode://join?c=${code}`}
              className="mt-7 flex h-[58px] items-center justify-center rounded-full bg-[#0b0b0c] text-[18px] font-semibold text-white transition active:scale-[0.98]"
            >
              Open Grandmode
            </a>
            <p className="mt-6 text-[15px] text-[#6b6b70]">If the button does nothing, open Grandmode and type this code:</p>
            <p className="mt-2 select-all rounded-full bg-[#f4f4f5] py-4 text-center font-mono text-[26px] font-semibold tracking-[0.12em]">
              {code}
            </p>
          </>
        ) : (
          <>
            <h1 className="mt-4 text-[34px] font-semibold leading-[1.06] tracking-[-0.03em]">This link is not complete.</h1>
            <p className="mt-3 text-[19px] leading-[1.4] text-[#6b6b70]">
              Ask the person who sent it to send the link again from Grandmode.
            </p>
          </>
        )}
      </main>
    </div>
  );
}
