import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy — Zero File Uploads & Cookie Disclosures | imgtool.in",
  description:
    "Read imgtool.in's transparent Privacy Policy explaining 100% local browser file processing, anonymized GA4 analytics, and Google AdSense cookie controls.",
  alternates: { canonical: `${SITE.url}/privacy-policy` },
};

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <Breadcrumbs items={[{ label: "Privacy Policy" }]} />

      <article className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-10 space-y-6 shadow-sm text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
        <header className="border-b border-slate-200 dark:border-slate-800 pb-6">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Privacy Policy
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-2">
            Effective Date: December 15, {SITE.copyrightYear} · Domain: {SITE.domain}
          </p>
        </header>

        <section className="space-y-3">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
            1. Zero Server Uploads for Files You Edit or Convert
          </h2>
          <p>
            Unlike cloud file processors, <strong>{SITE.domain}</strong> executes all image resizing, compression,
            blurring, signature cleanup, DPI tagging, EXIF inspection, QR generation, and PDF editing directly inside
            your local web browser memory (RAM) using standard Web APIs (HTML5 Canvas, FileReader, WebAssembly, PDF.js,
            and `pdf-lib`).
          </p>
          <p>
            Files you choose inside any utility on <strong>{SITE.domain}</strong> are <strong>never uploaded to, stored
            on, viewed by, or logged on our servers</strong>. As soon as you close or refresh your browser tab, processed
            file bytes are cleared from volatile browser memory.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
            2. Basic Web Telemetry &amp; Google Analytics (GA4)
          </h2>
          <p>
            We use standard hosting infrastructure logs (Vercel) and Google Analytics 4 (`{SITE.gaId}`) strictly to
            measure aggregate page traffic, device screen categories, and page speed performance so we can fix broken
            routes and prioritize useful tools. Analytics cookies have zero access to the contents of images, PDFs, or
            text you process inside local tools.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
            3. Google AdSense &amp; Third-Party Advertising Cookies
          </h2>
          <p>
            We partner with Google AdSense (`{SITE.adsenseClient}`) to display advertisements that keep all{" "}
            {SITE.domain} tools free without user accounts or paywalls:
          </p>
          <ul className="list-disc pl-6 space-y-1.5">
            <li>
              Third-party vendors, including Google, use cookies to serve ads based on a visitor&apos;s prior visits to{" "}
              {SITE.domain} or other websites across the internet.
            </li>
            <li>
              Google&apos;s use of advertising cookies enables it and its partners to serve ads to users based on their
              visit to this site and/or other sites online.
            </li>
            <li>
              You may opt out of personalized advertising anytime by visiting{" "}
              <a
                href="https://adssettings.google.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 dark:text-blue-400 underline"
              >
                Google Ads Settings
              </a>{" "}
              or opt out of third-party vendor cookies via{" "}
              <a
                href="https://www.aboutads.info/choices/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 dark:text-blue-400 underline"
              >
                aboutads.info/choices
              </a>
              .
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
            4. Local Browser Preferences &amp; Contact Information
          </h2>
          <p>
            We store only your light/dark UI theme preference inside browser `localStorage`. If you email us voluntarily
            at{" "}
            <a href={`mailto:${SITE.email}`} className="text-blue-600 dark:text-blue-400 underline">
              {SITE.email}
            </a>
            , your message and email address are used solely to respond to your support question and are never sold or
            shared with marketing lists.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">5. Children&apos;s Privacy &amp; Updates</h2>
          <p>
            {SITE.domain} does not knowingly collect personal contact information from children under 13. Because no user
            accounts exist and processed files stay strictly local, minimal telemetry applies. Questions about this policy
            can be submitted via our <Link href="/contact" className="text-blue-600 dark:text-blue-400 underline">Contact page</Link>.
          </p>
        </section>
      </article>
    </div>
  );
}
