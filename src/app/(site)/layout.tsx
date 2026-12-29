import { AdSenseScript } from "@/components/AdSenseScript";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { BLOG_ARTICLES } from "@/lib/blog";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  const blogSummaries = BLOG_ARTICLES.map((p) => ({
    slug: p.slug,
    title: p.title,
    summary: p.summary,
  }));

  return (
    <>
      <AdSenseScript />
      <Header blogPosts={blogSummaries} />
      <main className="flex-1">{children}</main>
      <Footer />
    </>
  );
}
