import { BLOG_PILLAR_POSTS } from "./blog-pillars";
import { BLOG_POSTS_PART_1 } from "./blog-posts-1";
import { BLOG_POSTS_PART_2 } from "./blog-posts-2";
import type { BlogArticle } from "./blog-types";

export type { BlogArticle, BlogSection, BlogSectionTable } from "./blog-types";

export const BLOG_ARTICLES: BlogArticle[] = [...BLOG_PILLAR_POSTS, ...BLOG_POSTS_PART_1, ...BLOG_POSTS_PART_2];

export const BLOG_BY_SLUG: Record<string, BlogArticle> = Object.fromEntries(
  BLOG_ARTICLES.map((post) => [post.slug, post])
);

export function getBlogWordCount(article: BlogArticle): number {
  const textParts = [
    article.title,
    article.summary,
    ...(article.keyTakeaways || []),
    ...article.sections.flatMap((s) => [
      s.heading,
      ...s.paragraphs,
      ...(s.bullets || []),
      ...(s.table ? [s.table.headers.join(" "), ...s.table.rows.flat()] : []),
      ...(s.callout ? [s.callout.title, s.callout.body] : []),
    ]),
  ];
  return textParts.join(" ").trim().split(/\s+/).length;
}
