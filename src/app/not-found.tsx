import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Home } from "lucide-react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { TOOLS_REGISTRY } from "@/lib/tools-registry";

export const metadata: Metadata = {
  title: "Page Not Found | imgtool.in",
  description: "The requested tool or guide could not be found on imgtool.in.",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  const popular = TOOLS_REGISTRY.filter((t) => t.featured).slice(0, 6);

  return (
    <>
      <Header />
      <main className="flex-1 max-w-3xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
        <div className="space-y-6 text-center">
          <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#b45309]">404 · Not found</p>
          <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#171614] dark:text-[#f5f3ef]">
            We couldn&apos;t find that page.
          </h1>
          <p className="text-[16px] text-[#57534e] dark:text-[#cfc9bf] max-w-lg mx-auto leading-relaxed">
            The link may be outdated or moved. Head back home or pick one of the tools below.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2 pb-8">
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#171614] dark:bg-[#f5f3ef] text-white dark:text-[#121110] font-semibold text-sm hover:opacity-90"
            >
              <Home className="w-4 h-4" /> Home
            </Link>
            <Link
              href="/all-image-converters"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[#d8d3ca] dark:border-[#3b3731] bg-white dark:bg-[#1b1a18] text-sm font-medium hover:border-[#0f6b56]"
            >
              All {TOOLS_REGISTRY.length} tools <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-left pt-6 border-t border-[#e5e0d7] dark:border-[#2f2c27]">
            {popular.map((tool) => (
              <Link
                key={tool.slug}
                href={`/${tool.slug}`}
                className="p-4 rounded-xl border border-[#e5e0d7] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] hover:border-[#0f6b56] transition-colors"
              >
                <p className="text-[14px] font-semibold text-[#171614] dark:text-[#f5f3ef]">{tool.name}</p>
                <p className="text-[12.5px] text-[#6f6960] dark:text-[#9e968b] mt-1 line-clamp-2">{tool.tagline}</p>
              </Link>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
