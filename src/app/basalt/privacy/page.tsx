// Privacy Policy for Basalt - Follow Through (iOS com.wavelenght.app,
// Android com.basalt.app).
//
// 2026-09-23: corrected for Android. The page said "no location data", "no push
// token" and "anonymous install signal, not linked to your account", and knew
// blocking only as Screen Time. The Android build stores the position of a place
// you bind a routine to, stores a push token for pacts, sends screen views to
// PostHog identified by account ID, and blocks via usage access plus overlay.
//
// 2026-09-27: the purchase flow now reports its steps to PostHog (iap_* events:
// store connection and plans at every start, paywall shown, purchase or restore
// started, product and price, result, error code, sandbox). Listed under usage
// statistics. "Purchase status" no longer says "only": the app forwards more
// from the payment side than the entitlement (codes, prices, sandbox flag).
//
// 2026-10-01: usage counts without content (routine_created/_deleted,
// checkin_logged, push_token, push_ask, onboarding_resumed, the paywall's
// entry point). The push token paragraph said "if you make a pact", but the
// app stores one for anyone who allows notifications (reminders since
// 2026-09-24); corrected. Goes live together with the app OTA that sends them.
//
// 2026-11-12: crash reports (Unhook#104, @sentry/react-native to our own
// GlitchTip on the Hetzner VPS, glitchtip.getklar.org). The event carries the
// error, stack, device model, OS and app version, update channel, and screen
// names and server paths as breadcrumbs. No account, no PII (sendDefaultPii
// false); console breadcrumbs dropped, query strings cut from request paths.
// Goes live before the first build that carries the SDK.
//
// 2026-11-25: #104 never shipped. Crash reports now go to PostHog error
// tracking (Unhook#106, EU cloud) instead of GlitchTip: same PostHog client as
// the usage statistics, so after sign-in a report is linked to the account ID
// like every other event. Error, stack, device model, OS and app version.
//
// Linked from App Store Connect (App Privacy + App Information) and from the
// in-app Settings. Kept in sync with what the app actually does, which for this
// app is more than the usual: Supabase auth, the routines you write and the
// days you tick off, Screen Time enforcement, a read-only share, local
// notifications, an optional calendar export, the camera for invite codes,
// and crash reports to PostHog.
//
// One of those needs saying out loud because a reviewer will look for it:
//   - Screen Time. The app never learns WHICH apps you picked. The selection is
//     an opaque Apple token stored on the device; we record only that something
//     is shut.
//
// 2026-12-25: checked against the app (Unhook `claude/meta-capi`, 2.7.1 plus Meta).
// New: Meta (installs and opens from the SDK, trials and purchases through
// RevenueCat, no prompt, no IDFA), Detour, guest accounts, invite links and free
// months, Google sign-in, UserJot, reminders from our server (push-engine), the
// automatic tick by place, time zone and language, setup answers, the widget.
// Gone: the clipboard read (out of the app since 2026-08-24).
// Sharing a routine and pacts are hidden since 2.6.6 (`lib/retired.ts`), but rows
// from before still exist, so they stay described.
// ⚠️ Must be live before the first build with Meta reaches the store.
//
// Structure mirrors src/app/promillo/privacy/page.tsx.

import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Basalt Privacy Policy · Klar",
  description:
    "How Basalt - Follow Through handles your data. No ads in the app, no selling of data. What we store, what stays on your phone, and which services we use.",
  robots: { index: true, follow: true },
};

const AS_OF = "31 December 2026";
const CONTACT = "support@getklar.org";

