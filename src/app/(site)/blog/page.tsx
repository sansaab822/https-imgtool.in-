import type { Metadata } from "next";
import { BlogIndexClient } from "@/components/BlogIndexClient";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { BLOG_ARTICLES } from "@/lib/blog";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Blog & Practical Guides — Image Compression, Formats, Print & PDF | imgtool.in",
  description:
    "Original, measured guides on image compression, JPG vs WebP vs AVIF, 300 DPI headers, safe document redaction, and Indian exam photo rules.",
  alternates: { canonical: `${SITE.url}/blog` },
  openGraph: {
    title: "Blog & Practical Guides | imgtool.in",
    description: "Measured guides on image optimization, privacy redaction, PDF editing, and exam photo specs.",
    url: `${SITE.url}/blog`,
    type: "website",
  },
};

export default function BlogIndexPage() {
  const blogSchema = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: `${SITE.name} Blog`,
    url: `${SITE.url}/blog`,
    description: "Measured photo, format, print, and privacy guides written by Sandeep Singh.",
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <JsonLd data={blogSchema} />
      <Breadcrumbs items={[{ label: "Blog" }]} />

      <div className="max-w-2xl mb-10">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#0f6b56] dark:text-[#34d399] mb-2">
          Field Notes &amp; Benchmarks
        </p>
        <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#171614] dark:text-[#f5f3ef] tracking-tight">
          Guides written from real tests
        </h1>
        <p className="mt-3 text-base text-[#57534e] dark:text-[#cfc9bf] leading-relaxed">
          Plain-language notes on file compression, format trade-offs, 300 DPI print math, safe redaction, and exam
          upload errors — backed by real byte measurements instead of guesswork.
        </p>
      </div>

      <BlogIndexClient articles={BLOG_ARTICLES} />
    </div>
  );
}
