import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Cpu,
  IdCard,
  Lock,
  ShieldCheck,
  Sparkles,
  WifiOff,
  Zap,
} from "lucide-react";
import { BlogCoverArt } from "@/components/BlogCoverArt";
import { HomeQuickDrop } from "@/components/HomeQuickDrop";
import { HomeWorkspace } from "@/components/HomeWorkspace";
import { JsonLd } from "@/components/JsonLd";
import { ToolIcon } from "@/components/ToolIcon";
import { BLOG_ARTICLES } from "@/lib/blog";
import { SITE } from "@/lib/site";
import { getToolsByCategory, TOOLS_REGISTRY } from "@/lib/tools-registry";

export const metadata: Metadata = {
  title: `${SITE.name} (${SITE.domain}) — ${TOOLS_REGISTRY.length} Free Private Image, Exam Photo & PDF Tools`,
  description: SITE.description,
  alternates: { canonical: `${SITE.url}/` },
  openGraph: {
    title: `${SITE.name} — Private Browser-Side Image, Exam Photo & PDF Studio`,
    description: SITE.description,
    url: `${SITE.url}/`,
    siteName: SITE.name,
    type: "website",
  },
};

const HOME_FAQS = [
  {
    q: "Are my photos, Aadhaar scans, or PDFs ever uploaded to imgtool.in servers?",
    a: "Never. Every single tool on imgtool.in executes inside your browser tab's memory using HTML5 Canvas, WebAssembly, PDF.js, and pdf-lib. You can verify this anytime by disconnecting Wi-Fi after loading any page or inspecting the Network tab in Developer Tools.",
  },
  {
    q: "Does imgtool.in add watermarks or enforce daily file limits?",
    a: "No. Every single utility is completely free, requires zero account registration, and exports unwatermarked files with no daily quotas.",
  },
  {
    q: "Can imgtool.in convert Apple iPhone HEIC photos and AVIF files?",
    a: "Yes. Our HEIC to JPG/PNG and AVIF to JPG/PNG converters decode Apple and next-gen web formats directly inside browser RAM.",
  },
  {
    q: "Do the PAN Card, SSC, and DPI tools write real 300 DPI / 600 DPI metadata?",
    a: "Yes. Unlike standard Canvas exports that revert to 72/96 DPI, our binary JFIF APP0 and PNG pHYs header editor writes authentic 200, 300, or 600 DPI metadata directly into output files.",
  },
  {
    q: "How does imgtool.in hit strict 20KB or 50KB portal targets without blurry blocks?",
    a: "Our Exact Target KB solver pairs proportional resolution scaling with an 8-pass quality binary search so portraits stay clear and sharp below strict KB ceilings.",
  },
];

