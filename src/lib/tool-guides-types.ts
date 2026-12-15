export interface ToolSpecTable {
  caption: string;
  headers: string[];
  rows: string[][];
}

export interface ToolFaqItem {
  q: string;
  a: string;
}

export interface ToolStep {
  title: string;
  detail: string;
}

export interface ToolGuideContent {
  slug: string;
  introParagraphs: string[];
  engineeringHeading: string;
  engineeringBody: string[];
  steps: ToolStep[];
  specTable: ToolSpecTable;
  proTips: string[];
  limitations: string[];
  faqs: ToolFaqItem[];
}
