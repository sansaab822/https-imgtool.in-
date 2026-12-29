import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, ExternalLink, Mail, MapPin, ShieldCheck } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { BLOG_ARTICLES } from "@/lib/blog";
import { SITE } from "@/lib/site";
import { TOOLS_REGISTRY } from "@/lib/tools-registry";

export const metadata: Metadata = {
  title: `${SITE.founder} — Founder & Author at ${SITE.name}`,
  description:
    "Meet Sandeep Singh, the independent developer behind imgtool.in. Inspect how every browser tool and measured benchmark guide is built and verified.",
  alternates: { canonical: SITE.authorUrl },
  openGraph: {
    title: `${SITE.founder} — Founder & Author | ${SITE.name}`,
    description:
      "Independent Indian software developer building zero-upload browser photo, exam ID, and PDF utilities.",
    url: SITE.authorUrl,
    type: "profile",
    images: [{ url: SITE.authorImage, width: 600, height: 600, alt: SITE.founder }],
  },
};

export default function AuthorPage() {
  const featuredTools = TOOLS_REGISTRY.filter((t) =>
    [
      "aadhaar-card-print-setting-a4",
      "pan-card-photo",
      "auto-id-redactor",
      "exam-file-checker",
      "sign-pdf",
      "image-compressor",
    ].includes(t.slug)
  );

  const profileSchema = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    dateCreated: "2026-09-01",
    dateModified: "2026-12-29",
    mainEntity: {
      "@type": "Person",
      "@id": `${SITE.authorUrl}#person`,
      name: SITE.founder,
      alternateName: ["Sandeep", "gyanwithsandip"],
      jobTitle: SITE.founderRole,
      description:
        "Independent web developer and digital educator in India building zero-upload browser photo, exam ID, and PDF utilities alongside lab-tested guides.",
      url: SITE.authorUrl,
      image: `${SITE.url}${SITE.authorImage}`,
      email: SITE.email,
      homeLocation: {
        "@type": "Country",
        name: SITE.location,
      },
      sameAs: [SITE.socials.youtube, SITE.socials.facebook, SITE.socials.instagram],
      worksFor: {
        "@type": "Organization",
        "@id": `${SITE.url}/#organization`,
        name: SITE.name,
        url: SITE.url,
      },
    },
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-12">
      <JsonLd data={profileSchema} />
      <Breadcrumbs items={[{ label: "About", href: "/about" }, { label: SITE.founder }]} />

      {/* Author Header Card */}
      <header className="rounded-2xl border border-[#e5e0d7] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] p-6 sm:p-8 flex flex-col sm:flex-row gap-6 sm:gap-8 items-start">
        <img
          src={SITE.authorImage}
          alt={`${SITE.founder}, Founder and Developer of imgtool.in`}
          width={144}
          height={144}
          className="w-28 h-28 sm:w-36 sm:h-36 rounded-2xl object-cover border border-[#e5e0d7] dark:border-[#2f2c27] shrink-0"
        />
        <div className="space-y-3 min-w-0">
          <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#0f6b56] dark:text-[#34d399]">
            Founder, Developer &amp; Technical Author
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#171614] dark:text-[#f5f3ef] leading-tight">
            {SITE.founder}
          </h1>
          <p className="text-[15.5px] leading-relaxed text-[#4a4640] dark:text-[#cfc9bf]">
            Creator of <strong>imgtool.in</strong> and tech educator at <strong>Gyan With Sandip</strong>. I build
            practical, zero-upload browser tools for Indian government exam forms, Aadhaar/PAN formatting, and everyday
            PDF &amp; photo workflows — paired with benchmark guides tested directly on real files.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1 text-xs font-medium text-[#57534e] dark:text-[#cfc9bf]">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#0f6b56] dark:text-[#34d399]" /> Based in {SITE.location}
            </span>
            <a href={`mailto:${SITE.email}`} className="inline-flex items-center gap-1.5 hover:text-[#0f6b56] underline underline-offset-4">
              <Mail className="w-3.5 h-3.5 text-[#0f6b56] dark:text-[#34d399]" /> {SITE.email}
            </a>
          </div>

          {/* Verified Social Profiles */}
          <div className="flex flex-wrap gap-2.5 pt-2">
            <a
              href={SITE.socials.youtube}
              target="_blank"
              rel="noopener noreferrer me"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-[#faf9f7] dark:bg-[#161513] hover:border-[#0f6b56] text-xs font-semibold text-[#171614] dark:text-[#f5f3ef]"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4 text-rose-600" fill="currentColor" aria-hidden="true">
                <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" />
              </svg>
              YouTube (@gyanwithsandip) <ExternalLink className="w-3 h-3 opacity-60" />
            </a>
            <a
              href={SITE.socials.instagram}
              target="_blank"
              rel="noopener noreferrer me"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-[#faf9f7] dark:bg-[#161513] hover:border-[#0f6b56] text-xs font-semibold text-[#171614] dark:text-[#f5f3ef]"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4 text-pink-600" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <rect x="2" y="2" width="20" height="20" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
              </svg>
              Instagram (@sandeep_decode) <ExternalLink className="w-3 h-3 opacity-60" />
            </a>
            <a
              href={SITE.socials.facebook}
              target="_blank"
              rel="noopener noreferrer me"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-[#faf9f7] dark:bg-[#161513] hover:border-[#0f6b56] text-xs font-semibold text-[#171614] dark:text-[#f5f3ef]"
            >
              Facebook Page <ExternalLink className="w-3 h-3 opacity-60" />
            </a>
          </div>
        </div>
      </header>

      {/* Standards & Testing Notes */}
      <section className="rounded-2xl border border-[#cce3db] dark:border-[#1e4a3d] bg-[#ebf4f1]/60 dark:bg-[#132922]/60 p-6 space-y-3">
        <h2 className="font-editorial text-2xl font-semibold text-[#0b4638] dark:text-[#ccfbf1] flex items-center gap-2">
          <ShieldCheck className="w-5 h-5" /> How I test every tool and article
        </h2>
        <ul className="space-y-2 text-sm sm:text-[15px] leading-relaxed text-[#23433a] dark:text-[#d1fae5] list-disc pl-5">
          <li>
            <strong>Zero remote storage:</strong> Image processing, binary JFIF/PNG DPI patching, local OCR
            (Tesseract.js), and PDF operations (pdf-lib / PDF.js) run in your browser tab memory so personal IDs never
            touch a remote server.
          </li>
          <li>
            <strong>Verified byte &amp; PSNR figures:</strong> Compression charts and KB tables on this site come
            directly from reproducible local runs using <code>sharp</code> (MozJPEG, libwebp, libaom AVIF) — including
            honest caveats where metrics or browser engines have limits.
          </li>
          <li>
            <strong>Clear portal verification:</strong> Read our full{" "}
            <Link href="/editorial-policy" className="underline underline-offset-4 font-semibold">
              Editorial &amp; Testing Policy
            </Link>{" "}
            or reach out anytime via the{" "}
            <Link href="/contact" className="underline underline-offset-4 font-semibold">
              Contact page
            </Link>
            .
          </li>
        </ul>
      </section>

      {/* Key Tools Built */}
      <section className="space-y-4">
        <h2 className="font-editorial text-2xl font-semibold text-[#171614] dark:text-[#f5f3ef]">
          Flagship tools maintained by {SITE.founder}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {featuredTools.map((t) => (
            <Link
              key={t.slug}
              href={`/${t.slug}`}
              className="rounded-xl border border-[#e5e0d7] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] p-4 hover:border-[#0f6b56] transition-colors flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#171614] dark:text-[#f5f3ef] truncate">{t.name}</p>
                <p className="text-xs text-[#6f6960] dark:text-[#9e968b] line-clamp-1 mt-0.5">{t.tagline}</p>
              </div>
              <ArrowRight className="w-4 h-4 text-[#0f6b56] shrink-0" />
            </Link>
          ))}
        </div>
      </section>

      {/* Authored Articles List */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between border-b border-[#e5e0d7] dark:border-[#2f2c27] pb-3">
          <h2 className="font-editorial text-2xl font-semibold text-[#171614] dark:text-[#f5f3ef] flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#0f6b56]" />
            <span>Guides &amp; Benchmarks ({BLOG_ARTICLES.length})</span>
          </h2>
          <Link href="/hi" className="text-xs font-semibold text-[#0f6b56] dark:text-[#34d399] hover:underline">
            हिंदी गाइड हब →
          </Link>
        </div>

        <ul className="divide-y divide-[#ece7de] dark:divide-[#26231f]">
          {BLOG_ARTICLES.map((post) => (
            <li key={post.slug} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <Link
                href={`/blog/${post.slug}`}
                className="font-medium text-[15px] text-[#171614] dark:text-[#f5f3ef] hover:text-[#0f6b56] dark:hover:text-[#34d399]"
              >
                {post.title}
              </Link>
              <span className="text-xs text-[#6f6960] dark:text-[#9e968b] shrink-0">
                {post.category} · {post.updatedAt}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
