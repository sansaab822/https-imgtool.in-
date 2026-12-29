import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Calendar, Clock, ShieldCheck, User } from "lucide-react";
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
      images: [{ url: post.coverImage, alt: post.coverAlt || post.title }],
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
    author: {
      "@type": "Person",
      "@id": `${SITE.authorUrl}#person`,
      name: post.author,
      url: SITE.authorUrl,
      image: `${SITE.url}${SITE.authorImage}`,
    },
    publisher: {
      "@type": "Organization",
      "@id": `${SITE.url}/#organization`,
      name: SITE.name,
      url: SITE.url,
      logo: { "@type": "ImageObject", url: `${SITE.url}/icon-512.png` },
    },
    mainEntityOfPage: `${SITE.url}/blog/${post.slug}`,
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <JsonLd data={articleSchema} />
      <Breadcrumbs items={[{ label: "Blog", href: "/blog" }, { label: post.title }]} />

      <article className="editorial-prose">
        <header className="space-y-4 mb-8">
          <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#0f6b56] dark:text-[#34d399]">
            {post.category}
          </p>
          <h1 className="font-editorial text-3xl sm:text-[42px] font-semibold text-[#171614] dark:text-[#f5f3ef] leading-[1.12] tracking-[-0.015em]">
            {post.title}
          </h1>
          <p className="text-[18px] text-[#4a4640] dark:text-[#cfc9bf] leading-[1.6]">{post.summary}</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-[13px] text-[#6f6960] dark:text-[#9e968b] border-y border-[#e5e0d7] dark:border-[#2f2c27] py-3">
            <Link
              href="/author/sandeep-singh"
              className="inline-flex items-center gap-1.5 font-medium text-[#171614] dark:text-[#f5f3ef] hover:text-[#0f6b56] dark:hover:text-[#34d399]"
            >
              <User className="w-3.5 h-3.5 text-[#0f6b56] dark:text-[#34d399]" /> {post.author}
            </Link>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" /> Updated {post.updatedAt}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" /> {post.readingMinutes} min read
            </span>
          </div>
        </header>

        <div className="rounded-2xl overflow-hidden border border-[#e5e0d7] dark:border-[#2f2c27] mb-9">
          <BlogCoverArt
            category={post.category}
            title={post.title}
            coverImage={post.coverImage}
            coverAlt={post.coverAlt}
          />
        </div>

        {/* Short Table of Contents for longer reads */}
        {post.sections.length >= 3 && (
          <nav
            aria-label="In this article"
            className="mb-9 rounded-xl border border-[#e5e0d7] dark:border-[#2f2c27] bg-[#f2efe9]/70 dark:bg-[#1b1a18] p-5"
          >
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6f6960] dark:text-[#9e968b] mb-2.5">
              In this guide
            </p>
            <ol className="space-y-1.5 text-[14px] list-decimal list-inside text-[#4a4640] dark:text-[#cfc9bf]">
              {post.sections.map((s, i) => (
                <li key={i}>
                  <a href={`#sec-${i + 1}`} className="hover:text-[#0f6b56] dark:hover:text-[#34d399] hover:underline">
                    {s.heading}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        )}

        {post.keyTakeaways && post.keyTakeaways.length > 0 && (
          <section className="mb-10 pl-5 border-l-2 border-[#0f6b56] dark:border-[#34d399] space-y-2.5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#0f6b56] dark:text-[#34d399]">
              Short version
            </h2>
            <ul className="space-y-2 text-[15px] text-[#171614] dark:text-[#f5f3ef]">
              {post.keyTakeaways.map((item, i) => (
                <li key={i} className="leading-relaxed">
                  {item}
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className="space-y-10">
          {post.sections.map((sec, idx) => (
            <section key={idx} id={`sec-${idx + 1}`} className="space-y-4 scroll-mt-24">
              <h2 className="font-editorial text-2xl sm:text-[28px] font-semibold text-[#171614] dark:text-[#f5f3ef] leading-snug">
                {sec.heading}
              </h2>
              {sec.paragraphs.map((p, pIdx) => (
                <p key={pIdx} className="text-[#2f2c27] dark:text-[#dcd6cb]">
                  {p}
                </p>
              ))}
              {sec.image && (
                <figure className="my-6 rounded-xl overflow-hidden border border-[#e5e0d7] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18]">
                  <img
                    src={sec.image.src}
                    alt={sec.image.alt}
                    loading="lazy"
                    className="w-full h-auto object-cover"
                  />
                  <figcaption className="px-4 py-2.5 text-[12.5px] text-[#6f6960] dark:text-[#9e968b] border-t border-[#e5e0d7] dark:border-[#2f2c27]">
                    {sec.image.caption}
                  </figcaption>
                </figure>
              )}
              {sec.bullets && (
                <ul className="space-y-2.5 pl-5 list-disc marker:text-[#0f6b56] text-[15.5px] text-[#2f2c27] dark:text-[#dcd6cb]">
                  {sec.bullets.map((b, bIdx) => (
                    <li key={bIdx} className="leading-relaxed">
                      {b}
                    </li>
                  ))}
                </ul>
              )}
              {sec.table && (
                <div className="my-6 overflow-x-auto rounded-xl border border-[#e5e0d7] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18]">
                  <table className="w-full text-left border-collapse text-[13.5px]">
                    <thead>
                      <tr className="bg-[#f2efe9] dark:bg-[#23211e] border-b border-[#e5e0d7] dark:border-[#2f2c27]">
                        {sec.table.headers.map((h) => (
                          <th key={h} className="px-4 py-3 font-semibold text-[#171614] dark:text-[#f5f3ef]">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#ece7de] dark:divide-[#26231f]">
                      {sec.table.rows.map((row, rIdx) => (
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
              )}
              {sec.callout && (
                <div className="rounded-xl border border-[#b9dfd3] dark:border-[#1e4a3d] bg-[#ebf4f1] dark:bg-[#132922] p-5">
                  <p className="text-[14.5px] font-semibold text-[#0b4638] dark:text-[#a7f3d0]">{sec.callout.title}</p>
                  <p className="mt-1 text-[14.5px] text-[#14532d] dark:text-[#d1fae5] leading-relaxed">
                    {sec.callout.body}
                  </p>
                </div>
              )}
            </section>
          ))}
        </div>

        {/* Related Tools */}
        {relatedTools.length > 0 && (
          <section className="mt-12 pt-8 border-t border-[#e5e0d7] dark:border-[#2f2c27] space-y-4">
            <h2 className="font-editorial text-2xl font-semibold text-[#171614] dark:text-[#f5f3ef]">
              Tools mentioned in this guide
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {relatedTools.map((tool) => (
                <Link
                  key={tool.slug}
                  href={`/${tool.slug}`}
                  className="p-4 rounded-xl border border-[#e5e0d7] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] hover:border-[#0f6b56] transition-colors flex items-start gap-3"
                >
                  <ToolIcon name={tool.icon} className="w-4.5 h-4.5 text-[#0f6b56] dark:text-[#34d399] shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <p className="text-[14.5px] font-semibold text-[#171614] dark:text-[#f5f3ef]">{tool.name}</p>
                    <p className="text-[12.5px] text-[#6f6960] dark:text-[#9e968b] line-clamp-2 mt-0.5">{tool.tagline}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Author & Methodology Box */}
        <footer className="mt-10 rounded-xl border border-[#e5e0d7] dark:border-[#2f2c27] bg-[#f2efe9]/70 dark:bg-[#1b1a18] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <Link href="/author/sandeep-singh" className="shrink-0">
              <img
                src={SITE.authorImage}
                alt={post.author}
                width={52}
                height={52}
                className="w-13 h-13 rounded-full object-cover border border-[#d8d3ca] dark:border-[#2f2c27]"
              />
            </Link>
            <div className="space-y-1">
              <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#0f6b56] dark:text-[#34d399]">
                <ShieldCheck className="w-3.5 h-3.5" /> Tested &amp; Written By
              </p>
              <p className="text-[15px] font-semibold text-[#171614] dark:text-[#f5f3ef]">
                <Link href="/author/sandeep-singh" className="hover:text-[#0f6b56] underline decoration-[#d8d3ca] underline-offset-4">
                  {post.author}
                </Link>{" "}
                — {post.authorRole}
              </p>
              <p className="text-[13px] text-[#57534e] dark:text-[#cfc9bf]">
                All measurements are run directly on real files.{" "}
                <Link href="/editorial-policy" className="text-[#0f6b56] dark:text-[#34d399] underline underline-offset-2">
                  Editorial &amp; testing policy
                </Link>
                {" · "}
                <a href={SITE.socials.youtube} target="_blank" rel="noopener noreferrer" className="hover:text-[#0f6b56] underline underline-offset-2">
                  YouTube
                </a>
                .
              </p>
            </div>
          </div>
          <Link href="/blog" className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#171614] dark:text-[#f5f3ef] hover:text-[#0f6b56] shrink-0">
            <ArrowLeft className="w-3.5 h-3.5" /> All articles
          </Link>
        </footer>
      </article>

      {/* More reading */}
      <section className="mt-14 pt-8 border-t border-[#e5e0d7] dark:border-[#2f2c27]">
        <h2 className="font-editorial text-2xl font-semibold text-[#171614] dark:text-[#f5f3ef] mb-5">
          More from the blog
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {morePosts.map((m) => (
            <Link key={m.slug} href={`/blog/${m.slug}`} className="group block space-y-1.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#0f6b56] dark:text-[#34d399]">
                {m.category}
              </p>
              <p className="font-editorial text-[18px] font-semibold text-[#171614] dark:text-[#f5f3ef] group-hover:text-[#0f6b56] leading-snug">
                {m.title}
              </p>
              <span className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#6f6960] group-hover:text-[#0f6b56]">
                Read <ArrowRight className="w-3 h-3" />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
