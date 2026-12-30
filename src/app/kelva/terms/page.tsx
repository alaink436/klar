// Terms of Use for Kelva (com.kelva.app).
//
// Moved here from kelva.space/terms on 2026-12-25, together with the privacy
// policy. Text: the 1.7.0 version (`app/settings/terms.tsx` on `feat/her75-klon`),
// worded so that it is also right for 1.6.0, which is in the store until then.
// 2026-12-30: 1.7.1 has no Apple Health and no cycle view; both stand here for
// versions up to 1.7.0 only.

import type { Metadata } from "next";
import Link from "next/link";

import { LegalPage, LegalSection } from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Kelva Terms of Use · Klar",
  description:
    "Terms of Use for Kelva, including the subscription terms and why Kelva is not medical advice.",
  robots: { index: true, follow: true },
};

export default function KelvaTermsPage() {
  return (
    <LegalPage
      app="Kelva"
      kind="Terms of Use"
      asOf="30 December 2026"
      contact="kelvasupport@gmail.com"
      intro={
        <>
          These terms govern your use of Kelva, published by Alain Kessler (Klar), a sole proprietorship registered in Switzerland.
        </>
      }
    >
      <LegalSection n="01" title="Acceptance of these terms">
        <p>
          By downloading, installing or using Kelva, you agree to these Terms of
          Use. If you do not agree, do not use the app. These terms apply in
          addition to Apple&apos;s standard{" "}
          <a
            href="https://www.apple.com/legal/internet-services/itunes/dev/stdeula/"
            className="underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            Licensed Application End User License Agreement
          </a>
          .
        </p>
      </LegalSection>

      <LegalSection n="02" title="What Kelva does">
        <p>
          From version 1.7.0, Kelva takes you through a challenge, 75 days long by default; you can change the length. You pick a programme with a list of tasks and tick them off every day, with a photo if you like. Every day you tick off completely earns a sticker. You can pause the challenge or start again at day 1. Around it: recipes by time of day, friends by invitation and your profile.
        </p>
        <p>
          Up to version 1.6.0, Kelva is a challenge of 64 days on a grid, with your habits and with tools for training, the kitchen and your cycle.
        </p>
        <p>
          Where a version up to 1.7.0 shows your cycle, it is context, not a dial: it never enters a training recommendation.
        </p>
      </LegalSection>

      <LegalSection n="03" title="Your account">
        <p>
          You need an account to use Kelva. You are responsible for keeping
          access to it secure. You must be at least 16 years old, or the minimum
          age of digital consent in your country if that is higher. You can
          delete your account at any time from Settings inside the app.
        </p>
      </LegalSection>

      <LegalSection n="04" title="Free and Kelva Plus">
        <p>
          Kelva Plus is an auto-renewing subscription, weekly or yearly. If you
          created your account before November 6, 2026, training, kitchen and
          cycle stay free for you.
        </p>
        <p>
          The exact features, price and billing period are the ones shown to you
          on the paywall in the app at the moment of purchase, in your own
          currency. What is listed here describes the shape of the offer, not
          its price.
        </p>
      </LegalSection>

      <LegalSection n="05" title="Subscription, renewal and cancellation">
        <p>
          Kelva Plus is billed through your Apple ID. It renews automatically at
          the end of each period unless you turn renewal off at least 24 hours
          before the period ends. Your account is charged for renewal within the
          24 hours before the current period ends.
        </p>
        <p>
          If the app offers you a free period or a lower first price, it turns into the regular plan at the price shown to you unless you cancel before it ends. Any unused part of a free period is forfeited when you buy a subscription.
        </p>
        <p>
          You manage and cancel the subscription in your Apple ID settings, not
          in the app. Deleting the app does not cancel it. After you cancel, you
          keep Plus until the end of the billing period.
        </p>
        <p>
          Refunds are handled by Apple under Apple&apos;s refund policy. We
          cannot issue them ourselves, because we never receive the payment.
        </p>
      </LegalSection>

      <LegalSection n="06" title="Your friends">
        <p>
          A link is only created when both sides agree: one shares her invite
          link or code, the other opens it or types it in. Either side can end it unilaterally at any
          time.
        </p>
        <p>
          While you are connected, a friend sees your challenge day and whether
          you ticked off everything today. Ending the link ends the access
          immediately.
        </p>
        <p>
          In versions up to 1.6.0 she also sees which fields of your grid are lit, in their colours, and, if you invite her to your routine, the names of your habits and the days they are due. She never sees your photos, your cycle or what you wrote in your grid. Nothing
          else about you is shared, and there is no way to widen any of it from
          her side.
        </p>
      </LegalSection>

      <LegalSection n="07" title="Acceptable use">
        <p>You agree not to:</p>
        <ul className="list-disc list-inside flex flex-col gap-2">
          <li>Use Kelva for any unlawful purpose</li>
          <li>Attempt to access another person&apos;s account or data</li>
          <li>Link a friend who has not agreed to it</li>
          <li>Reverse-engineer, decompile or disassemble the app</li>
          <li>
            Use automated systems to access the service, or interfere with its
            operation
          </li>
        </ul>
      </LegalSection>

      <LegalSection n="08" title="Kelva is not medical advice">
        <p>
          This is the important one. Kelva is a challenge and fitness app. It is
          not a medical device and not medical, therapeutic or nutritional
          advice. It makes no diagnoses and gives no recommendations on
          nutrition, supplements, pain, medication, or on pregnancy, postpartum
          and perimenopause.
        </p>
        <p>
          Talk to a doctor before starting a training programme, especially if
          you are pregnant or postpartum, are recovering from an injury or
          surgery, take medication that affects your heart rate or your cycle, or
          have any condition that exercise could affect.{" "}
          <strong>
            If something hurts, stop, and do not use anything in this app as a
            reason to keep going.
          </strong>{" "}
          If you think you are having a medical emergency, contact emergency
          services.
        </p>
        <p>
          The programmes are general fitness and wellbeing routines, not a plan
          made for your body. The recipes describe dishes; they are not a diet
          prescription.
        </p>
      </LegalSection>

      <LegalSection n="09" title="You train at your own risk">
        <p>
          Physical training carries a risk of injury. You are responsible for
          choosing loads you can handle, for your technique, and for stopping
          when you should. Exercise instructions in the app are general
          descriptions, not supervision. Nobody is watching your form.
        </p>
      </LegalSection>

      <LegalSection n="10" title="Your health data">
        <p>
          From version 1.7.1, Kelva does not connect to Apple Health. Versions
          up to 1.7.0 read your cycle there only if you granted the permission,
          and wrote nothing back. This data stays on your device, and you can
          withdraw the permission in iOS Settings at any time.
        </p>
      </LegalSection>

      <LegalSection n="11" title="Availability">
        <p>
          We aim to keep Kelva working, but we do not guarantee it is
          uninterrupted or error-free. Parts of it depend on services we do not
          run, such as the App Store and push delivery, and can be
          unavailable for reasons outside our control. Your challenge and your
          health data live on your device and remain readable there when our servers do
          not answer.
        </p>
      </LegalSection>

      <LegalSection n="12" title="Intellectual property">
        <p>
          Kelva, its name, logo, artwork, design and code belong to us. The
          exercise dataset the app draws on is used under its own licence, which
          is reproduced in Settings → Licences. Your challenge and your data
          remain yours; you grant us only the limited permission needed to run the
          service for you.
        </p>
      </LegalSection>

      <LegalSection n="13" title="Limitation of liability">
        <p>
          The app is provided as is. Kelva is an aid, not a replacement for
          professional guidance. To the maximum extent permitted by law, we are
          not liable for training injuries, for recommendations that do not suit
          you, for a reminder that fails to arrive, or for indirect, incidental,
          special or consequential damage arising from your use of Kelva,
          including lost data. Nothing here limits liability that cannot be
          limited by law, including for death or personal injury caused by
          negligence, or for intent and gross negligence.
        </p>
      </LegalSection>

      <LegalSection n="14" title="Termination">
        <p>
          You may delete your account at any time from inside the app. We may
          suspend or close accounts that break these terms. When an account is
          deleted, its data is removed as described in the{" "}
          <Link href="/kelva/privacy" className="underline">
            Privacy Policy
          </Link>
          .
        </p>
      </LegalSection>

      <LegalSection n="15" title="Changes to these terms">
        <p>
          We may update these terms. Significant changes are announced in the app
          before they take effect, and the date at the top of this page moves.
          Continuing to use Kelva after that means you accept the updated terms.
        </p>
      </LegalSection>

      <LegalSection n="16" title="Governing law">
        <p>
          These terms are governed by Swiss law, and the courts of Switzerland
          have jurisdiction. If you are a consumer in the EU or the EEA, this
          does not remove the protection of mandatory law in your country of
          residence, or your right to bring a claim there.
        </p>
      </LegalSection>

      <LegalSection n="17" title="Contact">
        <p>
          Alain Kessler, sole proprietorship, Switzerland:{" "}
          <a href="mailto:kelvasupport@gmail.com" className="underline">
            kelvasupport@gmail.com
          </a>
          .
        </p>
      </LegalSection>
    </LegalPage>
  );
}
