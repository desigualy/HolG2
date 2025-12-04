// types/text.ts
//
// Text / content domain types.
// These are used by utilities such as emotionalTruncate, summarisation
// helpers, and any component that needs structured text metadata.

/**
 * Basic text block used in summaries, snippets, etc.
 */
export interface TextBlock {
  id: string;
  /**
   * Raw text content (no HTML).
   */
  content: string;
  /**
   * Optional language hint (BCP-47), e.g. "en-GB".
   */
  lang?: string;
}

/**
 * How we plan to truncate or summarise longer text.
 */
export type TruncationStrategy =
  | 'soft' // truncate on word boundaries with ellipsis
  | 'hard' // cut at exact character length
  | 'sentence' // cut at sentence boundary
  | 'none';

export interface TruncationConfig {
  maxChars: number;
  strategy: TruncationStrategy;
  /**
   * If true, ellipsis ("…") may be appended when text is cut.
   */
  addEllipsis?: boolean;
}

/**
 * Highlight span used for search result snippets.
 */
export interface HighlightSpan {
  start: number; // inclusive character index
  end: number;   // exclusive character index
  /**
   * Optional label for the highlight (e.g. "query", "emotion").
   */
  kind?: string;
}

/**
 * Localised text bundle.
 */
export interface LocalisedText {
  /**
   * Fallback text when a better locale is not available.
   */
  default: string;
  /**
   * Mapping of locale → text.
   */
  translations?: Record<string, string>;
}

/**
 * Rich-text descriptor used for content editor outputs.
 * This is intentionally minimal and does not try to model a full AST.
 */
export interface RichTextBlock {
  id: string;
  /**
   * Subset of markdown or html-ish text.
   */
  body: string;
  /**
   * Optional title for this block.
   */
  title?: string;
  /**
   * Optional highlight spans (relative to `body`).
   */
  highlights?: HighlightSpan[];
}

/**
 * Result of applying truncation logic to a piece of text.
 */
export interface TruncatedText {
  original: string;
  truncated: string;
  wasTruncated: boolean;
}

/**
 * A small, serialisable "copy bundle" for UI components
 * that want to inject text with optional rich/markdown variants.
 */
export interface CopyBundle {
  id: string;
  /**
   * Plain text fallback.
   */
  text: string;
  /**
   * Optional markdown-formatted version of the same copy.
   */
  markdown?: string;
  /**
   * Optional localised alternatives.
   */
  localised?: LocalisedText;
}
