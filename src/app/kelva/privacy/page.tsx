// Privacy Policy for Kelva (com.kelva.app).
//
// Moved here from kelva.space/privacy on 2026-12-25 (Alain: one address for all
// apps). The old address redirects here, because the app and App Store Connect
// still link to it. Kept in step with `app/settings/privacy.tsx` in the app repo:
// where the two differ, fix both.
//
// Checked against `feat/her75-klon` (1.7.0) on 2026-12-25. These claims are true
// because of how the app is built, and change in the same step as the code:
//   - The cycle never leaves the device (sections 4, 5): no table holds it.
//   - Friends get only what `constants/sharing.ts` publishes (section 6).
//   - Meta (section 16): `services/meta.ts` and `modules/meta-activate-app`, plus
//     RevenueCat's Conversions API with the ids of `collectDeviceIdentifiers()`.
//
// Section 14: build 77 (TestFlight) still sent the BMI and all quiz answers with
// `onboarding_antworten`. Out of the app since 926e4c36, held by
// `check:privacy-claims`; 1.7.0 must be released from a later build.
//
// Section 21 promises consent for health values only (Alain, 2026-12-25): Meta
// starts without a question in the app, and that is decided.

import type { Metadata } from "next";

import { LegalPage, LegalSection } from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Kelva Privacy Policy · Klar",
  description:
    "How Kelva handles your data: what stays on your iPhone, what friends see, and what we send to which service.",
  robots: { index: true, follow: true },
};

