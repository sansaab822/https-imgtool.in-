"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Menu, Moon, Search, Sun, X } from "lucide-react";
import { CATEGORY_META, getToolsByCategory, TOOLS_REGISTRY, type ToolCategory } from "@/lib/tools-registry";
import { ToolIcon } from "./ToolIcon";

export interface HeaderBlogSummary {
  slug: string;
  title: string;
  summary: string;
}

type MenuGroup = "photo" | "exam" | "pdf";

const MENU_GROUPS: Array<{ id: MenuGroup; label: string; category: ToolCategory; extraCategory?: ToolCategory; viewAllHref: string }> = [
  { id: "photo", label: "Photo Tools", category: "image", extraCategory: "converter", viewAllHref: "/all-image-converters" },
  { id: "exam", label: "ID & Exam", category: "exam-id", viewAllHref: "/government-photo-resizer" },
  { id: "pdf", label: "PDF", category: "pdf", viewAllHref: "/merge-pdf" },
];

export function Header({ blogPosts = [] }: { blogPosts?: HeaderBlogSummary[] }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<MenuGroup | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [dark, setDark] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setOpenMenu(null);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setSearchOpen(false);
        setOpenMenu(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 40);
    } else {
      setQuery("");
    }
  }, [searchOpen]);

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("imgtool-theme", next ? "dark" : "light");
    } catch {
      // ignore storage errors
    }
  };

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return {
        tools: TOOLS_REGISTRY.filter((t) => t.featured).slice(0, 8),
        posts: blogPosts.slice(0, 3),
      };
    }
    const tools = TOOLS_REGISTRY.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.tagline.toLowerCase().includes(q) ||
        t.keywords.some((k) => k.toLowerCase().includes(q))
    ).slice(0, 8);
    const posts = blogPosts.filter(
      (b) => b.title.toLowerCase().includes(q) || b.summary.toLowerCase().includes(q)
    ).slice(0, 4);
    return { tools, posts };
  }, [query, blogPosts]);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#e5e0d7] dark:border-[#2f2c27] bg-[#faf9f7]/95 dark:bg-[#121110]/95 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Brand Wordmark */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0 group" aria-label="imgtool.in home">
            <span className="w-8 h-8 rounded-lg bg-[#0f6b56] dark:bg-[#34d399] flex items-center justify-center shrink-0 transition-transform group-hover:scale-[1.03]">
              <svg viewBox="0 0 24 24" className="w-4.5 h-4.5 text-white dark:text-[#121110]" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M4 8V5a1 1 0 0 1 1-1h3" strokeLinecap="round" />
                <path d="M20 8V5a1 1 0 0 0-1-1h-3" strokeLinecap="round" />
                <path d="M4 16v3a1 1 0 0 0 1 1h3" strokeLinecap="round" />
                <path d="M20 16v3a1 1 0 0 1-1 1h-3" strokeLinecap="round" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            </span>
            <span className="text-[19px] font-bold tracking-tight text-[#171614] dark:text-[#f5f3ef]">
              imgtool<span className="text-[#0f6b56] dark:text-[#34d399]">.in</span>
            </span>
          </Link>

          {/* Primary Navigation — clean, calm, restrained */}
          <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
            {MENU_GROUPS.map((group) => {
              const primaryTools = getToolsByCategory(group.category).slice(0, group.extraCategory ? 8 : 10);
              const converterTools = group.extraCategory ? getToolsByCategory(group.extraCategory).slice(0, 6) : [];
              const isOpen = openMenu === group.id;

              return (
                <div
                  key={group.id}
                  className="relative"
                  onMouseEnter={() => setOpenMenu(group.id)}
                  onMouseLeave={() => setOpenMenu(null)}
                >
                  <button
                    type="button"
                    onClick={() => setOpenMenu(isOpen ? null : group.id)}
                    aria-expanded={isOpen}
                    className={`inline-flex items-center gap-1 px-3 py-2 rounded-lg text-[14px] font-medium transition-colors ${
                      isOpen
                        ? "text-[#0f6b56] dark:text-[#34d399] bg-[#f2efe9] dark:bg-[#23211e]"
                        : "text-[#4a4640] dark:text-[#cfc9bf] hover:text-[#171614] dark:hover:text-white hover:bg-[#f2efe9]/70 dark:hover:bg-[#23211e]/70"
                    }`}
                  >
                    <span>{group.label}</span>
                    <ChevronDown className={`w-3.5 h-3.5 opacity-70 transition-transform ${isOpen ? "rotate-180" : ""}`} />
                  </button>

                  {isOpen && (
                    <div className="absolute left-0 top-full pt-2 z-50">
                      <div
                        className={`rounded-xl border border-[#e5e0d7] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] shadow-xl shadow-stone-900/8 p-4 ${
                          group.extraCategory ? "w-[560px]" : "w-[310px]"
                        }`}
                      >
                        <div className={group.extraCategory ? "grid grid-cols-2 gap-5" : ""}>
                          <div>
                            <p className="px-2 pb-2 text-[11px] font-semibold uppercase tracking-wider text-[#6f6960] dark:text-[#9e968b]">
                              {CATEGORY_META[group.category].shortLabel}
                            </p>
                            <div className="space-y-0.5">
                              {primaryTools.map((t) => (
                                <Link
                                  key={t.slug}
                                  href={`/${t.slug}`}
                                  className="flex items-center gap-2.5 px-2 py-1.5 rounded-lg text-[13.5px] font-medium text-[#171614] dark:text-[#f5f3ef] hover:bg-[#f2efe9] dark:hover:bg-[#23211e] transition-colors"
                                >
                                  <ToolIcon name={t.icon} className="w-4 h-4 text-[#0f6b56] dark:text-[#34d399] shrink-0" />
                                  <span className="truncate">{t.shortName}</span>
                                </Link>
                              ))}
                            </div>
                          </div>

                          {group.extraCategory && (
                            <div className="border-l border-[#e5e0d7] dark:border-[#2f2c27] pl-4">
                              <p className="px-2 pb-2 text-[11px] font-semibold uppercase tracking-wider text-[#6f6960] dark:text-[#9e968b]">
                                Format Converters
                              </p>
                              <div className="space-y-0.5">
                                {converterTools.map((t) => (
                                  <Link
                                    key={t.slug}
                                    href={`/${t.slug}`}
                                    className="flex items-center gap-2.5 px-2 py-1.5 rounded-lg text-[13.5px] font-medium text-[#171614] dark:text-[#f5f3ef] hover:bg-[#f2efe9] dark:hover:bg-[#23211e] transition-colors"
                                  >
                                    <ToolIcon name={t.icon} className="w-4 h-4 text-[#0f6b56] dark:text-[#34d399] shrink-0" />
                                    <span className="truncate">{t.shortName}</span>
                                  </Link>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>

                        <div className="mt-3 pt-2.5 border-t border-[#e5e0d7] dark:border-[#2f2c27] flex items-center justify-between px-2">
                          <Link
                            href="/all-image-converters"
                            className="text-xs font-semibold text-[#0f6b56] dark:text-[#34d399] hover:underline"
                          >
                            Browse all {TOOLS_REGISTRY.length} tools →
                          </Link>
                          <span className="text-[11px] text-[#6f6960] dark:text-[#9e968b]">Local browser RAM</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            <Link
              href="/blog"
              className={`px-3 py-2 rounded-lg text-[14px] font-medium transition-colors ${
                pathname?.startsWith("/blog")
                  ? "text-[#0f6b56] dark:text-[#34d399] bg-[#f2efe9] dark:bg-[#23211e]"
                  : "text-[#4a4640] dark:text-[#cfc9bf] hover:text-[#171614] dark:hover:text-white hover:bg-[#f2efe9]/70 dark:hover:bg-[#23211e]/70"
              }`}
            >
              Blog
            </Link>
            <Link
              href="/about"
              className={`px-3 py-2 rounded-lg text-[14px] font-medium transition-colors ${
                pathname === "/about"
                  ? "text-[#0f6b56] dark:text-[#34d399] bg-[#f2efe9] dark:bg-[#23211e]"
                  : "text-[#4a4640] dark:text-[#cfc9bf] hover:text-[#171614] dark:hover:text-white hover:bg-[#f2efe9]/70 dark:hover:bg-[#23211e]/70"
              }`}
            >
              About
            </Link>
            <Link
              href="/contact"
              className={`px-3 py-2 rounded-lg text-[14px] font-medium transition-colors ${
                pathname === "/contact"
                  ? "text-[#0f6b56] dark:text-[#34d399] bg-[#f2efe9] dark:bg-[#23211e]"
                  : "text-[#4a4640] dark:text-[#cfc9bf] hover:text-[#171614] dark:hover:text-white hover:bg-[#f2efe9]/70 dark:hover:bg-[#23211e]/70"
              }`}
            >
              Contact
            </Link>
            <Link
              href="/hi"
              hrefLang="hi"
              className={`px-2.5 py-2 rounded-lg text-[13.5px] font-medium transition-colors ${
                pathname === "/hi"
                  ? "text-[#0f6b56] dark:text-[#34d399] bg-[#f2efe9] dark:bg-[#23211e]"
                  : "text-[#6f6960] dark:text-[#9e968b] hover:text-[#0f6b56] dark:hover:text-[#34d399]"
              }`}
            >
              हिंदी
            </Link>
          </nav>

          {/* Compact Utility Actions */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="p-2 rounded-lg text-[#4a4640] dark:text-[#cfc9bf] hover:text-[#171614] dark:hover:text-white hover:bg-[#f2efe9] dark:hover:bg-[#23211e] transition-colors"
              aria-label="Search tools and guides"
              title="Search (Ctrl+K)"
            >
              <Search className="w-[18px] h-[18px]" />
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-lg text-[#4a4640] dark:text-[#cfc9bf] hover:text-[#171614] dark:hover:text-white hover:bg-[#f2efe9] dark:hover:bg-[#23211e] transition-colors"
              aria-label="Toggle color theme"
              title="Toggle light/dark mode"
            >
              {dark ? <Sun className="w-[18px] h-[18px] text-amber-400" /> : <Moon className="w-[18px] h-[18px]" />}
            </button>

            <Link
              href="/all-image-converters"
              className="hidden sm:inline-flex items-center px-3.5 py-1.5 rounded-lg bg-[#171614] dark:bg-[#f5f3ef] text-white dark:text-[#121110] text-[13px] font-semibold hover:opacity-90 transition-opacity ml-1"
            >
              All Tools
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((p) => !p)}
              className="md:hidden p-2 rounded-lg text-[#171614] dark:text-[#f5f3ef] hover:bg-[#f2efe9] dark:hover:bg-[#23211e]"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="md:hidden border-t border-[#e5e0d7] dark:border-[#2f2c27] bg-[#faf9f7] dark:bg-[#121110] max-h-[82vh] overflow-y-auto px-4 py-5 space-y-6">
            <div className="grid grid-cols-2 gap-2">
              <Link href="/all-image-converters" className="px-3 py-2.5 rounded-lg bg-[#171614] dark:bg-[#f5f3ef] text-white dark:text-[#121110] text-center text-sm font-semibold">
                All {TOOLS_REGISTRY.length} Tools
              </Link>
              <Link href="/blog" className="px-3 py-2.5 rounded-lg border border-[#e5e0d7] dark:border-[#2f2c27] text-center text-sm font-medium">
                Blog &amp; Guides
              </Link>
              <Link href="/about" className="px-3 py-2 rounded-lg border border-[#e5e0d7] dark:border-[#2f2c27] text-center text-sm font-medium">
                About
              </Link>
              <Link href="/contact" className="px-3 py-2 rounded-lg border border-[#e5e0d7] dark:border-[#2f2c27] text-center text-sm font-medium">
                Contact
              </Link>
              <Link href="/hi" hrefLang="hi" className="col-span-2 px-3 py-2 rounded-lg border border-[#b9dfd3] dark:border-[#1f4d3f] bg-[#ebf4f1] dark:bg-[#132922] text-center text-sm font-semibold text-[#0f6b56] dark:text-[#34d399]">
                हिंदी गाइड व टूल्स (/hi)
              </Link>
            </div>

            {(["image", "exam-id", "converter", "pdf", "utilities"] as ToolCategory[]).map((cat) => (
              <div key={cat}>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6f6960] dark:text-[#9e968b] mb-2">
                  {CATEGORY_META[cat].label}
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {getToolsByCategory(cat).map((t) => (
                    <Link
                      key={t.slug}
                      href={`/${t.slug}`}
                      className="flex items-center gap-2 px-2.5 py-2 rounded-lg bg-white dark:bg-[#1b1a18] border border-[#e5e0d7] dark:border-[#2f2c27] text-xs font-medium"
                    >
                      <ToolIcon name={t.icon} className="w-3.5 h-3.5 text-[#0f6b56] dark:text-[#34d399] shrink-0" />
                      <span className="truncate">{t.shortName}</span>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </header>

      {/* Search Overlay */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 bg-stone-950/55 backdrop-blur-xs flex items-start justify-center pt-16 sm:pt-24 px-4"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-xl rounded-2xl border border-[#e5e0d7] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#e5e0d7] dark:border-[#2f2c27]">
              <Search className="w-4.5 h-4.5 text-[#6f6960] shrink-0" />
              <input
                ref={searchInputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && searchResults.tools[0]) {
                    router.push(`/${searchResults.tools[0].slug}`);
                  }
                }}
                placeholder="Search tools or guides (compress, pan card, heic, merge pdf...)"
                className="w-full bg-transparent text-sm text-[#171614] dark:text-[#f5f3ef] placeholder:text-[#9e968b] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="p-1 rounded-md text-[#6f6960] hover:text-[#171614] dark:hover:text-white"
                aria-label="Close search"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="max-h-[62vh] overflow-y-auto p-3 space-y-4">
              <div>
                <p className="px-2 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#6f6960]">
                  {query ? "Matching tools" : "Popular tools"}
                </p>
                {searchResults.tools.length === 0 ? (
                  <p className="px-2 py-3 text-sm text-[#6f6960]">No matching tools found.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                    {searchResults.tools.map((t) => (
                      <Link
                        key={t.slug}
                        href={`/${t.slug}`}
                        className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-[#f2efe9] dark:hover:bg-[#23211e] transition-colors"
                      >
                        <ToolIcon name={t.icon} className="w-4 h-4 text-[#0f6b56] dark:text-[#34d399] shrink-0" />
                        <div className="min-w-0">
                          <p className="text-[13.5px] font-semibold text-[#171614] dark:text-[#f5f3ef] truncate">{t.name}</p>
                          <p className="text-[11.5px] text-[#6f6960] truncate">{t.tagline}</p>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {searchResults.posts.length > 0 && (
                <div>
                  <p className="px-2 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#6f6960]">
                    Guides
                  </p>
                  <div className="space-y-0.5">
                    {searchResults.posts.map((b) => (
                      <Link
                        key={b.slug}
                        href={`/blog/${b.slug}`}
                        className="block px-2.5 py-2 rounded-lg hover:bg-[#f2efe9] dark:hover:bg-[#23211e] transition-colors"
                      >
                        <p className="text-[13.5px] font-medium text-[#171614] dark:text-[#f5f3ef]">{b.title}</p>
                        <p className="text-[11.5px] text-[#6f6960] line-clamp-1">{b.summary}</p>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
