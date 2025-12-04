export interface ParsedCodeFrame {
  file: string | null;
  line: number | null;
  column: number | null;
  message: string | null;
}

/**
 * Parse a single-line code-frame string into structured information.
 */
export declare function parseCodeFrame(input: string): ParsedCodeFrame;
