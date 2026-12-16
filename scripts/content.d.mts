// Types for scripts/content.mjs.
import type { ContentBundle, LoadedContent } from "../src/content/types";

export declare const STAGES: string[];
export declare const QUESTION_TYPES: string[];
export declare const TEST_TYPES: string[];
export declare const SECTIONS: string[];
export declare function contentDirs(root?: string): { dir: string; private: boolean }[];
export declare function loadContent(root?: string, options?: { withSolutions?: boolean }): LoadedContent;
export declare function buildBundle(content: LoadedContent, options?: { includeEmbargoed?: boolean }): ContentBundle;
export declare function fingerprintText(text: string): string;
export declare function leakFingerprints(content: LoadedContent): { text: string; why: string }[];
