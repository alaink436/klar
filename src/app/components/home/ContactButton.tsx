"use client";

import { useRef, useState } from "react";
import { field, label } from "./formStyles";

// The header's "Contact" pill and its window (Alain, 2026-12-18: "ein Contact Fenster,
// wo mir Leute ne Mail schreiben können"). A native <dialog>, so focus, Escape and the
// backdrop come from the browser, and it stays inside .home where the colour tokens
// live. Posts to /api/inquiry as type "consulting" like /consult's ProjectForm: the
// message lands in Klar Control > Inbox and sends Alain's notification mail, so no
// address of his stands on the page.

type State = "idle" | "sending" | "sent" | "error";

export default function ContactButton({ className }: { className: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [state, setState] = useState<State>("idle");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setState("sending");
    try {
      const res = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "consulting",
          name: f.get("name"),
          email: f.get("email"),
          project: "Contact form on getklar.org",
          brief: f.get("message"),
          company: f.get("company"),
        }),
      });
      setState(res.ok ? "sent" : "error");
    } catch {
      setState("error");
    }
  }

  return (
    <>
      <button type="button" className={className} onClick={() => dialog.current?.showModal()}>
        Contact
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="contact-title"
        onClick={(e) => e.target === dialog.current && dialog.current.close()}
        className="m-auto w-[min(92vw,460px)] whitespace-normal rounded-[28px] border border-white/80 bg-[var(--paper)] p-0 text-left text-[var(--ink)] shadow-[0_40px_90px_-45px_rgba(0,0,0,0.45)] backdrop:bg-black/35 backdrop:backdrop-blur-sm"
      >
        <div className="p-6 sm:p-8">
          <div className="flex items-center justify-between gap-4">
            <h2 id="contact-title" className="text-[26px] font-medium leading-none tracking-[-0.04em]">Write me</h2>
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              className="inline-flex h-11 items-center rounded-full px-4 text-[14px] font-medium text-[var(--ink-2)] transition hover:bg-black/5"
            >
              Close
            </button>
          </div>
          {state === "sent" ? (
            <p className="mt-5 text-[16px] leading-relaxed text-[var(--ink-2)]" role="status">
              Thanks, I got it. I read every message myself and answer by email.
            </p>
          ) : (
            <form onSubmit={submit} className="mt-5 grid gap-4">
              <div>
                <label htmlFor="ct-name" className={label}>Your name</label>
                <input id="ct-name" name="name" required maxLength={200} autoComplete="name" className={field} />
              </div>
              <div>
                <label htmlFor="ct-email" className={label}>Email</label>
                <input id="ct-email" name="email" type="email" required maxLength={320} autoComplete="email" className={field} />
              </div>
              <div>
                <label htmlFor="ct-message" className={label}>Message</label>
                <textarea id="ct-message" name="message" required rows={4} maxLength={6000} className={`${field} h-auto py-3`} />
              </div>
              {/* honeypot: hidden from people, bots fill it and get dropped by /api/inquiry */}
              <input name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute left-[-9999px] h-0 w-0 opacity-0" />
              <button
                type="submit"
                disabled={state === "sending"}
                className="inline-flex h-12 items-center justify-center rounded-full bg-[var(--ink)] px-7 text-[15px] font-medium tracking-[-0.01em] text-[var(--paper)] transition hover:opacity-85 disabled:opacity-50"
              >
                {state === "sending" ? "Sending…" : "Send"}
              </button>
              {state === "error" && (
                <p className="text-[14px] text-[var(--ink-2)]" role="alert">
                  That did not go through. Please try again.
                </p>
              )}
            </form>
          )}
        </div>
      </dialog>
    </>
  );
}
