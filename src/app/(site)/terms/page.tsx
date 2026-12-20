import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of Service | imgtool.in",
  description:
    "Terms of Service governing personal and commercial use of imgtool.in's free browser-based image, exam photo, and PDF tools.",
  alternates: { canonical: `${SITE.url}/terms` },
};

export default function TermsPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <Breadcrumbs items={[{ label: "Terms of Service" }]} />

      <article className="editorial-prose space-y-7 text-[#2f2c27] dark:text-[#dcd6cb]">
        <header className="border-b border-[#e5e0d7] dark:border-[#2f2c27] pb-6">
          <h1 className="font-editorial text-4xl sm:text-[42px] font-semibold text-[#171614] dark:text-[#f5f3ef] tracking-tight">
            Terms of Service
          </h1>
          <p className="text-[13px] text-[#6f6960] mt-2">
            Last Updated: December 20, {SITE.copyrightYear} · {SITE.domain}
          </p>
        </header>

        <section className="space-y-3">
          <h2 className="font-editorial text-2xl font-semibold text-[#171614] dark:text-[#f5f3ef]">1. Acceptance &amp; Permissible Use</h2>
          <p>
            By accessing <strong>{SITE.domain}</strong>, you agree to use its free client-side image, document, and PDF
            utilities strictly for lawful personal, academic, or commercial purposes. Because all tools execute locally
            inside your browser with zero file uploads, you retain 100% ownership and sole legal responsibility for all
            files processed on your device.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-editorial text-2xl font-semibold text-[#171614] dark:text-[#f5f3ef]">2. Authorized PDF Unlocking Policy</h2>
          <p>
            Our <Link href="/pdf-password-remover" className="text-[#0f6b56] dark:text-[#34d399] underline">PDF Unlock</Link>{" "}
            utility operates exclusively when the rightful document owner supplies the valid open password (or removes
            owner print flags on documents they legitimately own). You agree never to use any utility on {SITE.domain} to
            violate intellectual property rights, forge government identity documents, or access unauthorized encrypted files.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-editorial text-2xl font-semibold text-[#171614] dark:text-[#f5f3ef]">3. Service Provided &ldquo;As Is&rdquo;</h2>
          <p>
            All tools and presets on {SITE.domain} are provided free of charge on an &ldquo;as is&rdquo; and &ldquo;as
            available&rdquo; basis without warranties of uninterrupted availability or guarantee of acceptance by
            third-party exam boards, government agencies, or printing presses. Always inspect downloaded outputs
            visually before official submission.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-editorial text-2xl font-semibold text-[#171614] dark:text-[#f5f3ef]">4. Intellectual Property</h2>
          <p>
            Original guides, tool interfaces, brand assets, and software code on {SITE.domain} belong to {SITE.founder}.
            You may link freely to any tool or guide page, but automated scraping or mirroring of the site&apos;s design
            and written articles without permission is prohibited. For inquiries, email{" "}
            <a href={`mailto:${SITE.email}`} className="text-[#0f6b56] dark:text-[#34d399] underline">{SITE.email}</a>.
          </p>
        </section>
      </article>
    </div>
  );
}
