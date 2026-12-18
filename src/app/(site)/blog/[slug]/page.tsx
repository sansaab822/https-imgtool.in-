import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Calendar, CheckCircle2, Clock, User } from "lucide-react";
import { BlogCoverArt } from "@/components/BlogCoverArt";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { ToolIcon } from "@/components/ToolIcon";
import { BLOG_ARTICLES, BLOG_BY_SLUG } from "@/lib/blog";
import { SITE } from "@/lib/site";
import { TOOL_BY_SLUG } from "@/lib/tools-registry";

export const dynamicParams = false;

export function generateStaticParams() {
  return BLOG_ARTICLES.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = BLOG_BY_SLUG[slug];
  if (!post) return {};

  const url = `${SITE.url}/blog/${post.slug}`;
  return {
    title: post.seoTitle,
    description: post.seoDescription,
    alternates: { canonical: url },
    openGraph: {
      title: post.seoTitle,
      description: post.seoDescription,
      url,
      type: "article",
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      authors: [post.author],
    },
  };
}

export default async function BlogArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = BLOG_BY_SLUG[slug];
  if (!post) notFound();

  const relatedTools = post.relatedToolSlugs.map((s) => TOOL_BY_SLUG[s]).filter(Boolean);
  const morePosts = BLOG_ARTICLES.filter((p) => p.slug !== post.slug).slice(0, 3);

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.seoDescription,
    image: `${SITE.url}${post.coverImage}`,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    author: { "@type": "Person", name: post.author },
    publisher: {
      "@type": "Organization",
      name: SITE.name,
      url: SITE.url,
      logo: { "@type": "ImageObject", url: `${SITE.url}/favicon.svg` },
    },
    mainEntityOfPage: `${SITE.url}/blog/${post.slug}`,
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <JsonLd data={articleSchema} />
      <Breadcrumbs items={[{ label: "Blog", href: "/blog" }, { label: post.title }]} />

      <article className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
        <BlogCoverArt
          category={post.category}
          title={post.title}
          coverImage={post.coverImage}
          coverAlt={post.coverAlt}
        />

        <div className="p-6 sm:p-10 space-y-8">
          {/* Header Meta */}
          <header className="space-y-4 border-b border-slate-200 dark:border-slate-800 pb-6">
            <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight">
              {post.title}
            </h1>
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
              {post.summary}
            </p>
            <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-200">
                <User className="w-4 h-4 text-blue-600" /> {post.author}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-blue-600" /> Updated {post.updatedAt}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-blue-600" /> {post.readingMinutes} min read
              </span>
            </div>
          </header>

          {/* Optional Key Takeaways */}
          {post.keyTakeaways && post.keyTakeaways.length > 0 && (
            <section className="rounded-2xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-800/60 p-5 sm:p-6 space-y-3">
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-blue-800 dark:text-blue-300">
                Key Takeaways
              </h2>
              <ul className="space-y-2 text-sm text-slate-800 dark:text-slate-200">
                {post.keyTakeaways.map((item, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-1" />
                    <span className="leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Body Sections */}
          <div className="space-y-8">
            {post.sections.map((sec, idx) => (
              <section key={idx} className="space-y-4">
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                  {sec.heading}
                </h2>
                {sec.paragraphs.map((p, pIdx) => (
                  <p key={pIdx} className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
                    {p}
                  </p>
                ))}
                {sec.image && (
                  <figure className="my-5 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
                    <img
                      src={sec.image.src}
                      alt={sec.image.alt}
                      loading="lazy"
                      className="w-full h-auto object-cover"
                    />
                    <figcaption className="px-4 py-2.5 text-xs text-slate-600 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800">
                      {sec.image.caption}
                    </figcaption>
                  </figure>
                )}
                {sec.bullets && (
                  <ul className="space-y-2 pl-1 text-sm sm:text-base text-slate-700 dark:text-slate-300">
                    {sec.bullets.map((b, bIdx) => (
                      <li key={bIdx} className="flex items-start gap-2.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-600 shrink-0 mt-2.5" />
                        <span className="leading-relaxed">{b}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {sec.table && (
                  <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
                    <table className="w-full text-left border-collapse text-xs sm:text-sm">
                      <thead>
                        <tr className="bg-slate-100 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
                          {sec.table.headers.map((h) => (
                            <th key={h} className="px-4 py-3 font-bold text-slate-800 dark:text-slate-200">
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                        {sec.table.rows.map((row, rIdx) => (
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
                )}
                {sec.callout && (
                  <div className="rounded-2xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/30 p-5">
                    <p className="text-sm font-bold text-emerald-900 dark:text-emerald-200">{sec.callout.title}</p>
                    <p className="mt-1 text-sm text-emerald-800 dark:text-emerald-300 leading-relaxed">{sec.callout.body}</p>
                  </div>
                )}
              </section>
            ))}
          </div>

          {/* Related Interactive Tools */}
          {relatedTools.length > 0 && (
            <section className="border-t border-slate-200 dark:border-slate-800 pt-8 space-y-4">
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                Try the Tools Mentioned in This Guide
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {relatedTools.map((tool) => (
                  <Link
                    key={tool.slug}
                    href={`/${tool.slug}`}
                    className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-blue-500 transition-colors flex items-start gap-3 bg-slate-50 dark:bg-slate-950/60"
                  >
                    <span className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                      <ToolIcon name={tool.icon} className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 dark:text-white">{tool.name}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-0.5">{tool.tagline}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Author Bio */}
          <footer className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Written &amp; Tested By</p>
              <p className="text-sm font-extrabold text-slate-900 dark:text-white mt-0.5">{post.author} — {post.authorRole}</p>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                Every workflow in this guide is tested directly against imgtool.in&apos;s browser utilities.{" "}
                <Link href="/editorial-policy" className="text-blue-600 hover:underline">Read Editorial Policy</Link>.
              </p>
            </div>
            <Link href="/blog" className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 dark:text-blue-400 shrink-0">
              <ArrowLeft className="w-3.5 h-3.5" /> All Guides
            </Link>
          </footer>
        </div>
      </article>

      {/* More Guides */}
      <section className="mt-10 space-y-4">
        <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Continue Reading</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {morePosts.map((m) => (
            <Link key={m.slug} href={`/blog/${m.slug}`} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 hover:border-blue-500 transition-colors">
              <span className="text-[10px] font-bold uppercase text-blue-600 dark:text-blue-400">{m.category}</span>
              <p className="text-sm font-bold text-slate-900 dark:text-white mt-1 line-clamp-2">{m.title}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400">
                Read <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