export default function BasaltPrivacyPage() {
  return (
    <main className="min-h-screen relative z-10 px-4 sm:px-8 py-16 sm:py-24" style={{ color: "var(--fg)" }}>
      <article className="max-w-3xl mx-auto" style={{ fontFamily: "var(--font-body), system-ui, sans-serif" }}>
        <div className="label mb-3" style={{ color: "var(--fg-3)" }}>
          Basalt · Privacy · as of {AS_OF}
        </div>

        <h1
          className="display"
          style={{ fontSize: "clamp(38px, 7vw, 72px)", marginBottom: 16, color: "var(--fg)", letterSpacing: "-0.025em" }}
        >
          Privacy <span className="editorial">Policy.</span>
        </h1>

        <p className="t-body-lg" style={{ color: "var(--fg-2)", marginBottom: 12 }}>
          Basalt helps you keep up a routine. It is a habit app with a home
          screen widget, not a social network. There are no ads in the app, and we never sell your data.
        </p>
        <p className="t-body-lg" style={{ color: "var(--fg-3)", marginBottom: 48, fontSize: 14, lineHeight: 1.55 }}>
          This policy explains what we collect, why, and the choices you have.
        </p>

        <Section n="01" title="Who is responsible">
          <p>
            The controller for this app is <b>Alain Kessler</b>, a sole
            proprietorship registered in Switzerland, operating under the brand{" "}
            <i>Klar</i>. For any privacy question or request, contact{" "}
            <a href={`mailto:${CONTACT}`} className="underline">{CONTACT}</a>.
          </p>
        </Section>

        <Section n="02" title="What we collect">
          <p>
            <b>Account data.</b>{" "}We store your email address to sign you in and to keep your routines across devices. You can sign in with Apple, with Google or with an email address; from Apple and Google we get an identifier and the email address, and with Apple you may use the private relay email. A display name and a small emoji are optional and set by you. We also store your language and time zone, so reminders come in your language and at your time.
          </p>
          <p>
            <b>Without an account.</b>{" "}If you tap &quot;not now&quot;, the app creates a guest account without a name or an email address, so your routines are stored all the same. A guest account that is not used for 90 days is deleted.
          </p>
          <p>
            <b>Your routines.</b>{" "}The name you type, how often a week you want to
            do it, whether it has an end date, and the days you tick off. The
            name is free text you write yourself; it is stored as you typed it,
            so write it however you like.
          </p>
          <p>
            <b>Sharing and pacts, from earlier versions.</b>{" "}Earlier versions let one person follow a routine, or two people keep one together as a pact. The app no longer offers either. If you still have one, the other person sees that routine&apos;s name, the days you ticked off and your display name, in a pact also whether the lock is on, and nothing else: not your other routines, not your email.
          </p>
          <p>
            <b>The ranking.</b>{" "}In versions released after 2.7.1, the towers show how many days people have ticked off, as a list of places. We count the days across all your routines for it, and everybody who uses Basalt can see that number and its place in the list. Your name, your email address and your routines are never part of it.
          </p>
          <p>
            <b>Your invite link.</b>{" "}You can invite friends with a link that belongs to your account. When somebody new comes to Basalt through it, we store whose link it was, when they joined and when they ticked off their first day. You see only how many there are, never who. If invited friends earn you a free month, we store that and the code for it. The entry stays if the invited person deletes their account.
          </p>
          <p>
            <b>Coming in through a link.</b>{" "}If you came through a link, from a friend, from somebody who recommends the app or from an ad, the service Detour matches the tap on that link to the first start of the app, using technical details of your device and connection. The app does not read your clipboard. For a recommendation we store with your account whose link it was, and pass that name on to PostHog and RevenueCat.
          </p>
          <p>
            <b>Events, if you join one.</b>{" "}For an official Basalt event we store the nickname and flag you choose and how far you got. Other participants see these.
          </p>
          <p>
            <b>Wish board.</b>{" "}The wish board runs on UserJot. If you open it with an account, you are signed in there with your account ID and your display name, never with your email address. What you post there is visible to other people.
          </p>
          <p>
            <b>Purchase status.</b>{" "}Purchases are processed by Apple or Google,
            and we never receive your card or payment details. Our subscription
            provider RevenueCat, which knows your account ID, tells the app
            whether your subscription is active. What the app records about a
            purchase is listed under usage statistics below.
          </p>
          <p>
            <b>Places, if you bind a routine to one.</b>{" "}When you set a place for a routine, we store its position and radius with that routine, so the check-in can tell whether you are there. When you tick the routine off, your phone measures where it is and compares that with the place itself; that measurement is not sent to us. On iPhone you can also let a routine tick itself off by place. For that the app asks for location access in the background: iOS tells it when the phone enters and leaves that one place, and all of that stays on the phone. We only receive that the day was ticked off. Without a place, the app never asks for your location.
          </p>
          <p>
            <b>Notifications.</b>{" "}If you allow notifications, your phone gets a push token that we store with your account. With it our server sends you reminders at the time you set, a note when a streak is at stake or after some quiet days, and news about friends you invited. For this we also store which kinds you switched on and which were sent. The token is deleted when you sign out or delete your account.
          </p>
          <p>
            <b>Usage statistics.</b>{" "}The app reports which screens are opened, when
            it is started and closed, the steps of the first-run setup with the answers you pick there (for example which suggested routine and how many days a week; a routine you wrote yourself is reported only as &quot;own&quot;), and the steps of a purchase, to our analytics provider PostHog in the European
            Union. For a purchase these are: that the paywall was shown and
            whether the plans loaded, that you started a purchase or a restore,
            which product at which displayed price (and introductory price), and
            how it ended (completed, cancelled, pending, failed, or nothing to
            restore). At every start the app also reports whether the connection
            to the store worked and which plans loaded, and, if linking your
            account to RevenueCat or reading your subscription status fails, that
            it failed. If something goes wrong, the event carries the technical
            error code and message from Apple or RevenueCat. We also record
            whether a purchase was a test purchase and whether you were signed in
            at the time, and from where the paywall was opened (for example
            from adding a routine). The app also counts what you do with it,
            without any content: that a routine was created or deleted, with
            its kind and how often it repeats; that a day was ticked off, and
            whether it was today or an earlier day; whether notifications are
            allowed and what you answered when the app asked; whether a first-run setup was resumed after the app was closed; that a lock was switched on and how many apps it holds, never which; which kind of widget is on your home or lock screen; and whether you shared or opened an invite link. After you sign
            in, these events are linked to your account ID, never to your name or
            email. They contain no routine names, no places, no information about
            which apps you shut, and no card or payment details.
          </p>
          <p>
            <b>Crash reports.</b>{" "}If the app crashes or a screen fails, a
            technical report goes to PostHog, the same analytics provider in the
            European Union. It holds the error and where in the code it
            happened, the device model, and the system and app version. Like the
            usage statistics, after you sign in it is linked to your account ID,
            never to your name or email, and it contains no routine names, no
            places and nothing about which apps you shut. We use it only to find
            and fix bugs, never for advertising or profiles.
          </p>
          <p>
            <b>Our ads on Instagram and Facebook.</b>{" "}We advertise Basalt on Instagram and Facebook and want to see which ads work. In versions released after 2.7.1, the app on iPhone therefore contains software by Meta that reports three things: that the app was installed, that it was opened, and that a trial or a subscription started, with the price and the currency. RevenueCat can also report to Meta that a trial or a subscription started, that a trial turned into a subscription, or that a subscription renewed, with the product, the price and the currency. So that Meta can match these reports to an ad, they carry a random identifier Meta&apos;s software creates on your device, the identifier Apple gives your device for our apps, your IP address, and technical details such as the device model, the system and the app version. The app does not read your device&apos;s advertising identifier, and Meta receives neither your name nor your email address, no routines, no places and nothing about which apps you shut. On Android nothing goes to Meta.
          </p>
        </Section>

        <Section n="03" title="What stays on your phone">
          <p>
            <b>Which apps you shut.</b>{" "}This is the important one. On iPhone,
            blocking runs on Apple&apos;s Screen Time framework, and the selection
            you make is an opaque token that Apple keeps on the device. On
            Android, the app needs usage access to see which app is in front and
            permission to draw over other apps to cover it; the list of apps you
            picked is stored on the phone only. On both, Basalt never learns
            which apps or websites you chose. What we store is only that
            something is shut, and whether the web filter is on, never what is
            behind it.
          </p>
          <p>
            <b>The camera.</b>{" "}Used to read an invite code off another screen,
            and, if you choose, to take a photo that stands in for a place when
            the phone cannot tell where it is. That photo is shown to you once
            and then dropped. Nothing is recorded, nothing is uploaded, and no
            image ever leaves the device.
          </p>
          <p>
            <b>Your calendar.</b>{" "}If you export a plan, the app writes sessions
            into a calendar named &ldquo;Basalt&rdquo; that belongs to you. We do
            not read your other calendars or events.
          </p>
          <p>
            <b>Appearance and layout.</b>{" "}Your light/dark choice and how you
            arranged the widget are kept on the device.
          </p>
        </Section>

        <Section n="04" title="What we do not do">
          <p>
            No ads in the app, and no access to your device&apos;s advertising identifier. What we report to Meta to measure our own ads is described above. No location history: the only position we keep is a place you set yourself. No access to your
            contacts, your photo library or your microphone. No feed, no public
            profiles, and nothing with your name on it is visible to others unless you share a routine, join an event or post on the wish board; the ranking shows only a number of days, without a name. We do not sell or rent personal
            data to anyone.
          </p>
        </Section>

        <Section n="05" title="Why we process this data">
          <p>
            To provide the app and your account, to keep your routines and your
            history, to unlock and restore the paid features, to understand
            how the app is used, including where a purchase fails, to fix crashes, and to measure which of our ads work. Legal bases under the GDPR are the performance of our
            contract with you (Art. 6 para. 1 lit. b) and our
            legitimate interest in basic usage statistics, in keeping the app working and in measuring our own advertising (Art. 6 para. 1 lit. f). The Swiss Data Protection Act (DSG) applies
            in parallel.
          </p>
        </Section>

        <Section n="06" title="Service providers">
          <p>
            We use a small set of processors, each only to run the service:
          </p>
          <p>
            <b>Apple</b>{" "}for Sign in with Apple, for Screen Time, and for payments
            on iPhone. <b>Google</b>{" "}for sign-in if you choose it, for payments on Android and for delivering notifications there. <b>Expo</b>{" "}for delivering notifications and app updates. <b>PostHog</b>{" "}for usage statistics and crash
            reports, located in the European Union. <b>Supabase</b>{" "}for account authentication and database
            hosting, located in the European Union. <b>RevenueCat</b>{" "}for managing subscriptions and for reporting trials and purchases to Meta. <b>Detour</b>{" "}for links that survive the installation. <b>UserJot</b>{" "}for the wish board. <b>Meta</b>{" "}for measuring our own ads. Meta may process what it receives outside Switzerland and the EU, including in the USA, and under its own privacy policy.
          </p>
        </Section>

        <Section n="07" title="Where data is stored and how long">
          <p>
            Account data and your routines are stored on Supabase servers in the
            European Union (Ireland region). We keep them for as long as your
            account exists. You can delete your account at any time in the app
            under Settings; that removes your account, your routines, every day
            you have ticked off, the places you set, and any share you had set up.
            Usage statistics and crash reports that were already sent stay with
            PostHog, linked only to the account ID of an account that no longer exists. Reports that already went to Meta are kept by Meta under its own rules.
          </p>
        </Section>

        <Section n="08" title="Your rights">
          <p>
            You have the right to access, correct, delete and export your
            personal data, and to object to or restrict its processing. The
            fastest way to delete everything is the in-app account deletion. For
            any other request, write to{" "}
            <a href={`mailto:${CONTACT}`} className="underline">{CONTACT}</a>. You
            also have the right to lodge a complaint with a data protection
            authority.
          </p>
        </Section>

        <Section n="09" title="Children">
          <p>
            Basalt is intended for a general audience and is not directed to
            children. We do not knowingly collect personal data from children
            under 13, or under 16 in the European Union. If you believe a child
            has provided us with personal data, contact us and we will delete it.
          </p>
        </Section>

        <Section n="10" title="Changes to this policy">
          <p>
            We may update this policy as the app evolves. The current version is
            always available at this page, with the date shown below. Material
            changes will be reflected here before they take effect.
          </p>
        </Section>

        <hr style={{ borderColor: "var(--line)", margin: "48px 0 24px", borderTop: "1px solid", borderBottom: "none", borderLeft: "none", borderRight: "none" }} />

        <p style={{ fontSize: 13, color: "var(--fg-3)", fontFamily: "var(--font-mono), monospace", letterSpacing: "0.05em" }}>
          As of {AS_OF} · Controller Alain Kessler (CH sole proprietorship) · {CONTACT} ·{" "}
          <Link href="/" className="underline">getklar.org</Link>
        </p>
      </article>
    </main>
  );
}

function Section({ n, title, children }: { n: string; title: string; children: React.ReactNode }) {
  return (
    <section style={{ marginBottom: 36 }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 14, marginBottom: 14 }}>
        <span style={{ fontFamily: "var(--font-mono), monospace", fontSize: 11, letterSpacing: "0.18em", textTransform: "uppercase", color: "var(--fg-3)" }}>{n}</span>
        <h2 style={{ fontFamily: "var(--font-display), sans-serif", fontWeight: 700, fontSize: "clamp(22px, 3vw, 28px)", letterSpacing: "-0.02em", color: "var(--fg)", margin: 0 }}>{title}</h2>
      </div>
      <div style={{ fontSize: 15.5, lineHeight: 1.62, color: "var(--fg-2)", display: "flex", flexDirection: "column", gap: 12 }}>
        {children}
      </div>
    </section>
  );
}
