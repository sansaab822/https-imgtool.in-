import type { BlogArticle } from "@/lib/blog-types";

const PALETTES: Record<BlogArticle["category"], { bg1: string; bg2: string; accent: string; badge: string }> = {
  Optimization: {
    bg1: "#1d4ed8",
    bg2: "#0f766e",
    accent: "#93c5fd",
    badge: "IMAGE OPTIMIZATION",
  },
  "Privacy & Security": {
    bg1: "#0f172a",
    bg2: "#0d9488",
    accent: "#5eead4",
    badge: "PRIVACY & SECURITY",
  },
  "Exam & ID Guides": {
    bg1: "#047857",
    bg2: "#0284c7",
    accent: "#6ee7b7",
    badge: "ID & EXAM SPECS",
  },
  "Formats & Web": {
    bg1: "#4f46e5",
    bg2: "#7c3aed",
    accent: "#c4b5fd",
    badge: "FORMATS & WEB",
  },
  "PDF Workflows": {
    bg1: "#b45309",
    bg2: "#dc2626",
    accent: "#fcd34d",
    badge: "PDF WORKFLOWS",
  },
};

export function BlogCoverArt({
  category,
  title,
  compact = false,
}: {
  category: BlogArticle["category"];
  title: string;
  compact?: boolean;
}) {
  const pal = PALETTES[category];
  return (
    <div
      className={`relative overflow-hidden select-none flex flex-col justify-between ${
        compact ? "h-44 p-5" : "h-56 sm:h-64 p-7 sm:p-9"
      } text-white`}
      style={{
        background: `linear-gradient(135deg, ${pal.bg1} 0%, ${pal.bg2} 100%)`,
      }}
    >
      <svg
        aria-hidden="true"
        className="absolute inset-0 w-full h-full opacity-20 pointer-events-none"
        viewBox="0 0 400 220"
        preserveAspectRatio="none"
      >
        <circle cx="340" cy="40" r="95" fill={pal.accent} />
        <circle cx="60" cy="195" r="70" fill="#ffffff" />
        <path d="M0 160 Q140 90 270 150 T400 115" fill="none" stroke="#ffffff" strokeWidth="2.5" />
      </svg>

      <div className="relative flex items-center justify-between gap-2">
        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold tracking-wider uppercase bg-white/15 backdrop-blur-sm border border-white/25">
          {pal.badge}
        </span>
        <span className="text-[11px] font-semibold text-white/80 tracking-wide">imgtool.in Guide</span>
      </div>

      <div className="relative">
        <p className={`font-bold leading-snug line-clamp-2 ${compact ? "text-base" : "text-xl sm:text-2xl max-w-2xl"}`}>
          {title}
        </p>
      </div>
    </div>
  );
}
