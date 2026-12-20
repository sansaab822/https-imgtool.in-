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
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <Breadcrumbs items={[{ label: "Disclaimer" }]} />

      <article className="editorial-prose space-y-7 text-[#2f2c27] dark:text-[#dcd6cb]">
        <header className="border-b border-[#e5e0d7] dark:border-[#2f2c27] pb-6">
          <h1 className="font-editorial text-4xl sm:text-[42px] font-semibold text-[#171614] dark:text-[#f5f3ef] tracking-tight">
            Disclaimer
          </h1>
          <p className="text-[13px] text-[#6f6960] mt-2">
            Last Updated: December 20, {SITE.copyrightYear} · {SITE.domain}
          </p>
        </header>

        <section className="space-y-3">
          <h2 className="font-editorial text-2xl font-semibold text-[#171614] dark:text-[#f5f3ef]">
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
          <h2 className="font-editorial text-2xl font-semibold text-[#171614] dark:text-[#f5f3ef]">
            2. Verify Official Notification Rules Before Submission
          </h2>
          <p>
            Recruitment boards and passport offices periodically revise photo dimensions, file size brackets, DPI
            requirements, or live-capture workflows from cycle to cycle. While we regularly review and update presets,
            always verify the latest official exam notification PDF before uploading final application files.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-editorial text-2xl font-semibold text-[#171614] dark:text-[#f5f3ef]">
            3. Back Up Original Files &amp; Inspect Redactions
          </h2>
          <p>
            Always keep copies of original photos and documents before overwriting or compressing them. When using{" "}
            <Link href="/blur-face" className="text-[#0f6b56] dark:text-[#34d399] underline">Blur &amp; Redact</Link> on
            confidential IDs or financial data, visually verify the final exported file before sharing publicly.
          </p>
        </section>
      </article>
    </div>
  );
}
