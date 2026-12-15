import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Code2, ShieldCheck, Sparkles } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { SITE } from "@/lib/site";
import { TOOLS_REGISTRY } from "@/lib/tools-registry";

export const metadata: Metadata = {
  title: "About imgtool.in — Built by Sandeep Singh in India",
  description:
    "Learn why Sandeep Singh built imgtool.in: a fast, zero-upload browser workstation for image editing, government exam photo specs, format conversion, and PDF tools.",
  alternates: { canonical: `${SITE.url}/about` },
};

export default function AboutPage() {
  const aboutSchema = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: "About imgtool.in",
    url: `${SITE.url}/about`,
    mainEntity: {
      "@type": "Organization",
      name: SITE.name,
      url: SITE.url,
      founder: { "@type": "Person", name: SITE.founder },
    },
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <JsonLd data={aboutSchema} />
      <Breadcrumbs items={[{ label: "About Us" }]} />

      <article className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-10 space-y-8 shadow-sm">
        <header className="space-y-3 border-b border-slate-200 dark:border-slate-800 pb-6">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5" /> Our Story &amp; Architecture
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Hi, I&apos;m {SITE.founder}. I Built imgtool.in.
          </h1>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
            A fast, transparent, zero-upload browser workstation created in India for students, developers, photographers,
            and everyday users tired of spammy file-upload sites.
          </p>
        </header>

        <section className="space-y-4 text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Why This Site Exists</h2>
          <p>
            imgtool.in started after a frustrating afternoon helping a relative resize a passport photograph, clean a
            scanned signature, and compress a PDF under 50 KB for a government application form. Nearly every top search
            result demanded uploading private identity documents onto remote servers, forced intrusive countdown timers,
            blurred portraits at random quality sliders, or failed silent 300 DPI metadata checks.
          </p>
          <p>
            Modern browsers are already astonishingly capable compute engines. HTML5 Canvas, WebAssembly codecs,
            binary JPEG/PNG byte manipulation, Mozilla PDF.js, and `pdf-lib` let every single one of those tasks run
            instantaneously inside your own device&apos;s RAM—with zero server storage and zero data risk.
          </p>
        </section>

        <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-5 space-y-2">
            <ShieldCheck className="w-6 h-6 text-emerald-600" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Zero-Upload Privacy First</h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Your photos, Aadhaar cards, signatures, and bank PDFs never touch an imgtool.in disk or database. Even
              if you cut internet connectivity after opening a page, processing continues locally.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-5 space-y-2">
            <Code2 className="w-6 h-6 text-blue-600" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Depth Over Filler</h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Every single one of our {TOOLS_REGISTRY.length} utilities pairs clean deterministic browser code with
              transparent specification tables, engineering explanations, and honest documentation.
            </p>
          </div>
        </section>

        <section className="space-y-3 text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">How imgtool.in Stays Free</h2>
          <p>
            Hosting static pages and serving browser bundles stays lean precisely because we do not pay for massive
            cloud GPU or file-storage servers to process your images—your own device supplies the compute power.
            Editorial guides and non-intrusive advertising (via Google AdSense) cover domain, CDN, and ongoing
            engineering maintenance without locking tools behind paywalls or forced sign-ups.
          </p>
        </section>

        <div className="border-t border-slate-200 dark:border-slate-800 pt-6 flex flex-wrap gap-3">
          <Link href="/all-image-converters" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold">
            Explore All {TOOLS_REGISTRY.length} Tools <ArrowRight className="w-4 h-4" />
          </Link>
          <Link href="/contact" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold">
            Get in Touch
          </Link>
        </div>
      </article>
    </div>
  );
}
