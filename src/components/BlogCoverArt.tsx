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
      className={`relative overflow-hidden bg-[#f2efe9] dark:bg-[#23211e] ${
        compact ? "aspect-[16/10]" : "aspect-[16/9] max-h-[440px] w-full"
      }`}
    >
      <img
        src={coverImage}
        alt={coverAlt || title}
        loading={compact ? "lazy" : "eager"}
        className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
      />
      {!compact && (
        <div className="absolute top-4 left-4">
          <span className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-semibold tracking-wider uppercase bg-[#171614]/85 text-white backdrop-blur-xs">
            {category}
          </span>
        </div>
      )}
    </div>
  );
}
