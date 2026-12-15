import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `How ${site.name} handles the information you share and how visits to this site are measured.`,
};

const sectionHeading = "text-neutral-900 text-xs tracking-widest uppercase mb-3";

export default function Privacy() {
  return (
    <main className="mx-auto max-w-xl px-5 sm:px-8 py-16">
      <h1 className="text-2xl font-bold mb-10">Privacy Policy</h1>

      <div className="space-y-8 text-neutral-600 text-sm leading-relaxed">
        <section>
          <h2 className={sectionHeading}>Information We Collect</h2>
          <p>
            <strong className="text-neutral-900 font-medium">If you sign up</strong> for
            updates through the Substack form, Substack collects your email
            address and shares it with us. The form is loaded from Substack, which
            may set its own cookies; see its{" "}
            <a
              href="https://substack.com/privacy"
              target="_blank"
              rel="noopener noreferrer"
              className="text-teal-700 hover:underline"
            >
              Privacy Policy
            </a>
            .
          </p>
          <p className="mt-3">
            <strong className="text-neutral-900 font-medium">If you take the Level Up diagnostic</strong>{" "}
            at <Link href="/levelup" className="text-teal-700 hover:underline">/levelup</Link> and ask
            for your report, we collect your first name, email address, organization if you give it,
            your answers, your score and anything you write in the open questions.
          </p>
          <p className="mt-3">
            <strong className="text-neutral-900 font-medium">If you sign up on one of our landing pages</strong>{" "}
            to start the check, we collect your first name, email address, which page you signed up on and
            the site that sent you there.
          </p>
          <p className="mt-3">
            <strong className="text-neutral-900 font-medium">When you visit</strong> the
            site, we collect anonymous traffic statistics, such as which pages
            are viewed, your country, and your browser type. These statistics do not use
            cookies and are not used to identify you personally.
          </p>
          <p className="mt-3">
            <strong className="text-neutral-900 font-medium">On the Level Up diagnostic and its landing pages</strong>,
            we also record how far visitors get, such as which screen they reached and whether they saw their
            score, so we can see where people stop. This uses a random ID stored in your browser and is not tied
            to your name or email. We don&apos;t send your answers, what you write or your email address for this.
          </p>
        </section>

        <section>
          <h2 className={sectionHeading}>How We Use Your Information</h2>
          <p>
            Your email address is used to send you updates from{" "}
            {site.name}, and, if you take the Level Up diagnostic, to send you your
            report. We only add you to our updates or contact you about a call if
            you tick the box asking for it. Your written answers may be used,
            without your name, to improve {site.name}. Anonymous traffic statistics are used to understand which
            writing is useful and to improve the site. We do not sell, rent, or
            share your personal information with third parties for their own
            purposes.
          </p>
        </section>

        <section>
          <h2 className={sectionHeading}>Your Rights</h2>
          <p>
            You may withdraw your consent and unsubscribe at any time by
            emailing{" "}
            <a href={`mailto:${site.email}`} className="text-teal-700 hover:underline">
              {site.email}
            </a>{" "}
            or replying to any email we send you. You can also ask us to
            access, correct, or delete the information we hold about you. We
            will respond promptly.
          </p>
        </section>

        <section>
          <h2 className={sectionHeading}>Service Providers</h2>
          <p>
            We use a small number of trusted services to run this site. They
            process information only to provide their service to us:
          </p>
          <ul className="mt-3 space-y-2 list-disc pl-5">
            <li>
              <strong className="text-neutral-900 font-medium">Formspree</strong> stores
              signups made before we moved to Substack, Level Up diagnostic
              answers and landing page sign-ups.
            </li>
            <li>
              <strong className="text-neutral-900 font-medium">Substack</strong> handles
              signups and sends new writing by email.
            </li>
            <li>
              <strong className="text-neutral-900 font-medium">Resend</strong> sends
              Level Up diagnostic reports, and sent emails to people who signed up
              before we moved to Substack.
            </li>
            <li>
              <strong className="text-neutral-900 font-medium">Cloudflare</strong> delivers
              the site, provides anonymous traffic statistics and checks forms
              for spam.
            </li>
            <li>
              <strong className="text-neutral-900 font-medium">Vercel</strong> hosts the
              site and provides anonymous traffic statistics.
            </li>
            <li>
              <strong className="text-neutral-900 font-medium">PostHog</strong> records
              how far visitors get through the Level Up diagnostic and its landing pages.
              This data is stored in Europe.
            </li>
            <li>
              <strong className="text-neutral-900 font-medium">Notion</strong> is where
              the writing on this site is drafted. It does not receive any
              information about visitors.
            </li>
          </ul>
          <p className="mt-3">
            Some of these providers process information outside Canada. Their
            own privacy policies describe how they handle it.
          </p>
        </section>

        <section>
          <h2 className={sectionHeading}>Contact</h2>
          <p>
            For any privacy-related questions, contact us at{" "}
            <a href={`mailto:${site.email}`} className="text-teal-700 hover:underline">
              {site.email}
            </a>
            .
          </p>
        </section>

        <p className="text-neutral-400 text-xs pt-4">Last updated: December 2026</p>
      </div>

      <div className="mt-12">
        <Link href="/" className="text-teal-700 text-xs tracking-widest uppercase hover:underline">
          ← Back
        </Link>
      </div>
    </main>
  );
}
