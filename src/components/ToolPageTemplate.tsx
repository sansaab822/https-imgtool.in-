import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Cpu,
  Lightbulb,
  ShieldCheck,
  WifiOff,
} from "lucide-react";
import { BLOG_BY_SLUG } from "@/lib/blog";
import { SITE } from "@/lib/site";
import { getToolGuide } from "@/lib/tool-guides";
import { CATEGORY_META, TOOL_BY_SLUG, TOOLS_REGISTRY, type ToolDefinition } from "@/lib/tools-registry";
import { Breadcrumbs } from "./Breadcrumbs";
import { JsonLd } from "./JsonLd";
import { ToolIcon } from "./ToolIcon";
import { ToolRenderer } from "./tools/ToolRenderer";

export function ToolPageTemplate({ tool }: { tool: ToolDefinition }) {
  const guide = getToolGuide(tool.slug);
  const categoryMeta = CATEGORY_META[tool.category];
  const relatedTools = tool.relatedSlugs.map((s) => TOOL_BY_SLUG[s]).filter(Boolean);
  const relatedBlogs = tool.relatedBlogSlugs.map((s) => BLOG_BY_SLUG[s]).filter(Boolean);

  const softwareSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: tool.name,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Web Browser",
    url: `${SITE.url}/${tool.slug}`,
    description: tool.description,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    publisher: {
      "@type": "Organization",
      name: SITE.name,
      url: SITE.url,
    },
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: guide.faqs.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.a,
      },
    })),
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE.url },
      { "@type": "ListItem", position: 2, name: categoryMeta.shortLabel, item: `${SITE.url}/all-image-converters` },
      { "@type": "ListItem", position: 3, name: tool.name, item: `${SITE.url}/${tool.slug}` },
    ],
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <JsonLd data={[softwareSchema, faqSchema, breadcrumbSchema]} />

      <Breadcrumbs
        items={[
          { label: categoryMeta.shortLabel, href: "/all-image-converters" },
          { label: tool.name },
        ]}
      />

      {/* Tool Header */}
      <div className="mb-8">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-bold ${categoryMeta.accentClass}`}>
            <ToolIcon name={tool.icon} className="w-3.5 h-3.5" />
            {categoryMeta.label}
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
            <ShieldCheck className="w-3.5 h-3.5" /> 100% Client-Side RAM
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 text-xs font-medium">
            <WifiOff className="w-3.5 h-3.5" /> Works Offline After Load
          </span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          {tool.name}
        </h1>
        <p className="mt-2.5 text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed">
          {tool.tagline}
        </p>
      </div>

      {/* Interactive Tool Workstation */}
      <section aria-label={`${tool.name} interactive tool`} className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 p-5 sm:p-7 shadow-sm mb-14">
        <ToolRenderer tool={tool} />
      </section>

      {/* Rich Editorial Guide & Reference Documentation */}
      <article className="space-y-12">
        {/* Overview */}
        <section className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-6 sm:p-8 space-y-5">
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Why Use {tool.name} on imgtool.in?
          </h2>
          {tool.previewImage && (
            <figure className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
              <img
                src={tool.previewImage}
                alt={tool.previewCaption || `${tool.name} visual workflow example`}
                loading="lazy"
                className="w-full max-h-[420px] object-contain mx-auto"
              />
              {tool.previewCaption && (
                <figcaption className="px-4 py-2.5 text-xs text-slate-600 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800 text-center">
                  {tool.previewCaption}
                </figcaption>
              )}
            </figure>
          )}
          {guide.introParagraphs.map((p, idx) => (
            <p key={idx} className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
              {p}
            </p>
          ))}
        </section>

        {/* Engineering & How To Steps */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-6 sm:p-8 space-y-4">
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Cpu className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" />
              <span>{guide.engineeringHeading}</span>
            </h2>
            {guide.engineeringBody.map((p, idx) => (
              <p key={idx} className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
                {p}
              </p>
            ))}
          </section>

          <section className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-6 sm:p-8 space-y-4">
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
              Step-by-Step Instructions
            </h2>
            <ol className="space-y-4">
              {guide.steps.map((st, idx) => (
                <li key={idx} className="flex items-start gap-3.5">
                  <span className="w-7 h-7 rounded-full bg-blue-600 text-white text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <div>
                    <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">{st.title}</h3>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                      {st.detail}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>

        {/* Technical Specification Table */}
        <section className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-6 sm:p-8">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white mb-4">
            {guide.specTable.caption}
          </h2>
          <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-100 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
                  {guide.specTable.headers.map((h) => (
                    <th key={h} className="px-4 py-3 font-bold text-slate-800 dark:text-slate-200">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {guide.specTable.rows.map((row, rIdx) => (
                  <tr key={rIdx} className="odd:bg-white even:bg-slate-50/70 dark:odd:bg-slate-900/40 dark:even:bg-slate-950/40">
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} className={`px-4 py-3 ${cIdx === 0 ? "font-semibold text-slate-900 dark:text-white" : "text-slate-600 dark:text-slate-300"}`}>
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Practical Pro Tips & Honest Limitations */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-emerald-50/50 dark:bg-emerald-950/20 p-6 sm:p-8 space-y-3">
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              Practical Pro Tips
            </h2>
            <ul className="space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
              {guide.proTips.map((tip, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-1" />
                  <span className="leading-relaxed">{tip}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-amber-50/50 dark:bg-amber-950/20 p-6 sm:p-8 space-y-3">
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400" />
              Known Limitations & Engineering Notes
            </h2>
            <ul className="space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
              {guide.limitations.map((lim, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0 mt-2" />
                  <span className="leading-relaxed">{lim}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* FAQs */}
        <section className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-6 sm:p-8 space-y-4">
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            Frequently Asked Questions
          </h2>
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {guide.faqs.map((faq, idx) => (
              <details key={idx} open={idx === 0} className="group py-4">
                <summary className="flex items-center justify-between gap-4 cursor-pointer list-none font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                  <span>{faq.q}</span>
                  <ChevronDown className="w-4 h-4 text-slate-400 group-open:rotate-180 transition-transform shrink-0" />
                </summary>
                <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {faq.a}
                </p>
              </details>
            ))}
          </div>
        </section>

        {/* Related Tools & Guides */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-6 sm:p-7">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">Related Tools</h2>
              <Link href="/all-image-converters" className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1">
                Explore All {TOOLS_REGISTRY.length} Tools <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {relatedTools.map((rt) => (
                <Link
                  key={rt.slug}
                  href={`/${rt.slug}`}
                  className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-blue-500 transition-colors flex items-start gap-3 bg-slate-50/70 dark:bg-slate-950/60"
                >
                  <span className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                    <ToolIcon name={rt.icon} className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{rt.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-0.5">{rt.tagline}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-6 sm:p-7">
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2 mb-4">
              <BookOpen className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <span>Recommended Guides</span>
            </h2>
            <div className="space-y-3">
              {relatedBlogs.map((post) => (
                <Link
                  key={post.slug}
                  href={`/blog/${post.slug}`}
                  className="block p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-blue-500 transition-colors bg-slate-50/70 dark:bg-slate-950/60"
                >
                  <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                    {post.category} · {post.readingMinutes} min read
                  </span>
                  <p className="text-sm font-bold text-slate-900 dark:text-white mt-1 line-clamp-2">{post.title}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </article>
    </div>
  );
}
