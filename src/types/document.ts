export type RibbonTab =
  | 'file'
  | 'home'
  | 'insert'
  | 'layout'
  | 'review'
  | 'view'
  | 'copilot'
  | 'table_design';

export type BackstageSection =
  | 'info'
  | 'new'
  | 'open'
  | 'save'
  | 'save_as'
  | 'print'
  | 'share'
  | 'export'
  | 'close'
  | 'account'
  | 'options'
  | 'desktop';

export type PageSize = 'a4' | 'letter' | 'legal' | 'executive' | 'a5' | 'a3' | 'b5';
export type PageOrientation = 'portrait' | 'landscape';

export interface PageMargins {
  top: number; // in inches
  bottom: number;
  left: number;
  right: number;
}

export type PageNumberFormat =
  | 'page_x_of_y' // "Page 1 of 1"
  | 'page_x' // "Page 1"
  | 'number_only' // "1"
  | 'roman' // "Page I of I"
  | 'dashes' // "- 1 -"
  | 'none'; // Hidden / Removed

export type PageNumberPosition = 'left' | 'center' | 'right';

export interface DocumentMetadata {
  id: string;
  title: string;
  author: string;
  createdAt: string;
  updatedAt: string;
  wordCount: number;
  charCount: number;
  readingTimeMinutes: number;
  pageSize: PageSize;
  orientation: PageOrientation;
  margins: PageMargins;
  zoom: number; // percentage, e.g. 100
  pageNumberFormat: PageNumberFormat;
  pageNumberPosition: PageNumberPosition;
  headerText?: string;
  footerText?: string;
  showHeader?: boolean;
  showFooter?: boolean;
  headerStyle?: string;
  footerStyle?: string;
  differentFirstPage?: boolean;
  headerDistanceFromTop?: number;
  footerDistanceFromBottom?: number;
  // Layout tab metadata
  columns?: number;
  columnGap?: string;
  columnLineBetween?: boolean;
  columnPreset?: 'one' | 'two' | 'three' | 'left' | 'right';
  lineNumbers?: 'none' | 'continuous' | 'restart_page';
  hyphenation?: 'none' | 'automatic' | 'manual';
  leftIndent?: number; // in inches
  rightIndent?: number; // in inches
  spacingBefore?: number; // in pt
  spacingAfter?: number; // in pt
}

export interface ActiveFormatting {
  fontName: string;
  fontSize: string;
  bold: boolean;
  italic: boolean;
  underline: boolean;
  strikethrough: boolean;
  subscript: boolean;
  superscript: boolean;
  color: string;
  highlight: string;
  align: 'left' | 'center' | 'right' | 'justify';
  isBulletList: boolean;
  isOrderedList: boolean;
  lineSpacing: string;
  heading: string;
}

export interface RecentDocumentItem {
  id: string;
  title: string;
  updatedAt: string;
  wordCount: number;
  previewSnippet: string;
}
