import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Editorial & Testing Policy — How We Verify Tools & Specs | imgtool.in",
  description:
    "Discover how imgtool.in tests every client-side utility, writes practical guides, verifies government exam specifications, and handles user corrections.",
  alternates: { canonical: `${SITE.url}/editorial-policy` },
};

export default function EditorialPolicyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <Breadcrumbs items={[{ label: "Editorial Policy" }]} />

      <article className="editorial-prose space-y-7 text-[#2f2c27] dark:text-[#dcd6cb]">
        <header className="border-b border-[#e5e0d7] dark:border-[#2f2c27] pb-6">
          <h1 className="font-editorial text-4xl sm:text-[42px] font-semibold text-[#171614] dark:text-[#f5f3ef] tracking-tight">
            Editorial &amp; Engineering Testing Policy
          </h1>
          <p className="text-[13px] text-[#6f6960] mt-2">
            Maintained by {SITE.founder} · Updated December {SITE.copyrightYear}
          </p>
        </header>

        <section className="space-y-3">
          <h2 className="font-editorial text-2xl font-semibold text-[#171614] dark:text-[#f5f3ef]">
            1. Hands-On Verification Before Publishing
          </h2>
          <p>
            Every technical guide, specification table, and benchmark on <strong>{SITE.domain}</strong> is tested against
            real sample assets and actual client-side browser encoders before publication. Rather than repeating vague
            marketing numbers, we document realistic file-weight behavior, browser format constraints, and known
            trade-offs honestly.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-editorial text-2xl font-semibold text-[#171614] dark:text-[#f5f3ef]">
            2. Binary &amp; Portal Standard Audits
          </h2>
          <p>
            For Indian recruitment portals (SSC, UPSC, IBPS, NEET, PAN NSDL/UTIITSL), physical print sheets (A4/4×6 at
            300 DPI), and binary headers (JPEG JFIF `APP0`, PNG `pHYs` CRC32, Windows multi-icon `.ico`), specifications
            are audited directly against real file outputs and current official form circulars.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-editorial text-2xl font-semibold text-[#171614] dark:text-[#f5f3ef]">
            3. Corrections &amp; Community Feedback
          </h2>
          <p>
            If an examination board updates its photo KB threshold, pixel ratio, or live-capture policy—or if you spot a
            technical error in any guide—please notify us via our{" "}
            <Link href="/contact" className="text-[#0f6b56] dark:text-[#34d399] underline">Contact page</Link> or email{" "}
            <a href={`mailto:${SITE.email}`} className="text-[#0f6b56] dark:text-[#34d399] underline">{SITE.email}</a>.
            Verified corrections are updated promptly alongside visible revision dates.
          </p>
        </section>
      </article>
    </div>
  );
}
