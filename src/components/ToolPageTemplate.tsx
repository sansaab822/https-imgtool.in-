import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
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

  const webpageSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${SITE.url}/${tool.slug}#webpage`,
    name: tool.name,
    url: `${SITE.url}/${tool.slug}`,
    description: tool.description,
    inLanguage: "en",
    isPartOf: { "@id": `${SITE.url}/#website` },
    author: {
      "@type": "Person",
      "@id": `${SITE.authorUrl}#person`,
      name: SITE.founder,
      url: SITE.authorUrl,
    },
    publisher: {
      "@type": "Organization",
      "@id": `${SITE.url}/#organization`,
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
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <JsonLd data={[webpageSchema, faqSchema, breadcrumbSchema]} />

      <Breadcrumbs
        items={[
          { label: categoryMeta.shortLabel, href: "/all-image-converters" },
          { label: tool.name },
        ]}
      />

      {/* Calm Tool Header */}
      <header className="mb-8 space-y-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px]">
          <span className="font-semibold uppercase tracking-[0.12em] text-[#0f6b56] dark:text-[#34d399]">
            {categoryMeta.label}
          </span>
          <span className="inline-flex items-center gap-1 text-[#57534e] dark:text-[#cfc9bf]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#0f6b56] dark:text-[#34d399]" /> Zero uploads — runs in browser
          </span>
          <span className="inline-flex items-center gap-1 text-[#6f6960] dark:text-[#9e968b]">
            <WifiOff className="w-3.5 h-3.5" /> Works offline after load
          </span>
        </div>

        <h1 className="font-editorial text-3xl sm:text-[44px] font-semibold text-[#171614] dark:text-[#f5f3ef] leading-[1.1] tracking-[-0.015em]">
          {tool.name}
        </h1>
        <p className="text-[16.5px] sm:text-[17.5px] text-[#4a4640] dark:text-[#cfc9bf] max-w-2xl leading-relaxed">
          {tool.tagline}
        </p>
      </header>

      {/* Interactive Tool Workstation */}
      <section
        aria-label={`${tool.name} interactive tool`}
        className="rounded-2xl border border-[#e5e0d7] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] p-5 sm:p-8 mb-16 shadow-xs"
      >
        <ToolRenderer tool={tool} />
      </section>

      {/* Practical Editorial Documentation */}
      <article className="space-y-14 max-w-4xl">
        {/* Overview */}
        <section className="space-y-5">
          <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#171614] dark:text-[#f5f3ef]">
            About {tool.name}
          </h2>
          {tool.previewImage && (
            <figure className="rounded-2xl overflow-hidden border border-[#e5e0d7] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18]">
              <img
                src={tool.previewImage}
                alt={tool.previewCaption || `${tool.name} visual example`}
                loading="lazy"
                className="w-full h-auto object-cover"
              />
              {tool.previewCaption && (
                <figcaption className="px-4 py-2.5 text-[12.5px] text-[#6f6960] dark:text-[#9e968b] border-t border-[#e5e0d7] dark:border-[#2f2c27]">
                  {tool.previewCaption}
                </figcaption>
              )}
            </figure>
          )}
          {guide.introParagraphs.map((p, idx) => (
            <p key={idx} className="text-[15.5px] text-[#2f2c27] dark:text-[#dcd6cb] leading-[1.75]">
              {p}
            </p>
          ))}
        </section>

        {/* How It Works + Steps */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 pt-8 border-t border-[#e5e0d7] dark:border-[#2f2c27]">
          <section className="space-y-3.5">
            <h2 className="font-editorial text-2xl font-semibold text-[#171614] dark:text-[#f5f3ef]">
              {guide.engineeringHeading}
            </h2>
            {guide.engineeringBody.map((p, idx) => (
              <p key={idx} className="text-[15px] text-[#4a4640] dark:text-[#cfc9bf] leading-[1.7]">
                {p}
              </p>
            ))}
          </section>

          <section className="space-y-4">
            <h2 className="font-editorial text-2xl font-semibold text-[#171614] dark:text-[#f5f3ef]">
              How to use it
            </h2>
            <ol className="space-y-4">
              {guide.steps.map((st, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#171614] dark:bg-[#f5f3ef] text-white dark:text-[#121110] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <div>
                    <h3 className="text-[14.5px] font-semibold text-[#171614] dark:text-[#f5f3ef]">{st.title}</h3>
                    <p className="text-[13.5px] text-[#57534e] dark:text-[#cfc9bf] mt-0.5 leading-relaxed">
                      {st.detail}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>

        {/* Spec Table */}
        <section className="pt-8 border-t border-[#e5e0d7] dark:border-[#2f2c27] space-y-4">
          <h2 className="font-editorial text-2xl font-semibold text-[#171614] dark:text-[#f5f3ef]">
            {guide.specTable.caption}
          </h2>
          <div className="overflow-x-auto rounded-xl border border-[#e5e0d7] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18]">
            <table className="w-full text-left border-collapse text-[13.5px]">
              <thead>
                <tr className="bg-[#f2efe9] dark:bg-[#23211e] border-b border-[#e5e0d7] dark:border-[#2f2c27]">
                  {guide.specTable.headers.map((h) => (
                    <th key={h} className="px-4 py-3 font-semibold text-[#171614] dark:text-[#f5f3ef]">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ece7de] dark:divide-[#26231f]">
                {guide.specTable.rows.map((row, rIdx) => (
                  <tr key={rIdx}>
                    {row.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        className={`px-4 py-3 ${
                          cIdx === 0
                            ? "font-medium text-[#171614] dark:text-[#f5f3ef]"
                            : "text-[#4a4640] dark:text-[#cfc9bf]"
                        }`}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Practical Tips & Honest Caveats */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <section className="rounded-xl border border-[#cce3db] dark:border-[#1e4a3d] bg-[#ebf4f1]/60 dark:bg-[#132922]/60 p-6 space-y-3">
            <h2 className="text-[16px] font-semibold text-[#0b4638] dark:text-[#a7f3d0] flex items-center gap-2">
              <Lightbulb className="w-4 h-4 shrink-0" />
              Practical tips
            </h2>
            <ul className="space-y-2.5 text-[14px] text-[#23433a] dark:text-[#d1fae5]">
              {guide.proTips.map((tip, i) => (
                <li key={i} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#0f6b56] dark:text-[#34d399] shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{tip}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-xl border border-[#ebd9b8] dark:border-[#533c1b] bg-[#fbf6ea] dark:bg-[#231b11] p-6 space-y-3">
            <h2 className="text-[16px] font-semibold text-[#78350f] dark:text-[#fcd34d] flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              Good to know &amp; limitations
            </h2>
            <ul className="space-y-2.5 text-[14px] text-[#5c3a14] dark:text-[#fde68a]">
              {guide.limitations.map((lim, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#b45309] shrink-0 mt-2" />
                  <span className="leading-relaxed">{lim}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* FAQ */}
        <section className="pt-8 border-t border-[#e5e0d7] dark:border-[#2f2c27] space-y-4">
          <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#171614] dark:text-[#f5f3ef]">
            Frequently asked questions
          </h2>
          <div className="divide-y divide-[#e5e0d7] dark:divide-[#2f2c27] border-y border-[#e5e0d7] dark:border-[#2f2c27]">
            {guide.faqs.map((faq, idx) => (
              <details key={idx} open={idx === 0} className="group py-4">
                <summary className="flex items-center justify-between gap-4 cursor-pointer list-none font-semibold text-[15px] text-[#171614] dark:text-[#f5f3ef]">
                  <span>{faq.q}</span>
                  <ChevronDown className="w-4 h-4 text-[#6f6960] group-open:rotate-180 transition-transform shrink-0" />
                </summary>
                <p className="mt-2 text-[14.5px] text-[#4a4640] dark:text-[#cfc9bf] leading-[1.7]">
                  {faq.a}
                </p>
              </details>
            ))}
          </div>
        </section>

        {/* Related Tools & Reading */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-6">
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-baseline justify-between">
              <h2 className="font-editorial text-2xl font-semibold text-[#171614] dark:text-[#f5f3ef]">Related tools</h2>
              <Link href="/all-image-converters" className="text-[13px] font-semibold text-[#0f6b56] dark:text-[#34d399] hover:underline inline-flex items-center gap-1">
                All {TOOLS_REGISTRY.length} tools <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {relatedTools.map((rt) => (
                <Link
                  key={rt.slug}
                  href={`/${rt.slug}`}
                  className="p-3.5 rounded-xl border border-[#e5e0d7] dark:border-[#2f2c27] hover:border-[#0f6b56] transition-colors flex items-start gap-3 bg-white dark:bg-[#1b1a18]"
                >
                  <ToolIcon name={rt.icon} className="w-4 h-4 text-[#0f6b56] dark:text-[#34d399] shrink-0 mt-1" />
                  <div className="min-w-0">
                    <p className="text-[14px] font-semibold text-[#171614] dark:text-[#f5f3ef] truncate">{rt.name}</p>
                    <p className="text-[12.5px] text-[#6f6960] dark:text-[#9e968b] line-clamp-2 mt-0.5">{rt.tagline}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="font-editorial text-2xl font-semibold text-[#171614] dark:text-[#f5f3ef] flex items-center gap-2">
              <BookOpen className="w-4.5 h-4.5 text-[#0f6b56] dark:text-[#34d399]" />
              <span>Related guides</span>
            </h2>
            <div className="divide-y divide-[#e5e0d7] dark:divide-[#2f2c27] border-t border-[#e5e0d7] dark:border-[#2f2c27]">
              {relatedBlogs.map((post) => (
                <Link
                  key={post.slug}
                  href={`/blog/${post.slug}`}
                  className="block py-3 group"
                >
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#0f6b56] dark:text-[#34d399]">
                    {post.category} · {post.readingMinutes} min
                  </span>
                  <p className="text-[14px] font-semibold text-[#171614] dark:text-[#f5f3ef] group-hover:text-[#0f6b56] mt-0.5 line-clamp-2">
                    {post.title}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </article>
    </div>
  );
}
