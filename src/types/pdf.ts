export type ZoomLevel = 'small' | 'medium' | 'large';

export type ExportMode = 'merge' | 'extract-selected' | 'split-each' | 'split-ranges';

export type StampPosition =
  | 'bottom-center'
  | 'bottom-left'
  | 'bottom-right'
  | 'top-center'
  | 'top-left'
  | 'top-right';

export type StampFormat = 'page-x-of-y' | 'x-slash-y' | 'x-only' | 'page-x';

export interface StampSettings {
  enabled: boolean;
  format: StampFormat;
  position: StampPosition;
  fontSize: number;
  startNumber: number;
}

export interface SourcePdf {
  id: string;
  name: string;
  byteLength: number;
  bytes: Uint8Array;
  pageCount: number;
  color: string;
}

export interface PageItem {
  id: string;
  sourceId: string;
  sourcePageIndex: number; // 0-based index in source PDF
  originalPageNumber: number; // 1-based display number in source PDF
  rotation: number; // Added user rotation in degrees: 0 | 90 | 180 | 270
  nativeRotation: number; // Intrinsic PDF rotation
  widthPt: number; // Visual width at user rotation 0
  heightPt: number; // Visual height at user rotation 0
  thumbnailUrl: string;
  selected: boolean;
}

export interface LoadErrorItem {
  id: string;
  fileName: string;
  reason: 'password' | 'corrupted' | 'invalid-type' | 'unknown';
  message: string;
}

export interface RangeParseResult {
  indices: number[]; // 0-based indices into current workspace pages
  groups: number[][]; // Each range token as a 0-based index array (for Split by Ranges)
  error: string | null;
}
