import type { MetadataRoute } from "next";
import { BLOG_ARTICLES } from "@/lib/blog";
import { SITE } from "@/lib/site";
import { TOOLS_REGISTRY } from "@/lib/tools-registry";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date("2026-12-29");

  const corePages: MetadataRoute.Sitemap = [
    { url: `${SITE.url}/`, lastModified: now, changeFrequency: "weekly", priority: 1.0 },
    { url: `${SITE.url}/hi`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE.url}/hi/aadhaar-card-print-size-a4`, lastModified: now, changeFrequency: "monthly", priority: 0.9 },
    { url: `${SITE.url}/all-image-converters`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE.url}/blog`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE.url}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE.url}/author/sandeep-singh`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE.url}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE.url}/privacy-policy`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE.url}/terms`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE.url}/disclaimer`, lastModified: now, changeFrequency: "monthly", priority: 0.4 },
    { url: `${SITE.url}/editorial-policy`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
  ];

  const toolPages: MetadataRoute.Sitemap = TOOLS_REGISTRY.map((tool) => ({
    url: `${SITE.url}/${tool.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: tool.featured ? 0.95 : 0.85,
  }));

  const blogPages: MetadataRoute.Sitemap = BLOG_ARTICLES.map((post) => ({
    url: `${SITE.url}/blog/${post.slug}`,
    lastModified: new Date(post.updatedAt),
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  return [...corePages, ...toolPages, ...blogPages];
}
