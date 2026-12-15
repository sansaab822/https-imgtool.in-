import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ToolPageTemplate } from "@/components/ToolPageTemplate";
import { SITE } from "@/lib/site";
import { TOOL_BY_SLUG, TOOLS_REGISTRY } from "@/lib/tools-registry";

export const dynamicParams = false;

export function generateStaticParams() {
  return TOOLS_REGISTRY.map((tool) => ({ slug: tool.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tool = TOOL_BY_SLUG[slug];
  if (!tool) return {};

  const canonicalUrl = `${SITE.url}/${tool.slug}`;
  return {
    title: tool.seoTitle,
    description: tool.description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: tool.seoTitle,
      description: tool.description,
      url: canonicalUrl,
      siteName: SITE.name,
      type: "website",
    },
  };
}

export default async function DynamicToolPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tool = TOOL_BY_SLUG[slug];
  if (!tool) notFound();

  return <ToolPageTemplate tool={tool} />;
}
