import { CONVERTER_TOOL_GUIDES } from "./tool-guides-converter";
import { EXAM_TOOL_GUIDES } from "./tool-guides-exam";
import { IMAGE_TOOL_GUIDES } from "./tool-guides-image";
import { PDF_TOOL_GUIDES } from "./tool-guides-pdf";
import type { ToolGuideContent } from "./tool-guides-types";
import { UTILITY_TOOL_GUIDES } from "./tool-guides-utilities";

export type { ToolFaqItem, ToolGuideContent, ToolSpecTable, ToolStep } from "./tool-guides-types";

export const ALL_TOOL_GUIDES: Record<string, ToolGuideContent> = {
  ...IMAGE_TOOL_GUIDES,
  ...EXAM_TOOL_GUIDES,
  ...CONVERTER_TOOL_GUIDES,
  ...PDF_TOOL_GUIDES,
  ...UTILITY_TOOL_GUIDES,
};

export function getToolGuide(slug: string): ToolGuideContent {
  const guide = ALL_TOOL_GUIDES[slug];
  if (!guide) {
    throw new Error(`Missing guide content for tool slug: ${slug}`);
  }
  return guide;
}
