import {
  CitationSource,
  FootnoteItem,
  IndexEntry,
  AuthorityEntry,
  CommentReply,
} from '../../types/document';
import { CaretRect } from '../tauriDocxService';

export interface DocPosition {
  block_idx: number;
  run_idx: number;
  char_offset: number;
  table_cell?: {
    row_idx: number;
    col_idx: number;
  };
}

export interface SelectionRange {
  start: DocPosition;
  end: DocPosition;
}

export interface SelectionRect {
  page_index: number;
  x: number;
  y: number;
  width: number;
  height: number;
  isTableCell?: boolean;
}

export interface SearchMatchHighlight {
  match_index: number;
  page_index: number;
  x: number;
  y: number;
  width: number;
  height: number;
  is_active: boolean;
  block_idx: number;
  run_idx: number;
  char_start: number;
  length: number;
  table_cell?: {
    row_idx: number;
    col_idx: number;
  };
}

export interface SearchResultInfo {
  total: number;
  activeIndex: number;
  matches: SearchMatchHighlight[];
  caret?: CaretRect;
}

export interface TableCellRange {
  table_block_idx: number;
  start_row: number;
  start_col: number;
  end_row: number;
  end_col: number;
}

export interface Run {
  id: string;
  text: string;
  font_family: string;
  font_size_pt: number;
  bold: boolean;
  italic: boolean;
  underline: boolean;
  strikethrough: boolean;
  subscript: boolean;
  superscript: boolean;
  color: string;
  highlight?: string | null;
  text_effect?: 'none' | 'shadow' | 'reflection' | 'glow' | 'outline' | null;
  wordart_preset?: string | null;
  link_url?: string | null;
  bookmark_name?: string | null;
  comment_id?: string | null;
  placeholder?: string | null;
  date_format?: string | null;
  date_auto_update?: boolean;
  revision_id?: string | null;
  revision_type?: 'insert' | 'delete' | 'format' | null;
  revision_author?: string | null;
  revision_date?: string | null;
}

export interface Paragraph {
  id: string;
  runs: Run[];
  alignment: 'left' | 'center' | 'right' | 'justify';
  indent_left_twips: number;
  indent_right_twips: number;
  first_line_twips: number;
  spacing_before_twips: number;
  spacing_after_twips: number;
  line_spacing_multiplier: number;
  line_spacing_twips?: number;
  line_rule?: 'auto' | 'exact' | 'atLeast';
  tab_stops_twips?: number[];
  tab_stops?: Array<{
    pos_twips: number;
    align: 'left' | 'center' | 'right' | 'decimal' | 'bar';
    leader?: 'none' | 'dot' | 'hyphen' | 'underscore';
  }>;
  contextual_spacing?: boolean;
  page_break_before?: boolean;
  keep_next?: boolean;
  keep_lines?: boolean;
  list_type?: 'bullet' | 'number' | null;
  list_level?: number;
  list_style?: 'bullet' | 'circle' | 'square' | 'dash' | 'arrow' | 'decimal' | 'lower-alpha' | 'upper-alpha' | 'lower-roman' | 'upper-roman' | null;
  list_id?: string;
  list_start?: number;
  list_prefix?: string;
  is_code_block?: boolean;
  code_language?: string | null;
  heading_level?: number | null;
  border?: 'none' | 'bottom' | 'top' | 'left' | 'right' | 'box' | 'shadow' | 'custom' | null;
  border_color?: string | null;
  border_width_pt?: number | null;
  border_style?: string | null;
  border_edges?: { top: boolean; bottom: boolean; left: boolean; right: boolean } | null;
  background_color?: string | null;
  style_name?: string | null;
  padding_pt?: number | null;
  is_textbox?: boolean;
  textbox_style?: string | null;
  placeholder?: string | null;
  bookmark?: string;
  is_toc_header?: boolean;
  is_toc_item?: boolean;
  toc_source?: 'headings' | 'bookmarks';
  toc_target_block_idx?: number;
  is_footnote?: boolean;
  is_endnote?: boolean;
  note_index?: number;
  is_caption?: boolean;
  caption_label?: string;
  is_bibliography?: boolean;
  drop_cap?: 'none' | 'drop' | 'margin' | null;
  drop_cap_lines?: number;
  drop_cap_distance_pt?: number;
  drop_cap_font?: string | null;
}

export interface TableCell {
  id: string;
  paragraphs: Paragraph[];
  width_twips: number;
  width_px?: number;
  shading?: string | null;
  border_color?: string;
  border_width_pt?: number;
  border_edges?: { top?: boolean; bottom?: boolean; left?: boolean; right?: boolean } | null;
  border_top?: { style?: string; size_pt?: number; color?: string } | null;
  border_bottom?: { style?: string; size_pt?: number; color?: string } | null;
  border_left?: { style?: string; size_pt?: number; color?: string } | null;
  border_right?: { style?: string; size_pt?: number; color?: string } | null;
  vertical_align?: 'top' | 'center' | 'bottom';
  padding_top_twips?: number;
  padding_bottom_twips?: number;
  padding_left_twips?: number;
  padding_right_twips?: number;
  col_span?: number;
  row_span?: number;
  is_merged?: boolean;
}

