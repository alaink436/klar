// Terms of Use for Couchlings, formerly Anime Vault (com.animevault.app).
//
// New on 2026-12-25: until then the terms existed only inside the app
// (AGB_CONTENT_EN in constants/legalContent.ts). This page carries those, plus the
// subscription terms Apple's guideline 3.1.2 asks for and the rules for rooms and
// the wish board. Plans as in app/plus.tsx: yearly and lifetime.

import type { Metadata } from "next";

import { LegalPage, LegalSection } from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Couchlings Terms of Use · Klar",
  description: "Terms of Use for Couchlings, formerly Anime Vault, including the subscription terms.",
  robots: { index: true, follow: true },
};

export default function CouchlingsTermsPage() {
  return (
    <LegalPage
      app="Couchlings (formerly Anime Vault)"
      kind="Terms of Use"
      asOf="25 December 2026"
      contact="help.klar@gmail.com"
      intro={
        <>
          These terms govern your use of Couchlings, formerly Anime Vault, published by Alain Kessler (Klar), a sole
          proprietorship registered in Switzerland. By using the app you agree to them.
        </>
      }
    >
      <LegalSection n="01" title="Usage and minimum age">
        <p>
          We grant you a personal, non-transferable, non-exclusive licence to use the app on devices you own or control, for your own private, non-commercial use. You need to be at least 13 years old, or 16 in the European Union. Do not misuse or manipulate the app, or use it in a way that breaks the law.
        </p>
      </LegalSection>

      <LegalSection n="02" title="Your account">
        <p>
          You can use the app as a guest or create an account. If you create one, give accurate information and keep your sign-in details to yourself. You can delete your account at any time in the app settings.
        </p>
      </LegalSection>

      <LegalSection n="03" title="Free and paid">
        <p>
          The app is free to use. Couchlings Plus adds the extras the app shows you before you buy, such as every pet and outfit and rooms for three or more people. Plus is offered as a yearly subscription or as a one-time purchase. Earlier versions, called Anime Vault, sell a Premium subscription instead; what it includes is shown there.
        </p>
        <p>
          A subscription renews automatically for the same period unless it is cancelled at least 24 hours before the end of the current period. Your Apple ID or Google account is charged at confirmation of purchase and again on each renewal. If a free period is offered, it turns into the paid subscription unless you cancel at least 24 hours before it ends. A one-time purchase does not renew. Prices are shown in the app before you buy, in your local currency.
        </p>
        <p>
          Coins are earned in the app and only used there. They have no monetary value and cannot be paid out.
        </p>
      </LegalSection>

      <LegalSection n="04" title="Cancellation and refunds">
        <p>
          You manage and cancel a subscription in the store you bought it in: in the App Store under your Apple ID subscription settings, or in Google Play under Subscriptions. The current period runs to its end. Deleting the app or your account does not cancel a subscription. Refunds are handled by Apple or Google.
        </p>
      </LegalSection>

      <LegalSection n="05" title="Rooms, posts and the wish board">
        <p>
          People in a shared room see each other&apos;s display name, pet and what was done for the pets. What you post on the wish board, or in the forum of earlier versions, is visible to others. Do not post anything unlawful, hateful, sexual or insulting, and nothing that belongs to somebody else. We remove such content and may block accounts that post it. To report something, write to <a href="mailto:help.klar@gmail.com" className="underline">help.klar@gmail.com</a>.
        </p>
      </LegalSection>

      <LegalSection n="06" title="Anime data and external links">
        <p>
          Titles, descriptions, images and air dates come from external sources such as AniList and MyAnimeList, and the rights stay with their respective holders. We do not guarantee that they are complete or correct. Streaming services the app links to are run by their providers, under their own terms.
        </p>
      </LegalSection>

      <LegalSection n="07" title="Liability">
        <p>
          The app is provided as it is. To the extent permitted by law we are liable only for intent and gross negligence, and not for indirect or consequential damage or for lost data. Mandatory statutory liability is unaffected.
        </p>
      </LegalSection>

      <LegalSection n="08" title="Changes and governing law">
        <p>
          We may update these terms as the app evolves; the current version is always on this page with the date shown below. Swiss law applies, to the extent that mandatory consumer protection law in your country of residence does not say otherwise.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
