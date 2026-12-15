import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Disclaimer — Exam Portals & Tool Accuracy Notice | imgtool.in",
  description:
    "Important disclaimer regarding government exam photo presets, independent operation of imgtool.in, and user verification responsibilities.",
  alternates: { canonical: `${SITE.url}/disclaimer` },
};

export default function DisclaimerPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <Breadcrumbs items={[{ label: "Disclaimer" }]} />

      <article className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-10 space-y-6 shadow-sm text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
        <header className="border-b border-slate-200 dark:border-slate-800 pb-6">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Disclaimer
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-2">
            Last Updated: December 15, {SITE.copyrightYear} · {SITE.domain}
          </p>
        </header>

        <section className="space-y-3">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
            1. Independent Platform — No Government or Agency Affiliation
          </h2>
          <p>
            <strong>{SITE.domain}</strong> is an independent web utility platform built and operated by {SITE.founder} in
            India. We are <strong>not</strong> affiliated with, endorsed by, or officially connected to UIDAI (Aadhaar),
            Protean (NSDL), UTIITSL, SSC, UPSC, IBPS, NTA (NEET/JEE), Passport Seva, or any central or state government
            department. Mention of exam or document names strictly describes standard public formatting dimensions.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
            2. Verify Official Notification Rules Before Submission
          </h2>
          <p>
            Recruitment boards and passport offices periodically revise photo dimensions, file size brackets, DPI
            requirements, or live-capture workflows from cycle to cycle. While we regularly review and update presets,
            always verify the latest official exam notification PDF before uploading final application files.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
            3. Back Up Original Files &amp; Inspect Redactions
          </h2>
          <p>
            Always keep copies of original photos and documents before overwriting or compressing them. When using{" "}
            <Link href="/blur-face" className="text-blue-600 dark:text-blue-400 underline">Blur &amp; Redact</Link> on
            confidential IDs or financial data, visually verify the final exported file before sharing publicly.
          </p>
        </section>
      </article>
    </div>
  );
}
