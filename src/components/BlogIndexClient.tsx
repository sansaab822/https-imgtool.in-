"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, Search } from "lucide-react";
import type { BlogArticle } from "@/lib/blog";
import { BlogCoverArt } from "./BlogCoverArt";

const CATEGORIES: Array<"All" | BlogArticle["category"]> = [
  "All",
  "Optimization",
  "Exam & ID Guides",
  "Privacy & Security",
  "Formats & Web",
  "PDF Workflows",
];

export function BlogIndexClient({ articles }: { articles: BlogArticle[] }) {
  const [cat, setCat] = useState<"All" | BlogArticle["category"]>("All");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return articles.filter((a) => {
      if (cat !== "All" && a.category !== cat) return false;
      if (!q) return true;
      return a.title.toLowerCase().includes(q) || a.summary.toLowerCase().includes(q);
    });
  }, [articles, cat, search]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#e5e0d7] dark:border-[#2f2c27]">
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCat(c)}
              className={`px-3.5 py-1.5 rounded-full text-[13px] font-medium border transition-colors ${
                cat === c
                  ? "bg-[#171614] dark:bg-[#f5f3ef] text-white dark:text-[#121110] border-[#171614] dark:border-[#f5f3ef]"
                  : "bg-white dark:bg-[#1b1a18] border-[#e5e0d7] dark:border-[#2f2c27] text-[#4a4640] dark:text-[#cfc9bf] hover:border-[#0f6b56]"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-64 shrink-0">
          <Search className="w-4 h-4 text-[#6f6960] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search guides..."
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] text-sm text-[#171614] dark:text-[#f5f3ef] placeholder:text-[#9e968b] focus:outline-none focus:border-[#0f6b56]"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="py-10 text-center text-sm text-[#6f6960]">No articles matched your filter.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-10">
          {filtered.map((post) => (
            <Link key={post.slug} href={`/blog/${post.slug}`} className="group flex flex-col">
              <div className="rounded-xl overflow-hidden border border-[#e5e0d7] dark:border-[#2f2c27] mb-4">
                <BlogCoverArt
                  category={post.category}
                  title={post.title}
                  coverImage={post.coverImage}
                  coverAlt={post.coverAlt}
                  compact
                />
              </div>
              <div className="flex items-center gap-2 text-[12px] text-[#6f6960] dark:text-[#9e968b] mb-2">
                <span className="font-semibold text-[#0f6b56] dark:text-[#34d399]">{post.category}</span>
                <span>·</span>
                <span>{post.readingMinutes} min read</span>
              </div>
              <h2 className="font-editorial text-[21px] leading-snug font-semibold text-[#171614] dark:text-[#f5f3ef] group-hover:text-[#0f6b56] dark:group-hover:text-[#34d399] transition-colors">
                {post.title}
              </h2>
              <p className="mt-2 text-[14px] text-[#57534e] dark:text-[#cfc9bf] line-clamp-3 leading-relaxed">
                {post.summary}
              </p>
              <span className="mt-3 inline-flex items-center gap-1 text-[13px] font-semibold text-[#171614] dark:text-[#f5f3ef] group-hover:text-[#0f6b56] dark:group-hover:text-[#34d399]">
                Read guide <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