export default function KelvaPrivacyPage() {
  return (
    <LegalPage
      app="Kelva"
      kind="Privacy"
      asOf="25 December 2026"
      contact="kelvasupport@gmail.com"
      intro={
        <>
          This policy explains what Kelva collects, why, and the choices you have. Your cycle never leaves your device.
        </>
      }
    >
      <LegalSection n="01" title="Who we are">
        <p>
          Kelva is a challenge and routine app for women, run by Alain Kessler, a sole proprietorship in Switzerland. We
          are the controller for the data described here. Questions, requests
          and complaints go to{" "}
          <a href="mailto:kelvasupport@gmail.com" className="underline">
            kelvasupport@gmail.com
          </a>
          .
        </p>
      </LegalSection>

      <LegalSection n="02" title="What the app is">
        <p>
          From version 1.7.0, Kelva is a routine you keep for a number of days, 75 by default. You pick a programme with a list of tasks, tick them off every day, with a photo if you like, and every day you complete earns a sticker. Around it are recipes, friends by invitation and your profile.
        </p>
        <p>
          Up to version 1.6.0, Kelva is a challenge of 64 days on a grid, with habits and with tools for training, the kitchen and your cycle. This page covers both. Which of the tools below you see depends on your version and on when you created your account.
        </p>
      </LegalSection>

      <LegalSection n="03" title="Your account">
        <p>
          We store your email address, a display name, an avatar emoji if you
          pick one, and the language you use the app in, so that notifications
          reach you in it. Signing in with Apple or Google gives us only the
          identifier, the email address and, with Apple, the name you release
          there. We never see the password you use with them.
        </p>
      </LegalSection>

      <LegalSection n="04" title="Your cycle, and Apple Health">
        <p>
          If you allow it, Kelva reads one thing from Apple Health: your cycle.
          It is used to show you where you are in your cycle and how regular it
          has been, and it never changes a session. It is special-category
          health data under Article 9 GDPR, and we treat it accordingly.
        </p>
        <p>
          Without Apple Health the app still works. You can enter your cycle by
          hand instead: when your last period started, how long your cycle and
          your period usually last, and whether something like the pill or an
          IUD shifts it. Or you leave the cycle view switched off.
        </p>
        <p>
          We never write anything back to Apple Health. The app requests read
          access only.
        </p>
      </LegalSection>

      <LegalSection n="05" title="This data stays on your device">
        <p>
          Your cycle, whether Kelva reads it from Apple Health or you enter it
          by hand, is stored and calculated on your iPhone only. It is not sent
          to our server, not part of any backup we hold, and never shown to
          your friends.
        </p>
        <p>
          That is not a statement of intent but the current shape of the app:{" "}
          <strong>nothing on our side receives or stores these values.</strong>{" "}
          If that ever changes, this text changes with it, and it will cost you
          a fresh, explicit consent.
        </p>
      </LegalSection>

      <LegalSection n="06" title="What your friends see">
        <p>
          The display name and avatar emoji you chose, the day of your challenge and whether you ticked off everything on that day, with the date the two are about. In versions up to 1.6.0 also which fields of your grid glow in which colour.
        </p>
        <p>
          <strong>Never your words or your photos</strong>: not your tasks, not your goal, not what a field of your grid says. Never whether your list was adjusted because you had your period or were ill, and never why: to your friends an adjusted day looks like any other.
        </p>
        <p>
          Not your cycle, and not what, when or how heavy you trained. What much earlier versions also shared (your weeks, your run, your training week) the app deletes from the server once. With no challenge running, or while it is paused, the app shares nothing, and unlinking ends the access immediately. With no friend linked, nobody but you sees any of it.
        </p>
        <p>
          <strong>Your invite link.</strong>{" "}When you share it, we create one fixed code for it that belongs to your account. Whoever opens the link or types in the code becomes your friend and sees what is described above.
        </p>
        <p>
          <strong>Inviting a friend to your routine (version 1.6.0).</strong>{" "}If you do this, your invite link also carries the names of your habits, their area, their colour and the days they are due, and we store that list with the invite. Whoever opens the link sees the list and your name, even before she has an account. One person can accept it. It never holds your times, your period or the days you ticked. Whether the invited friend has Kelva Plus through you is read from your subscription and your connection and is not stored. End the invite and the list goes with it.
        </p>
        <p>
          When someone new comes to Kelva through a link, we store whose link it was, when the two were connected and when she did her first session or completed her first day, never which one. The one who invited learns only the number, never who it was. The entry stays even if the two unlink.
        </p>
        <p>
          If you came in through a link, from a friend or from a creator who recommends Kelva, the service <strong>Detour</strong>{" "}matches the tap on that link to the first start of the app, using technical details of your device and connection, never your clipboard. For a creator&apos;s link we store with your account whose link it was, and pass that name on to PostHog and RevenueCat.
        </p>
      </LegalSection>

      <LegalSection n="07" title="Your routine, your plan and your kitchen">
        <p>
          Your tasks and the days you ticked off, your grid with what each field says, your training plan and the sessions you finish, your training goal with your height, weight and age, your meal plan, your shopping list and the meals you save all live on the device. Of all this, Kelva sends only what sections 6, 8 and 14 name.
        </p>
        <p>
          <strong>Your calendar.</strong>{" "}If you turn on calendar sync, Kelva writes your sessions or habits into a calendar of its own on your iPhone, only into that one, never into your others. It sits in the same account as your default calendar, so if that one syncs through iCloud, so does Kelva&apos;s. If you pick a template and tap &quot;Match with my calendar&quot;, Kelva reads when your other events are this week, so your habits land in free time. That is worked out on your iPhone only: Kelva takes no titles, places or people, and none of it reaches us.
        </p>
      </LegalSection>

      <LegalSection n="08" title="Scanning a meal">
        <p>
          When you scan a meal, the sentence you type or the photo you take or
          pick goes once through our server to <strong>OpenRouter</strong>,
          which passes it to an image model by Google. What comes back is an
          estimate: the dish, its calories and nutrients. Only your language
          travels with it, never your name, your weight or your goal.
        </p>
        <p>
          We do not store the photo or the sentence. We keep one line per scan:
          that you scanned, when, and which model answered, because the first
          three scans are free. The dish and the numbers stay on your device
          when you save them, and your daily calorie target is worked out on the
          device from your height, weight, age and training plan.
        </p>
        <p>
          <strong>The chat of earlier versions.</strong>{" "}Versions before 1.4.8
          let you ask Kelva something. Since November 5, 2026 no language model
          answers it: those versions word their answers themselves, and what
          they still send for it reaches no model and is not kept by us.
        </p>
      </LegalSection>

      <LegalSection n="09" title="Location: shops nearby">
        <p>
          In the kitchen you can search for supermarkets near you. For that,
          your position is rounded on the phone to about 100 metres and sent
          once through our server to <strong>Overpass</strong>, the public
          search service for OpenStreetMap map data, which answers with the
          shops around that point. Nothing of it is stored on our side, and the
          shops that come back are kept on your phone. It happens only when you
          start it. Without this permission the shop search stops working;
          everything else is unaffected.
        </p>
        <p>
          In versions before 1.4.8 you could also pair with a friend by knocking
          two phones together. An approximate position was sent at that moment,
          solely to check that the other person was actually next to you. The
          coordinates are coarse, deleted within an hour and used for nothing
          else. From 1.4.8 friends connect by link only.
        </p>
      </LegalSection>

      <LegalSection n="10" title="Shop sightings">
        <p>
          If you tap &quot;Load sightings&quot; on a dish, Kelva asks{" "}
          <strong>Open Food Facts</strong>{" "}in which shops its ingredients have
          been seen. For that, only the ingredient names from Kelva&apos;s own
          catalogue and your country code are passed on through our server,
          nothing about you: no position, no account, no plan. We store none of
          it. The answer is kept on your phone, and it is a sighting reported
          by people, not a guarantee.
        </p>
      </LegalSection>

      <LegalSection n="11" title="Camera and photos">
        <p>
          The camera takes a photo of your meal when you tap the button for it,
          and you can pick one from your photos instead. That one photo is sent
          as described in section 8 and is not kept.
        </p>
        <p>
          Your progress photos, the photos you add to a task or to your profile and the picture of your grid are photos you pick from your library. Kelva keeps a copy in its own folder on your
          iPhone: it is not uploaded, not part of any backup we hold, and never
          shown to your friends. Kelva sees no photo you did not pick.
        </p>
        <p>
          In versions before 1.4.8, &quot;scan a QR code&quot; also opened a
          viewfinder that read a friend&apos;s invite code. No frame was written
          to disk, kept after the read or sent anywhere. What left the device
          was the invite code you then confirmed.
        </p>
      </LegalSection>

      <LegalSection n="12" title="Notifications">
        <p>
          Reminders you set are scheduled on your iPhone itself and need nothing
          from us. If you allow notifications we also store a push identifier
          for your device, so news from a linked friend can reach you: that she
          joined you and, while she still uses a version before 1.4.8, that she
          finished her week or would like to see your training week. You can
          withdraw this at any time in iOS Settings.
        </p>
      </LegalSection>

      <LegalSection n="13" title="Crash reports">
        <p>
          When the app crashes we receive a technical report: the error, the
          line of code, the device model and the app version. It goes to two
          places: <strong>GlitchTip</strong>, on a server we run ourselves, and{" "}
          <strong>PostHog</strong>, in its EU cloud, where it sits next to the
          usage statistics of section 14. It is used to fix the crash and
          nothing else.
        </p>
        <p>
          The copy on our own server carries no email address and no account
          ID. The copy at PostHog is, like the usage statistics, linked to your
          account&apos;s identifier once you are signed in, never to your name
          or email. Neither carries health data, and that is enforced rather
          than hoped for: no report includes what the app printed to its own
          log, a report the app sends about an error it caught blanks any value
          labelled as a health value, such as cycle or weight, and the copy on
          our own server keeps only the path of a request and not its
          parameters.
        </p>
      </LegalSection>

      <LegalSection n="14" title="Usage statistics">
        <p>
          To see where the app works and where people get stuck, the app reports how it is used to <strong>PostHog</strong>, in its EU cloud: which screens you open, when the app is opened, sent to the background, installed or updated, the steps of the first run (with where you heard of Kelva and which programme or template you started from, never what you wrote), what happens on the subscription screen (which offer was shown, which variant of a test you see, whether a purchase or restore went through), whether a meal estimate was right, that a habit was created or deleted and how often it repeats, whether reminders are allowed, whether you shared your invite link or opened one, and whether you came in through a link and did your first session. With these come the device model, the system and app version, the screen size, the language and the time zone.
        </p>
        <p>
          Once you are signed in, these events carry your account ID. When you sign out, the link is cut and a new anonymous ID starts. No cycle data, no weight, no meal, no photo and nothing you wrote is part of them.
        </p>
      </LegalSection>

      <LegalSection n="15" title="Subscriptions and payments">
        <p>
          Kelva Plus is handled entirely by the App Store. We never receive or store your payment details. Our subscription provider <strong>RevenueCat</strong>{" "}knows your account ID and tells us whether an active subscription exists. Subscription management and cancellation happen in your Apple ID settings.
        </p>
      </LegalSection>

      <LegalSection n="16" title="Our ads on Instagram and Facebook">
        <p>
          There are no ads in Kelva. We do advertise Kelva on Instagram and Facebook, and we want to see which ads work. From version 1.7.0, the app on iPhone therefore contains software by <strong>Meta</strong>{" "}that reports two things: that the app was installed and that it was opened. From version 1.7.1 it also reports that a trial or a subscription started, with the price and the currency.
        </p>
        <p>
          <strong>RevenueCat</strong>{" "}can also report to Meta that a trial or a subscription started, that a trial turned into a subscription, or that a subscription renewed, with the product, the price and the currency.
        </p>
        <p>
          So that Meta can match these reports to an ad, they carry a random identifier Meta&apos;s software creates on your device, the identifier Apple gives your device for our apps, your IP address, and technical details such as the device model, the system and the app version. Meta may process this data outside Switzerland and the EU, including in the USA, and under its own privacy policy.
        </p>
        <p>
          Kelva does not read your device&apos;s advertising identifier and does not send Meta your name or your email address.
        </p>
        <p>
          <strong>Never part of it</strong>: your cycle or anything else from Apple Health, your weight, your goal, your answers in the first run, your photos, what you eat or how you train.
        </p>
      </LegalSection>

      <LegalSection n="17" title="Services we use">
        <p>
          Each one receives only what its job needs:
        </p>
        <ul className="list-disc list-inside flex flex-col gap-2">
          <li>
            <strong>Supabase</strong>: account and database, hosted in
            Frankfurt, Germany (eu-central-1)
          </li>
          <li>
            <strong>Apple</strong>: sign in, billing, push delivery
          </li>
          <li>
            <strong>Google</strong>: sign in, if you choose that route
          </li>
          <li>
            <strong>RevenueCat</strong>: whether a subscription is active, and reporting trials and purchases to Meta
          </li>
          <li>
            <strong>Expo</strong>: delivering notifications and app updates to
            your device
          </li>
          <li>
            <strong>OpenRouter</strong>: estimating meals you scan
          </li>
          <li>
            <strong>Overpass (OpenStreetMap data)</strong>: finding
            supermarkets around a rounded position, when you search for them
          </li>
          <li>
            <strong>Open Food Facts</strong>: shop sightings for ingredients
          </li>
          <li>
            <strong>PostHog</strong>: usage statistics and crash reports, in its
            EU cloud
          </li>
          <li>
            <strong>Detour</strong>: links that survive the installation
            (invites and creator links)
          </li>
          <li>
            <strong>GlitchTip</strong>: crash reports, on our own server
          </li>
          <li>
            <strong>Meta</strong>: measuring our own ads, from version 1.7.0
          </li>
        </ul>
        <p>
          There are no ads in the app, no data broker, and no sale of your data. What goes to Meta is described in section 16.
        </p>
      </LegalSection>

      <LegalSection n="18" title="How long we keep things">
        <p>
          Account data stays for as long as your account exists, and goes when
          you delete it, and so does the line counting your meal scans, your
          invite link and the count of who came in through it. If a woman who
          came in through someone&apos;s link deletes her account, only that
          count remains, with nothing tying it to her. Bump coordinates from
          versions before 1.4.8 are swept within the hour. Crash reports are
          kept only as long as they are useful for fixing the crash they
          describe. Deleting your account does not reach the usage statistics
          and crash reports in PostHog; if you want those gone too, an email is enough. Reports that already went to Meta are kept by Meta under its own rules. Your cycle,
          your grid, your photos, your plan and everything else that lives on
          your device are not ours to keep: they go with the app when you delete
          it.
        </p>
      </LegalSection>

      <LegalSection n="19" title="Your rights">
        <p>
          Under the GDPR and the Swiss FADP you may request access, correction,
          deletion, restriction of processing, and a copy of your data in a
          portable form. You may also object to processing and complain to a
          supervisory authority.
        </p>
        <p>
          You can delete your account entirely from inside the app, under
          Settings → Delete account. That removes your account, your friend
          links, your invite link, your Challenge day as your friends see it,
          any weekly counts and shared training week an earlier version left,
          and your push identifier. For anything else, an email to{" "}
          <a href="mailto:kelvasupport@gmail.com" className="underline">
            kelvasupport@gmail.com
          </a>{" "}
          is enough.
        </p>
      </LegalSection>

      <LegalSection n="20" title="Children">
        <p>
          Kelva is not directed at children. You must be at least 16 to have an
          account, or the minimum age of digital consent in your country if it
          is higher.
        </p>
      </LegalSection>

      <LegalSection n="21" title="Changes to this policy">
        <p>
          If what we process changes, this page changes with it and the date at
          the top moves. If a value about your cycle, or any other health
          value beyond what this page names, were ever to leave your device,
          the app would ask for your consent before it happens, not after.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
