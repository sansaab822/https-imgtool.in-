import type { BlogArticle } from "@/lib/blog-types";

export function BlogCoverArt({
  category,
  title,
  coverImage,
  coverAlt,
  compact = false,
}: {
  category: BlogArticle["category"];
  title: string;
  coverImage: string;
  coverAlt?: string;
  compact?: boolean;
}) {
  return (
    <div
      className={`relative overflow-hidden bg-slate-100 dark:bg-slate-950 ${
        compact ? "aspect-[16/9]" : "aspect-[16/9] max-h-[380px] w-full"
      }`}
    >
      <img
        src={coverImage}
        alt={coverAlt || title}
        loading={compact ? "lazy" : "eager"}
        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/15 to-transparent pointer-events-none" />
      <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold tracking-wider uppercase bg-slate-950/80 text-white backdrop-blur-sm border border-white/15">
          {category}
        </span>
      </div>
      {compact && (
        <div className="absolute bottom-3.5 left-4 right-4">
          <p className="font-bold text-white leading-snug line-clamp-2 text-base drop-shadow-sm">
            {title}
          </p>
        </div>
      )}
    </div>
  );
}
