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
  description: `Complete index of ${TOOLS_REGISTRY.length} browser-side photo editors, compressors, format converters, Indian exam photo tools, and PDF utilities on imgtool.in.`,
  alternates: { canonical: `${SITE.url}/all-image-converters` },
};

const CATEGORIES: ToolCategory[] = ["image", "exam-id", "converter", "pdf", "utilities"];

export default function AllToolsDirectoryPage() {
  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "imgtool.in Complete Tool Index",
    numberOfItems: TOOLS_REGISTRY.length,
    itemListElement: TOOLS_REGISTRY.map((t, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: t.name,
      url: `${SITE.url}/${t.slug}`,
    })),
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <JsonLd data={itemListSchema} />
      <Breadcrumbs items={[{ label: "All Tools" }]} />

      <div className="max-w-2xl mb-12">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#0f6b56] dark:text-[#34d399] mb-2">
          Complete Index
        </p>
        <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#171614] dark:text-[#f5f3ef] tracking-tight">
          All {TOOLS_REGISTRY.length} browser tools
        </h1>
        <p className="mt-3 text-base text-[#57534e] dark:text-[#cfc9bf] leading-relaxed">
          Every utility runs directly on your device with no file uploads, no account wall, and no watermark. Choose any
          tool below or press <kbd className="px-1.5 py-0.5 text-xs rounded border border-[#d8d3ca] dark:border-[#2f2c27]">Ctrl+K</kbd> to jump straight to it.
        </p>
      </div>

      <div className="space-y-14">
        {CATEGORIES.map((cat) => {
          const meta = CATEGORY_META[cat];
          const tools = getToolsByCategory(cat);
          return (
            <section key={cat} className="space-y-5">
              <div className="border-b border-[#e5e0d7] dark:border-[#2f2c27] pb-3 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                <div>
                  <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#171614] dark:text-[#f5f3ef]">
                    {meta.label}
                  </h2>
                  <p className="text-sm text-[#6f6960] dark:text-[#9e968b] mt-1">{meta.description}</p>
                </div>
                <span className="text-xs font-semibold text-[#6f6960] dark:text-[#9e968b] shrink-0">
                  {tools.length} utilities
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-4">
                {tools.map((tool) => (
                  <Link
                    key={tool.slug}
                    href={`/${tool.slug}`}
                    className="group flex items-start gap-3 py-3 border-b border-[#ece7de] dark:border-[#26231f] hover:border-[#0f6b56] transition-colors"
                  >
                    <span className="w-8 h-8 rounded-lg bg-[#f2efe9] dark:bg-[#23211e] text-[#0f6b56] dark:text-[#34d399] flex items-center justify-center shrink-0 mt-0.5 group-hover:bg-[#0f6b56] group-hover:text-white transition-colors">
                      <ToolIcon name={tool.icon} className="w-4 h-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-[15px] font-semibold text-[#171614] dark:text-[#f5f3ef] group-hover:text-[#0f6b56] dark:group-hover:text-[#34d399] truncate">
                          {tool.name}
                        </h3>
                        <ArrowRight className="w-3.5 h-3.5 text-[#9e968b] group-hover:text-[#0f6b56] group-hover:translate-x-0.5 transition-all shrink-0" />
                      </div>
                      <p className="text-[13px] text-[#6f6960] dark:text-[#9e968b] mt-0.5 line-clamp-2 leading-relaxed">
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
