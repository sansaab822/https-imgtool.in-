import Link from "next/link";
import { ChevronRight } from "lucide-react";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-1.5 text-[13px] text-[#6f6960] dark:text-[#9e968b]">
      <Link href="/" className="hover:text-[#0f6b56] dark:hover:text-[#34d399] transition-colors">
        Home
      </Link>
      {items.map((item, idx) => (
        <span key={idx} className="inline-flex items-center gap-1.5">
          <ChevronRight className="w-3.5 h-3.5 opacity-60" />
          {item.href ? (
            <Link href={item.href} className="hover:text-[#0f6b56] dark:hover:text-[#34d399] transition-colors">
              {item.label}
            </Link>
          ) : (
            <span className="font-medium text-[#171614] dark:text-[#f5f3ef]">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
