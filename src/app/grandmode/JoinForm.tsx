"use client";

import { useState } from "react";

// The waitlist field of /grandmode. Posts to /api/grandmode/join.

type State = "idle" | "sending" | "sent" | "error";

export default function JoinForm() {
  const [state, setState] = useState<State>("idle");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setState("sending");
    try {
      const res = await fetch("/api/grandmode/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: f.get("email"), company: f.get("company") }),
      });
      setState(res.ok ? "sent" : "error");
    } catch {
      setState("error");
    }
  }

  if (state === "sent")
    return (
      <p className="mt-7 text-[19px] font-medium" role="status">
        You&apos;re on the list. We&apos;ll email you when it&apos;s ready.
      </p>
    );

  return (
    <>
      <form onSubmit={submit} className="mt-7 flex max-w-[440px] flex-col gap-2 sm:flex-row">
        {/* honeypot: hidden from people, bots fill it and get dropped by the route */}
        <input name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute left-[-9999px] h-0 w-0 opacity-0" />
        <input
          name="email"
          type="email"
          required
          maxLength={320}
          autoComplete="email"
          placeholder="Your email"
          aria-label="Your email"
          className="h-[52px] min-w-0 rounded-full border border-[#e7e7ea] bg-[#f4f4f5] px-5 text-[17px] outline-none placeholder:text-[#6b6b70] focus-visible:border-[#0b0b0c] sm:flex-1"
        />
        <button
          type="submit"
          disabled={state === "sending"}
          className="h-[52px] whitespace-nowrap rounded-full bg-[#0b0b0c] px-6 text-[17px] font-semibold text-white transition active:scale-[0.98] disabled:opacity-50"
        >
          {state === "sending" ? "Sending…" : "Get early access"}
        </button>
      </form>
      <p className="mt-3.5 text-[14px] text-[#6b6b70]" role={state === "error" ? "alert" : undefined}>
        {state === "error" ? "That did not work. Please try again." : "For iPhone. Launching soon."}
      </p>
    </>
  );
}
