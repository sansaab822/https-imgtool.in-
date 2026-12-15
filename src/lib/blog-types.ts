export interface BlogSectionTable {
  headers: string[];
  rows: string[][];
}

export interface BlogSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  table?: BlogSectionTable;
  callout?: {
    title: string;
    body: string;
  };
}

export interface BlogArticle {
  slug: string;
  title: string;
  seoTitle: string;
  seoDescription: string;
  category: "Optimization" | "Privacy & Security" | "Exam & ID Guides" | "Formats & Web" | "PDF Workflows";
  publishedAt: string;
  updatedAt: string;
  readingMinutes: number;
  author: string;
  authorRole: string;
  summary: string;
  keyTakeaways: string[];
  sections: BlogSection[];
  relatedToolSlugs: string[];
}
