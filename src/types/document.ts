export type RibbonTab =
  | 'file'
  | 'home'
  | 'insert'
  | 'draw'
  | 'design'
  | 'layout'
  | 'references'
  | 'mailings'
  | 'review'
  | 'view'
  | 'copilot'
  | 'plugin_curly_templates'
  | 'plugin_bangla_typing'
  | 'table_design'
  | 'smartart_design'
  | 'chart_design'
  | 'picture_format';

export interface CitationSource {
  id: string;
  type: 'book' | 'journal' | 'article' | 'conference' | 'report' | 'website' | 'misc';
  author: string;
  title: string;
  year: string;
  city?: string;
  publisher?: string;
  journalName?: string;
  volume?: string;
  issue?: string;
  pages?: string;
  url?: string;
  accessedDate?: string;
}

export interface NoteFormatOptions {
  position: 'page_bottom' | 'beneath_text' | 'doc_end' | 'section_end';
  numberFormat: 'numeric' | 'alpha' | 'roman' | 'symbols';
  startAt: number;
  numbering: 'continuous' | 'restart_page' | 'restart_section';
}

export interface FootnoteItem {
  id: string;
  number: number;
  text: string;
  isEndnote: boolean;
  blockIdx: number;
}

export interface IndexEntry {
  id: string;
  mainEntry: string;
  subentry?: string;
  page: number;
  boldPage?: boolean;
  italicPage?: boolean;
}

export interface AuthorityEntry {
  id: string;
  citation: string;
  category: 'cases' | 'statutes' | 'rules' | 'other';
  page: number;
}

export type ViewMode = 'print' | 'web' | 'read' | 'outline' | 'draft';

export type SmartArtLayoutType =
  | 'basic_list'
  | 'basic_process'
  | 'basic_cycle'
  | 'hierarchy'
  | 'basic_pyramid'
  | 'basic_radial'
  | 'basic_matrix'
  | 'basic_venn'
  | 'process_list'
  | 'process_dots'
  | 'cycle'
  | 'pyramid'
  | 'matrix'
  | 'grid'
  | 'venn';

export interface SmartArtItem {
  id: string;
  text: string;
  level: number; // 0 = main item, 1 = sub-bullet
  subtext?: string;
}

export type BackstageSection =
  | 'home'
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
  | 'plugins'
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
  filePath?: string; // Native file system path if opened or saved to disk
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
  pageBorder?: PageBorderConfig;
  // Design tab metadata
  theme?: string;
  styleSet?: string;
  colorPalette?: string;
  fontPairing?: string;
  paragraphSpacing?: 'none' | 'compact' | 'tight' | 'open' | 'relaxed' | 'double';
  effectsTheme?: string;
  pageColor?: string;
  watermark?: WatermarkConfig;
}

export interface WatermarkConfig {
  enabled: boolean;
  type?: 'text' | 'image';
  text?: string;
  font?: string;
  fontSize?: number;
  color?: string;
  layout?: 'diagonal' | 'horizontal';
  opacity?: number;
  isCustom?: boolean;
}

export interface TabStopItem {
  id: string;
  positionInches: number; // inches from left margin
  type: 'left' | 'center' | 'right' | 'decimal' | 'bar';
}

export interface PageBorderConfig {
  enabled: boolean;
  style: 'none' | 'box' | 'shadow' | '3d' | 'custom' | 'art';
  lineStyle: 'solid' | 'dashed' | 'dotted' | 'double' | 'triple' | 'wave' | 'inset' | 'groove';
  color: string;
  widthPt: number; // 0.5, 1, 1.5, 2.25, 3, 4.5, 6
  edges: {
    top: boolean;
    bottom: boolean;
    left: boolean;
    right: boolean;
  };
  artStyle?: 'none' | 'gold_frame' | 'stars' | 'classic_certificate' | 'modern_ribbon' | 'deco_lines' | 'vintage_filigree';
  distancePt: number; // margin distance: 12, 18, 24, 31
  topDistancePt?: number;
  bottomDistancePt?: number;
  leftDistancePt?: number;
  rightDistancePt?: number;
  measureFrom?: 'edge' | 'text';
  surroundHeader?: boolean;
  surroundFooter?: boolean;
  applyTo: 'all_pages' | 'first_page' | 'except_first';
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
  textEffect?: string | null;
  style?: string | null;
  isCodeBlock?: boolean;
  listLevel?: number;
}

export interface RecentDocumentItem {
  id: string;
  title: string;
  updatedAt: string;
  wordCount: number;
  previewSnippet: string;
  content?: string;
}

// Mailings & Mail Merge Types
export type MailMergeType =
  | 'letters'
  | 'email'
  | 'envelopes'
  | 'labels'
  | 'directory'
  | 'normal';

export interface RecipientItem {
  id: string;
  title?: string;
  firstName: string;
  lastName: string;
  company?: string;
  address1?: string;
  address2?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  country?: string;
  email?: string;
  phone?: string;
  department?: string;
  jobTitle?: string;
  selected?: boolean;
  [key: string]: any;
}

export interface AddressBlockConfig {
  formatName: 'first' | 'full' | 'formal';
  includeCompany: boolean;
  includePostalAddress: boolean;
  formatCountry: 'always' | 'ifDifferent' | 'never';
}

export interface GreetingLineConfig {
  salutation: 'Dear' | 'To' | 'None';
  nameFormat: 'Mr. Last' | 'First' | 'First Last' | 'Full';
  punctuation: ',' | ':' | ';';
  fallbackGreeting: string;
}

export interface FormatChangeDetails {
  property: string;
  oldValue: any;
  newValue: any;
  summary: string;
}

// Tracked Revisions (Review Tab)
export interface TrackedRevision {
  id: string;
  type: 'insert' | 'delete' | 'format';
  author: string;
  date: string;
  text: string;
  originalText?: string;
  fullWord?: string;
  affectedWord?: string;
  beforeWord?: string;
  afterWord?: string;
  length?: number;
  formatDetails?: FormatChangeDetails;
  pageIndex?: number;
  status: 'pending' | 'accepted' | 'rejected';
  rect?: {
    x: number;
    y: number;
    width: number;
    height: number;
    pageIndex: number;
  };
  blockIdx?: number;
  runIdx?: number;
  charOffset?: number;
  _lastUpdated?: number;
}

// Draw Tab & Inking Types (Word Parity)
export type DrawToolType =
  | 'select'
  | 'lasso'
  | 'eraser'
  | 'pen'
  | 'red_pen'
  | 'galaxy_pen'
  | 'pencil'
  | 'highlighter'
  | 'action_pen';

export interface DrawPenItem {
  id: string;
  name: string;
  tool: DrawToolType;
  color: string;
  width: number;
  effect: 'none' | 'galaxy' | 'rainbow' | 'gold';
  opacity: number;
}

export interface DrawnStrokePoint {
  x: number;
  y: number;
  pressure?: number;
}

export interface DrawnStroke {
  id: string;
  tool: DrawToolType;
  color: string;
  width: number;
  effect?: 'none' | 'galaxy' | 'rainbow' | 'gold';
  opacity?: number;
  points: DrawnStrokePoint[];
  pageIndex: number;
}

export interface CommentReply {
  id: string;
  author: string;
  text: string;
  timestamp: string;
}

export interface DocumentComment {
  id: string;
  anchor: string;
  text: string;
  author: string;
  timestamp: string;
  replies: CommentReply[];
  resolved: boolean;
  date?: string;
  pageIndex?: number;
  x?: number;
  y?: number;
}


