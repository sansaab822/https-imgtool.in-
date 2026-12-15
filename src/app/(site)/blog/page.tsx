import type { Metadata } from "next";
import { BookOpen } from "lucide-react";
import { BlogIndexClient } from "@/components/BlogIndexClient";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { BLOG_ARTICLES } from "@/lib/blog";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Guides, Benchmarks & Tutorials — Image, PDF & Exam Specs | imgtool.in",
  description:
    "In-depth technical guides and practical benchmarks on image compression, JPG vs WebP vs AVIF, 300 DPI print resolution, EXIF privacy, and government exam photo rules.",
  alternates: { canonical: `${SITE.url}/blog` },
  openGraph: {
    title: "Guides & Tutorials | imgtool.in",
    description: "Practical guides on image optimization, privacy redaction, PDF workflows, and exam portal specifications.",
    url: `${SITE.url}/blog`,
    type: "website",
  },
};

export default function BlogIndexPage() {
  const blogSchema = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: `${SITE.name} Editorial Guides`,
    url: `${SITE.url}/blog`,
    description: "Technical tutorials, format comparisons, and portal checklists maintained by Sandeep Singh.",
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <JsonLd data={blogSchema} />
      <Breadcrumbs items={[{ label: "Guides & Blog" }]} />

      <div className="max-w-3xl mb-10">
        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/70 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 text-xs font-bold mb-4">
          <BookOpen className="w-3.5 h-3.5" /> {BLOG_ARTICLES.length} Original Technical Guides
        </span>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Practical Guides, Benchmarks &amp; Specifications
        </h1>
        <p className="mt-3 text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
          Clear, tested walkthroughs explaining compression trade-offs, binary 300 DPI rules, safe document redaction,
          and Indian exam photo formatting—written for real-world results.
        </p>
      </div>

      <BlogIndexClient articles={BLOG_ARTICLES} />
    </div>
  );
}
