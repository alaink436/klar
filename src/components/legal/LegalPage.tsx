import Link from "next/link";

/** The frame of a legal page: the look of `src/app/basalt/privacy/page.tsx`. */
export function LegalPage({
  app,
  kind,
  asOf,
  contact,
  intro,
  children,
}: {
  app: string;
  kind: "Privacy" | "Terms of Use";
  asOf: string;
  contact: string;
  intro: React.ReactNode;
  children: React.ReactNode;
}) {
  const [first, last] = kind === "Privacy" ? ["Privacy", "Policy."] : ["Terms of", "Use."];
  return (
    <main className="min-h-screen relative z-10 px-4 sm:px-8 py-16 sm:py-24" style={{ color: "var(--fg)" }}>
      <article className="max-w-3xl mx-auto" style={{ fontFamily: "var(--font-body), system-ui, sans-serif" }}>
        <div className="label mb-3" style={{ color: "var(--fg-3)" }}>
          {app} · {kind} · as of {asOf}
        </div>
        <h1
          className="display"
          style={{ fontSize: "clamp(38px, 7vw, 72px)", marginBottom: 16, color: "var(--fg)", letterSpacing: "-0.025em" }}
        >
          {first} <span className="editorial">{last}</span>
        </h1>
        <p className="t-body-lg" style={{ color: "var(--fg-2)", marginBottom: 48 }}>
          {intro}
        </p>
        {children}
        <hr style={{ border: "none", borderTop: "1px solid var(--line)", margin: "48px 0 24px" }} />
        <p style={{ fontSize: 13, color: "var(--fg-3)", fontFamily: "var(--font-mono), monospace", letterSpacing: "0.05em" }}>
          As of {asOf} · Alain Kessler (CH sole proprietorship) · {contact} ·{" "}
          <Link href="/" className="underline">getklar.org</Link>
        </p>
      </article>
    </main>
  );
}

export function LegalSection({ n, title, children }: { n: string; title: string; children: React.ReactNode }) {
  return (
    <section style={{ marginBottom: 36 }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 14, marginBottom: 14 }}>
        <span style={{ fontFamily: "var(--font-mono), monospace", fontSize: 11, letterSpacing: "0.18em", color: "var(--fg-3)" }}>{n}</span>
        <h2 style={{ fontFamily: "var(--font-display), sans-serif", fontWeight: 700, fontSize: "clamp(22px, 3vw, 28px)", letterSpacing: "-0.02em", color: "var(--fg)", margin: 0 }}>{title}</h2>
      </div>
      <div style={{ fontSize: 15.5, lineHeight: 1.62, color: "var(--fg-2)", display: "flex", flexDirection: "column", gap: 12 }}>
        {children}
      </div>
    </section>
  );
}