export default function HomePage() {
  const examTools = getToolsByCategory("exam-id");
  const featuredGuides = BLOG_ARTICLES.slice(0, 6);

  const webSiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE.name,
    alternateName: SITE.domain,
    url: SITE.url,
    description: SITE.description,
  };

  const orgSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE.name,
    url: SITE.url,
    logo: `${SITE.url}/favicon.svg`,
    founder: {
      "@type": "Person",
      name: SITE.founder,
    },
    contactPoint: {
      "@type": "ContactPoint",
      email: SITE.email,
      contactType: "customer support",
    },
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: HOME_FAQS.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <div>
      <JsonLd data={[webSiteSchema, orgSchema, faqSchema]} />

      {/* Hero Section */}
      <section className="hero-grid border-b border-slate-200 dark:border-slate-800/80 bg-gradient-to-b from-white via-slate-50/90 to-slate-100/60 dark:from-slate-950 dark:via-slate-950 dark:to-slate-900/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
          <div className="max-w-4xl">
            <div className="inline-flex flex-wrap items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-bold mb-6">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>100% Client-Side RAM Execution · Zero Cloud Uploads · {TOOLS_REGISTRY.length} Free Tools</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-[1.08]">
              Private Image, ID Photo &amp; PDF Tools{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-teal-500">
                Built Inside Your Browser
              </span>
            </h1>

            <p className="mt-5 text-base sm:text-xl text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed">
              Compress portraits under 50KB, format 300 DPI PAN and passport sheets, scrub hidden GPS metadata,
              convert HEIC/WebP/AVIF batches, and merge or split confidential PDFs—without uploading a single byte to
              any server.
            </p>

            {/* Quick Launch Shortcuts */}
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/image-compressor"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-sm shadow-blue-600/20 transition-colors"
              >
                <Zap className="w-4 h-4" /> Compress Images
              </Link>
              <Link
                href="/government-photo-resizer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm shadow-sm transition-colors"
              >
                <IdCard className="w-4 h-4" /> Exam &amp; ID Photo Desk
              </Link>
              <Link
                href="/merge-pdf"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-blue-500 text-slate-800 dark:text-slate-100 font-semibold text-sm transition-colors"
              >
                PDF Suite <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Trust Metrics */}
            <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-3xl">
              {[
                { label: "Browser Utilities", value: `${TOOLS_REGISTRY.length} Tools` },
                { label: "Server File Uploads", value: "0 Bytes" },
                { label: "Account Sign-Up", value: "Never Needed" },
                { label: "Technical Guides", value: `${BLOG_ARTICLES.length} Articles` },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white/80 dark:bg-slate-900/70 px-4 py-3"
                >
                  <p className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">{stat.value}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>

          <HomeQuickDrop />
        </div>
      </section>

      {/* Main Tool Directory */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14" aria-labelledby="all-tools-heading">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 id="all-tools-heading" className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Explore All {TOOLS_REGISTRY.length} Browser Workstations
            </h2>
            <p className="mt-1.5 text-sm sm:text-base text-slate-600 dark:text-slate-400">
              Every utility includes step-by-step specs, format tables, and zero-upload execution.
            </p>
          </div>
          <Link
            href="/all-image-converters"
            className="text-sm font-bold text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1 shrink-0"
          >
            View Complete Directory <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <HomeWorkspace />
      </section>

      {/* Spotlight: India Govt Exam, PAN & Passport Print Desk */}
      <section className="border-y border-slate-200 dark:border-slate-800 bg-emerald-50/40 dark:bg-emerald-950/15 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-8">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300 text-xs font-bold uppercase tracking-wider mb-3">
              <Sparkles className="w-3.5 h-3.5" /> Dedicated Identity &amp; Form Suite
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Precision Exam, PAN, Passport &amp; Aadhaar Print Tools
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Official portals reject valid photos for missing 300 DPI binary tags, slightly oversized KB counts, or gray
              paper shadows behind signatures. Our local ID desk solves every technical requirement in seconds without
              exposing candidate photos or Aadhaar cards online.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {examTools.map((tool) => (
              <Link
                key={tool.slug}
                href={`/${tool.slug}`}
                className="rounded-2xl border border-emerald-200/80 dark:border-emerald-800/50 bg-white dark:bg-slate-900 p-4 hover:border-emerald-500 hover:shadow-md transition-all"
              >
                <div className="flex items-center gap-2.5 mb-2">
                  <span className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                    <ToolIcon name={tool.icon} className="w-4 h-4" />
                  </span>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">{tool.shortName}</h3>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{tool.tagline}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Architecture & Privacy Proof */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          <div className="space-y-4">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              How imgtool.in Works: Zero Server Storage by Design
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Traditional free image and PDF converters upload your private files to remote cloud servers, process them
              in shared backend queues, and serve temporary download links. That model forces you to trust third-party
              retention logs with family photos, bank PDFs, signatures, and identity cards.
            </p>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              <strong>imgtool.in</strong> runs purely in browser compute: local HTML5 Canvas, WebAssembly HEIC
              decoders, binary JFIF/PNG/EXIF byte patchers, Mozilla PDF.js, and structural `pdf-lib` assemble every
              output directly in your device RAM.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
                <Lock className="w-5 h-5 text-blue-600 dark:text-blue-400 mb-2" />
                <p className="text-sm font-bold">Private RAM Pipeline</p>
                <p className="text-xs text-slate-500 mt-1">Files never leave your computer or phone tab.</p>
              </div>
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
                <WifiOff className="w-5 h-5 text-emerald-600 dark:text-emerald-400 mb-2" />
                <p className="text-sm font-bold">Airplane-Mode Ready</p>
                <p className="text-xs text-slate-500 mt-1">Disconnect Wi-Fi after loading; tools keep working.</p>
              </div>
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
                <Cpu className="w-5 h-5 text-violet-600 dark:text-violet-400 mb-2" />
                <p className="text-sm font-bold">Zero Upload Wait</p>
                <p className="text-xs text-slate-500 mt-1">Even 40 MB PDFs load instantaneously without slow uploads.</p>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-7 space-y-4">
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Quick Format &amp; Quality Decision Matrix
            </h3>
            <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
                    <th className="px-3.5 py-2.5 font-bold">Goal</th>
                    <th className="px-3.5 py-2.5 font-bold">Best Format</th>
                    <th className="px-3.5 py-2.5 font-bold">Recommended Tool</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  <tr>
                    <td className="px-3.5 py-2.5 font-semibold">Exam / PAN / Visa Portal</td>
                    <td className="px-3.5 py-2.5">JPG (20–50 KB)</td>
                    <td className="px-3.5 py-2.5"><Link href="/government-photo-resizer" className="text-blue-600 hover:underline font-semibold">Govt Photo Resizer</Link></td>
                  </tr>
                  <tr>
                    <td className="px-3.5 py-2.5 font-semibold">Fast Blog &amp; Core Web Vitals</td>
                    <td className="px-3.5 py-2.5">WebP (80%–85%)</td>
                    <td className="px-3.5 py-2.5"><Link href="/png-to-webp" className="text-blue-600 hover:underline font-semibold">PNG / JPG to WebP</Link></td>
                  </tr>
                  <tr>
                    <td className="px-3.5 py-2.5 font-semibold">Transparent Signatures &amp; Logos</td>
                    <td className="px-3.5 py-2.5">PNG (Alpha)</td>
                    <td className="px-3.5 py-2.5"><Link href="/signature-to-transparent-png" className="text-blue-600 hover:underline font-semibold">Signature Cleaner</Link></td>
                  </tr>
                  <tr>
                    <td className="px-3.5 py-2.5 font-semibold">iPhone Photos for Windows/Forms</td>
                    <td className="px-3.5 py-2.5">JPG (92%)</td>
                    <td className="px-3.5 py-2.5"><Link href="/heic-to-jpg" className="text-blue-600 hover:underline font-semibold">HEIC to JPG</Link></td>
                  </tr>
                  <tr>
                    <td className="px-3.5 py-2.5 font-semibold">Hiding Sensitive IDs &amp; GPS</td>
                    <td className="px-3.5 py-2.5">Blackout PNG/JPG</td>
                    <td className="px-3.5 py-2.5"><Link href="/blur-face" className="text-blue-600 hover:underline font-semibold">Blur &amp; Redact</Link></td>
                  </tr>
                </tbody>
              </table>
            </div>
            <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
              <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Every tool preserves crisp pixel edges with zero forced sign-ups.</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Batch ZIP export included across compressors, resizers, converters &amp; PDF tools.</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Editorial Blog Highlights */}
      <section className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2.5">
                <BookOpen className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                <span>In-Depth Guides &amp; Benchmarks</span>
              </h2>
              <p className="mt-1.5 text-sm sm:text-base text-slate-600 dark:text-slate-400">
                Practical engineering tutorials covering compression math, 300 DPI rules, redaction security, and exam portal specs.
              </p>
            </div>
            <Link href="/blog" className="text-sm font-bold text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1 shrink-0">
              Read All {BLOG_ARTICLES.length} Guides <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredGuides.map((post) => (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden hover:shadow-lg hover:-translate-y-0.5 transition-all flex flex-col"
              >
                <BlogCoverArt
                  category={post.category}
                  title={post.title}
                  coverImage={post.coverImage}
                  coverAlt={post.coverAlt}
                  compact
                />
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">
                      {post.readingMinutes} min read · Updated {post.updatedAt}
                    </p>
                    <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-3 leading-relaxed">
                      {post.summary}
                    </p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-blue-600 dark:text-blue-400">
                    Read Guide <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Homepage FAQs */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white text-center mb-8">
          Frequently Asked Questions
        </h2>
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-6 sm:px-8 divide-y divide-slate-200 dark:divide-slate-800">
          {HOME_FAQS.map((faq, idx) => (
            <details key={idx} open={idx === 0} className="group py-5">
              <summary className="flex items-center justify-between gap-4 cursor-pointer list-none font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                <span>{faq.q}</span>
                <ChevronDown className="w-4 h-4 text-slate-400 group-open:rotate-180 transition-transform shrink-0" />
              </summary>
              <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{faq.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
