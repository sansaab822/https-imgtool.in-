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
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <Breadcrumbs items={[{ label: "Terms of Service" }]} />

      <article className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-10 space-y-6 shadow-sm text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
        <header className="border-b border-slate-200 dark:border-slate-800 pb-6">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Terms of Service
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-2">
            Last Updated: December 15, {SITE.copyrightYear} · {SITE.domain}
          </p>
        </header>

        <section className="space-y-3">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">1. Acceptance &amp; Permissible Use</h2>
          <p>
            By accessing <strong>{SITE.domain}</strong>, you agree to use its free client-side image, document, and PDF
            utilities strictly for lawful personal, academic, or commercial purposes. Because all tools execute locally
            inside your browser with zero file uploads, you retain 100% ownership and sole legal responsibility for all
            files processed on your device.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">2. Authorized PDF Unlocking Policy</h2>
          <p>
            Our <Link href="/pdf-password-remover" className="text-blue-600 dark:text-blue-400 underline">PDF Unlock</Link>{" "}
            utility operates exclusively when the rightful document owner supplies the valid open password (or removes
            owner print flags on documents they legitimately own). You agree never to use any utility on {SITE.domain} to
            violate intellectual property rights, forge government identity documents, or access unauthorized encrypted files.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">3. Service Provided &ldquo;As Is&rdquo;</h2>
          <p>
            All tools and presets on {SITE.domain} are provided free of charge on an &ldquo;as is&rdquo; and &ldquo;as
            available&rdquo; basis without warranties of uninterrupted availability or guarantee of acceptance by
            third-party exam boards, government agencies, or printing presses. Always inspect downloaded outputs
            visually before official submission.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">4. Intellectual Property</h2>
          <p>
            Original guides, tool interfaces, brand assets, and software code on {SITE.domain} belong to {SITE.founder}.
            You may link freely to any tool or guide page, but automated scraping or mirroring of the site&apos;s design
            and written articles without permission is prohibited. For inquiries, email{" "}
            <a href={`mailto:${SITE.email}`} className="text-blue-600 dark:text-blue-400 underline">{SITE.email}</a>.
          </p>
        </section>
      </article>
    </div>
  );
}
