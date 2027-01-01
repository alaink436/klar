// Privacy Policy for Klar Studios and getklar.org.
//
// Public page for the studio itself, including the Privacy Policy URL of the
// internal Meta Marketing API app. Each app keeps its own policy under
// /<app>/privacy; this page does not replace those.

import type { Metadata } from "next";
import Link from "next/link";

import { LegalPage, LegalSection } from "@/components/legal/LegalPage";

const CONTACT = "support@getklar.org";

export const metadata: Metadata = {
  title: "Klar Studios Privacy Policy · Klar",
  description:
    "How Klar Studios handles data on getklar.org. Internal Meta Marketing API use for our own ad-account reporting only. No sale of data.",
  robots: { index: true, follow: true },
  alternates: { canonical: "/privacy" },
};

export default function KlarPrivacyPage() {
  return (
    <LegalPage
      app="Klar Studios"
      kind="Privacy"
      asOf="27 December 2026"
      contact={CONTACT}
      intro={
        <>
          This policy covers Klar Studios and the website getklar.org. Each app has its own privacy
          policy. We never sell your data.
        </>
      }
    >
      <LegalSection n="01" title="Who we are">
        <p>
          Klar Studios is a brand of <b>Alain Kessler</b>, a sole proprietorship in Switzerland. We
          are the controller for the data described on this page. Questions, requests and complaints
          go to{" "}
          <a href={`mailto:${CONTACT}`} className="underline">
            {CONTACT}
          </a>
          .
        </p>
      </LegalSection>

      <LegalSection n="02" title="This website">
        <p>
          getklar.org is the studio site: the apps, support, and a few related pages. We do not ask
          you to create an account to read it.
        </p>
        <p>
          To see which pages are used, the site sends a privacy-friendly visit ping: the path you
          opened and, if the browser sends one, the referring page. There are no cookies and no
          advertising identifiers. The server turns the IP address and user agent into a daily
          session hash that rotates each day. We use this only to understand traffic on our own
          sites.
        </p>
        <p>
          If you write to us, we keep the email and what you sent so we can reply and handle the
          request.
        </p>
      </LegalSection>

      <LegalSection n="03" title="Our apps">
        <p>
          Each Klar Studios app has its own privacy policy, linked from that app and from its page
          on this site. Those pages describe the data that app collects. This studio policy does
          not replace them.
        </p>
      </LegalSection>

      <LegalSection n="04" title="Meta Marketing API">
        <p>
          Klar Studios uses an internal Meta Marketing API app for our own ad-account reporting
          only. It reads advertising performance for the ad accounts we run, so we can see which of
          our ads work.
        </p>
        <p>
          That app is not a public product and does not collect personal data from external end
          users. It does not sign people in, and it does not receive names, emails or other
          personal data from people who use our apps or this website through the Marketing API.
        </p>
        <p>
          Meta processes advertising data under its own terms. We use the reports for our own
          measurement. We do not sell them.
        </p>
      </LegalSection>

      <LegalSection n="05" title="What we do not do">
        <p>
          We do not sell personal data. We do not share it with third parties for their own
          marketing. We do not rent it, and we do not pass it to data brokers.
        </p>
      </LegalSection>

      <LegalSection n="06" title="Data deletion">
        <p>
          To ask us to delete personal data we hold about you, write to{" "}
          <a href={`mailto:${CONTACT}`} className="underline">
            {CONTACT}
          </a>{" "}
          from the address the data belongs to, and say what you want deleted. We will confirm and
          delete what we are not required to keep.
        </p>
        <p>
          The internal Meta Marketing API integration stores no external user personal data. There
          is no end-user account and no end-user profile in that integration to delete. If you used
          one of our apps, follow the deletion steps in that app&apos;s privacy policy, or write to
          the contact named there.
        </p>
      </LegalSection>

      <LegalSection n="07" title="Your rights">
        <p>
          Under the GDPR and the Swiss FADP you may request access, correction, deletion,
          restriction of processing, and a copy of your data in a portable form. You may also
          object to processing and complain to a supervisory authority. An email to{" "}
          <a href={`mailto:${CONTACT}`} className="underline">
            {CONTACT}
          </a>{" "}
          is enough.
        </p>
      </LegalSection>

      <LegalSection n="08" title="Changes to this policy">
        <p>
          If what we process changes, this page changes with it and the date at the top moves. The
          current version is always at{" "}
          <Link href="/privacy" className="underline">
            getklar.org/privacy
          </Link>
          .
        </p>
      </LegalSection>
    </LegalPage>
  );
}