export interface TableRow {
  id: string;
  cells: TableCell[];
  height_px?: number;
  is_header?: boolean;
  cant_split?: boolean;
}

export interface TableBlock {
  id: string;
  rows: TableRow[];
  alignment: 'left' | 'center' | 'right';
  theme_color?: string;
  style_preset?: string;
  border_type?: string;
  col_widths_px?: number[];
  style_options?: {
    headerRow?: boolean;
    totalRow?: boolean;
    bandedRows?: boolean;
    firstColumn?: boolean;
    lastColumn?: boolean;
    bandedColumns?: boolean;
  };
}

export interface ImageBlock {
  id: string;
  src: string;
  width_px: number;
  height_px: number;
  alt: string;
  styleId?: string;
  borderColor?: string;
  borderWidth?: number;
  borderStyle?: string;
  effectId?: string;
  brightness?: number;
  contrast?: number;
  colorPreset?: string;
  artisticEffect?: string;
  crop?: any;
  wrapMode?: 'inline' | 'square' | 'tight' | 'top_bottom' | 'behind' | 'in_front';
  position?: { x?: number; y?: number; relativeH?: string; relativeV?: string; alignH?: string; alignV?: string };
  spacing_before_twips?: number;
  spacing_after_twips?: number;
  rotation?: number;
  flipH?: boolean;
  flipV?: boolean;
  opacity?: number;
  zIndex?: number;
  vectorSvg?: string;
}

export interface IllustrationBlock {
  id: string;
  illustrationType: 'smartart' | 'chart' | 'drawing' | 'icon' | 'equation' | 'shape';
  html: string;
  width_px: number;
  height_px: number;
  alt?: string;
  data?: any;
  wrapMode?: 'inline' | 'square' | 'tight' | 'top_bottom' | 'behind' | 'in_front';
  position?: { x?: number; y?: number; relativeH?: string; relativeV?: string; alignH?: string; alignV?: string };
  spacing_before_twips?: number;
  spacing_after_twips?: number;
  rotation?: number;
  flipH?: boolean;
  flipV?: boolean;
  opacity?: number;
  zIndex?: number;
  vectorSvg?: string;
}

export type BlockElement =
  | { type: 'paragraph'; data: Paragraph }
  | { type: 'table'; data: TableBlock }
  | { type: 'image'; data: ImageBlock }
  | { type: 'illustration'; data: IllustrationBlock }
  | { type: 'page_break'; style?: 'dotted' | 'solid'; breakPage?: boolean; label?: string }
  | { type: 'column_break' };

export interface PageMargins {
  top_twips: number;
  bottom_twips: number;
  left_twips: number;
  right_twips: number;
}

export interface SectionProperties {
  page_size: 'a4' | 'letter' | 'legal' | 'executive' | 'a5' | 'a3' | 'b5';
  orientation: 'portrait' | 'landscape';
  margins: PageMargins;
  columns: number;
  column_gap_twips: number;
  header_text: string;
  footer_text: string;
  show_header: boolean;
  show_footer: boolean;
  page_number_format: string;
  page_number_position: string;
  page_color: string;
  watermark?: {
    enabled: boolean;
    text: string;
    font: string;
    fontSize: number;
    color: string;
    layout: 'diagonal' | 'horizontal';
    opacity: number;
  } | null;
  page_border?: {
    enabled: boolean;
    style: string;
    lineStyle: string;
    color: string;
    widthPt: number;
    distancePt: number;
    topDistancePt?: number;
    bottomDistancePt?: number;
    leftDistancePt?: number;
    rightDistancePt?: number;
    measureFrom?: 'edge' | 'text';
    surroundHeader?: boolean;
    surroundFooter?: boolean;
    edges?: { top: boolean; bottom: boolean; left: boolean; right: boolean };
    artStyle?: string;
    applyTo?: string;
  } | null;
  theme: string;
}

export interface CommentData {
  id: string;
  author: string;
  date: string;
  timestamp?: string;
  text: string;
  selectedText?: string;
  block_idx?: number;
  replies?: CommentReply[];
  resolved?: boolean;
}

export interface DocxDocument {
  id: string;
  title: string;
  author: string;
  created_at: string;
  updated_at: string;
  section: SectionProperties;
  body: BlockElement[];
  comments?: Record<string, CommentData>;
  bookmarks?: Record<string, { id?: string; name: string; block_idx: number; run_idx?: number; text?: string }>;
  citations?: Record<string, CitationSource>;
  citation_style?: string;
  index_entries?: IndexEntry[];
  authorities?: AuthorityEntry[];
}

// Measurement Utilities

export interface HistoryEntry {
  id: string;
  label: string;
  timestamp: number;
}

export interface HistorySnapshot {
  id: string;
  label: string;
  timestamp: number;
  doc: DocxDocument;
  caret: DocPosition;
}
