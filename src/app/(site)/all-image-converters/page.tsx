import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { ToolIcon } from "@/components/ToolIcon";
import { SITE } from "@/lib/site";
import { CATEGORY_META, getToolsByCategory, TOOLS_REGISTRY, type ToolCategory } from "@/lib/tools-registry";

export const metadata: Metadata = {
  title: `All ${TOOLS_REGISTRY.length} Image, ID Photo, Converter & PDF Tools | imgtool.in`,
  description:
    `Browse the complete directory of ${TOOLS_REGISTRY.length} private client-side image compressors, format converters, Indian exam photo tools, and PDF document editors on imgtool.in.`,
  alternates: { canonical: `${SITE.url}/all-image-converters` },
};

const CATEGORIES: ToolCategory[] = ["image", "exam-id", "converter", "pdf", "utilities"];

export default function AllToolsDirectoryPage() {
  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "imgtool.in Complete Tool Directory",
    numberOfItems: TOOLS_REGISTRY.length,
    itemListElement: TOOLS_REGISTRY.map((t, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: t.name,
      url: `${SITE.url}/${t.slug}`,
    })),
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <JsonLd data={itemListSchema} />
      <Breadcrumbs items={[{ label: "All Tools & Converters" }]} />

      <div className="max-w-3xl mb-12">
        <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Complete Directory: All {TOOLS_REGISTRY.length} Browser Tools
        </h1>
        <p className="mt-3 text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
          Every utility runs inside local browser memory with zero remote file uploads, zero registration, and zero
          watermarks. Jump straight into any tool below.
        </p>
      </div>

      <div className="space-y-14">
        {CATEGORIES.map((cat) => {
          const meta = CATEGORY_META[cat];
          const tools = getToolsByCategory(cat);
          return (
            <section key={cat} className="space-y-5">
              <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
                <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                  {meta.label} <span className="text-sm font-bold text-slate-400">({tools.length})</span>
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{meta.description}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {tools.map((tool) => (
                  <Link
                    key={tool.slug}
                    href={`/${tool.slug}`}
                    className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 hover:border-blue-500 hover:shadow-md transition-all flex items-start gap-3.5"
                  >
                    <span className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                      <ToolIcon name={tool.icon} className="w-5 h-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 truncate">
                          {tool.name}
                        </h3>
                        <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-500 shrink-0" />
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                        {tool.tagline}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
