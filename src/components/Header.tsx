"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronDown,
  Menu,
  Moon,
  Search,
  ShieldCheck,
  Sun,
  X,
} from "lucide-react";
import { BLOG_ARTICLES } from "@/lib/blog";
import { CATEGORY_META, getToolsByCategory, TOOLS_REGISTRY, type ToolCategory } from "@/lib/tools-registry";
import { ToolIcon } from "./ToolIcon";

const NAV_CATEGORIES: ToolCategory[] = ["image", "exam-id", "converter", "pdf"];

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<ToolCategory | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [dark, setDark] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setOpenDropdown(null);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setSearchOpen(false);
        setOpenDropdown(null);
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
      // ignore storage restriction
    }
  };

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return {
        tools: TOOLS_REGISTRY.filter((t) => t.featured).slice(0, 8),
        posts: BLOG_ARTICLES.slice(0, 3),
      };
    }
    const tools = TOOLS_REGISTRY.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.tagline.toLowerCase().includes(q) ||
        t.keywords.some((k) => k.toLowerCase().includes(q))
    ).slice(0, 8);
    const posts = BLOG_ARTICLES.filter(
      (b) => b.title.toLowerCase().includes(q) || b.summary.toLowerCase().includes(q)
    ).slice(0, 4);
    return { tools, posts };
  }, [query]);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800/90 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-2.5 group shrink-0" aria-label="imgtool.in home">
            <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-teal-600 flex items-center justify-center shadow-sm shadow-blue-600/20 group-hover:scale-105 transition-transform">
              <svg viewBox="0 0 24 24" className="w-5 h-5 text-white" fill="none" stroke="currentColor" strokeWidth="2.1">
                <rect x="3" y="4" width="18" height="15" rx="3" />
                <circle cx="8.5" cy="9.5" r="1.5" fill="currentColor" stroke="none" />
                <path d="M5 17l5-5 4 4 3-3 4 4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <div className="flex flex-col leading-none">
              <span className="text-base sm:text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
                imgtool<span className="text-blue-600 dark:text-blue-400">.in</span>
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 dark:text-emerald-400">
                <ShieldCheck className="w-2.5 h-2.5" /> 100% Local Browser Studio
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Primary tool categories">
            {NAV_CATEGORIES.map((cat) => {
              const meta = CATEGORY_META[cat];
              const tools = getToolsByCategory(cat);
              const isOpen = openDropdown === cat;
              return (
                <div
                  key={cat}
                  className="relative"
                  onMouseEnter={() => setOpenDropdown(cat)}
                  onMouseLeave={() => setOpenDropdown(null)}
                >
                  <button
                    type="button"
                    onClick={() => setOpenDropdown(isOpen ? null : cat)}
                    className={`inline-flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
                      isOpen
                        ? "bg-slate-100 dark:bg-slate-800 text-blue-600 dark:text-blue-400"
                        : "text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70"
                    }`}
                  >
                    <span>{meta.shortLabel}</span>
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isOpen ? "rotate-180" : ""}`} />
                  </button>

                  {isOpen && (
                    <div className="absolute left-0 top-full pt-2 w-[540px] z-50">
                      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl p-4">
                        <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100 dark:border-slate-800">
                          <div>
                            <p className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                              {meta.label}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{meta.description}</p>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-1.5 max-h-[360px] overflow-y-auto pr-1">
                          {tools.map((t) => (
                            <Link
                              key={t.slug}
                              href={`/${t.slug}`}
                              className="flex items-start gap-2.5 p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-colors group"
                            >
                              <span className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/70 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                                <ToolIcon name={t.icon} className="w-4 h-4" />
                              </span>
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
                                    {t.shortName}
                                  </span>
                                  {t.badge && (
                                    <span className="px-1.5 py-0.5 text-[9px] font-bold uppercase rounded bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                                      {t.badge}
                                    </span>
                                  )}
                                </div>
                                <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">{t.tagline}</p>
                              </div>
                            </Link>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            <Link
              href="/all-image-converters"
              className="px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors"
            >
              All Tools
            </Link>
            <Link
              href="/blog"
              className="px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors"
            >
              Guides & Blog
            </Link>
            <Link
              href="/about"
              className="px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors"
            >
              About
            </Link>
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs sm:text-sm text-slate-600 dark:text-slate-300 hover:border-blue-400 transition-colors"
              aria-label="Search tools and guides"
            >
              <Search className="w-4 h-4 text-slate-400" />
              <span className="hidden sm:inline">Search {TOOLS_REGISTRY.length} tools...</span>
              <kbd className="hidden md:inline-block px-1.5 py-0.5 text-[10px] font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded">
                Ctrl K
              </kbd>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Toggle dark mode"
              title="Toggle light/dark theme"
            >
              {dark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((p) => !p)}
              className="lg:hidden p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200"
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 max-h-[80vh] overflow-y-auto px-4 py-4 space-y-5">
            <div className="flex flex-wrap gap-2">
              <Link href="/all-image-converters" className="px-3 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 text-xs font-semibold">
                All {TOOLS_REGISTRY.length} Tools
              </Link>
              <Link href="/blog" className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold">
                Guides & Blog
              </Link>
              <Link href="/about" className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold">
                About
              </Link>
              <Link href="/contact" className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold">
                Contact
              </Link>
            </div>

            {(["image", "exam-id", "converter", "pdf", "utilities"] as ToolCategory[]).map((cat) => (
              <div key={cat}>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                  {CATEGORY_META[cat].label}
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {getToolsByCategory(cat).map((t) => (
                    <Link
                      key={t.slug}
                      href={`/${t.slug}`}
                      className="flex items-center gap-2 px-2.5 py-2 rounded-lg border border-slate-200/70 dark:border-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200"
                    >
                      <ToolIcon name={t.icon} className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                      <span className="truncate">{t.shortName}</span>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </header>

      {/* Global Search Modal */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-start justify-center pt-16 sm:pt-24 px-4"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-2xl rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-200 dark:border-slate-800">
              <Search className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" />
              <input
                ref={searchInputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && searchResults.tools[0]) {
                    router.push(`/${searchResults.tools[0].slug}`);
                  }
                }}
                placeholder="Search any tool or guide (e.g. compress 50kb, pan card, heic, merge pdf, exif)..."
                className="w-full bg-transparent text-sm sm:text-base text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                aria-label="Close search"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="max-h-[65vh] overflow-y-auto p-3 space-y-4">
              <div>
                <p className="px-2 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  {query ? "Matching Tools" : "Popular Tools"}
                </p>
                {searchResults.tools.length === 0 ? (
                  <p className="px-2 py-3 text-sm text-slate-500">No matching tools found.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {searchResults.tools.map((t) => (
                      <Link
                        key={t.slug}
                        href={`/${t.slug}`}
                        className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      >
                        <span className="w-9 h-9 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                          <ToolIcon name={t.icon} className="w-4 h-4" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate">{t.name}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{t.tagline}</p>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {searchResults.posts.length > 0 && (
                <div>
                  <p className="px-2 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Guides & Tutorials
                  </p>
                  <div className="space-y-1">
                    {searchResults.posts.map((b) => (
                      <Link
                        key={b.slug}
                        href={`/blog/${b.slug}`}
                        className="block px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      >
                        <p className="text-sm font-medium text-slate-800 dark:text-slate-100">{b.title}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">{b.summary}</p>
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
