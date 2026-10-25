import React, { useState, useRef, useEffect } from 'react';
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Subscript,
  Superscript,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  List,
  ListOrdered,
  Indent,
  Outdent,
  Table as TableIcon,
  Image as ImageIcon,
  Link as LinkIcon,
  Search,
  Sparkles,
  FileText,
  Palette,
  Highlighter,
  Quote,
  Scissors,
  Copy,
  Clipboard,
  Minus,
  Hash,
  Trash2,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ArrowUpRight,
  Paintbrush,
  ArrowDownAZ,
  Pilcrow,
  PaintBucket,
  MousePointer,
  RotateCcw,
  Sliders,
  Type,
  Square,
  Globe,
  BookOpen,
  Bookmark,
  MessageSquare,
  Video,
  Tag,
} from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';
import { RibbonTab, PageNumberFormat, PageNumberPosition } from '../../types/document';
import { DrawingModal } from '../dialogs/DrawingModal';
import { OnlineVideoModal } from '../dialogs/OnlineVideoModal';
import { StockImagesModal } from '../dialogs/StockImagesModal';
import { BookmarksModal } from '../dialogs/BookmarksModal';
import { CommentModal } from '../dialogs/CommentModal';
import { HeaderFooterModal } from '../dialogs/HeaderFooterModal';
import { EquationModal } from '../dialogs/EquationModal';
import { SymbolModal } from '../dialogs/SymbolModal';
import { EmojiPopover } from '../dialogs/EmojiPopover';

interface RibbonProps {
  onExecuteCommand: (command: string, value?: string) => void;
  onInsertTable: (rows: number, cols: number, stylePreset?: string) => void;
  onFormatTable?: (stylePreset: string) => void;
  onInsertTableRow?: (position?: 'above' | 'below') => void;
  onInsertTableColumn?: (position?: 'left' | 'right') => void;
  onDeleteTableRow?: () => void;
  onDeleteTableColumn?: () => void;
  onDeleteTable?: () => void;
  onSetTableCellShading?: (color: string) => void;
  onInsertImage: () => void;
  onInsertLink: () => void;
  onPageBreak?: (style?: 'dotted' | 'solid') => void;
  onInsertHtml?: (html: string) => void;
  onChangeCase?: (type: 'sentence' | 'lowercase' | 'uppercase' | 'capitalize' | 'toggle') => void;
  onClearFormatting?: () => void;
  onSortParagraphs?: (ascending?: boolean) => void;
  onApplyStyle?: (styleName: string) => void;
  onSetUnderlineStyle?: (style: string, color?: string) => void;
  onSetParagraphShading?: (color: string) => void;
  onSetParagraphBorder?: (borderType: string) => void;
  onSetTextEffect?: (effectType: string) => void;
  onCopyFormatting?: () => void;
  onSelectCurrentBlock?: () => void;
  // Contextual Table Design
  onUpdateTableStyleOptions?: (options: Partial<{
    headerRow: boolean;
    totalRow: boolean;
    bandedRows: boolean;
    firstColumn: boolean;
    lastColumn: boolean;
    bandedColumns: boolean;
  }>) => void;
  onSetTableThemeColor?: (color: string) => void;
  onSetTableCellAlignment?: (align: string) => void;
  onSetTableBorders?: (borderType: string) => void;
  // Clipboard & Preview handlers
  onCut?: () => void;
  onCopy?: () => void;
  onPaste?: (mode?: 'source' | 'merge' | 'text') => void;
  onPreviewFont?: (fontFamily: string) => void;
  onPreviewFontSize?: (fontSize: string) => void;
  onPreviewStyle?: (styleName: string) => void;
  onPreviewWordArt?: (preset: string) => void;
  onRevertPreview?: () => void;
  // Pages & Text elements
  onInsertBlankPage?: () => void;
  onInsertTextBox?: (style?: string) => void;
  onInsertWordArt?: (stylePreset?: string) => void;
  // Layout Tab handlers
  onSetParagraphIndent?: (type: 'left' | 'right', valueInInches: number) => void;
  onSetParagraphSpacing?: (type: 'before' | 'after', valueInPt: number) => void;
  onRotateElement?: (deg: number, flip?: 'x' | 'y') => void;
  onAlignElement?: (align: string) => void;
  onWrapTextElement?: (mode: string) => void;
  onPositionElement?: (pos: string) => void;
  onBringForwardElement?: (sendToFront?: boolean) => void;
  onSendBackwardElement?: (sendToBack?: boolean) => void;
  onGroupElements?: (ungroup?: boolean) => void;
  onInsertColumnBreak?: (options?: {
    style?: 'dotted' | 'solid' | 'dashed' | 'clean';
    spacing?: 'compact' | 'normal' | 'generous';
    label?: string;
  }) => void;
  // SmartArt, Chart & Icons
  onInsertSmartArt?: () => void;
  onInsertChart?: () => void;
  onInsertIcon?: () => void;
  onUpdateSmartArtLayout?: (layout: string) => void;
  onUpdateSmartArtColorTheme?: (theme: string) => void;
  onAddSmartArtShape?: () => void;
  onResetSmartArt?: () => void;
  onUpdateChartType?: (type: string) => void;
  onUpdateChartTitle?: (title: string) => void;
  onUpdateChartLegend?: (pos: string) => void;
  onUpdateChartDataLabels?: (show: boolean) => void;
  onUpdateChartDimensions?: (w: number, h: number) => void;
  onOpenChartDataEditor?: () => void;
}

const TableOptionIcon: React.FC<{
  type: 'header' | 'total' | 'bandedRows' | 'firstCol' | 'lastCol' | 'bandedCols';
  checked: boolean;
}> = ({ type, checked }) => {
  const activeColor = '#0078D4';
  const inactiveColor = '#CBD5E1';
  return (
    <svg width="18" height="15" viewBox="0 0 18 15" className="shrink-0">
      <rect x="0.5" y="0.5" width="17" height="14" fill="#FFFFFF" stroke="#605E5C" strokeWidth="0.8" rx="0.5" />
      <line x1="6" y1="0.5" x2="6" y2="14.5" stroke="#CBD5E1" strokeWidth="0.6" />
      <line x1="12" y1="0.5" x2="12" y2="14.5" stroke="#CBD5E1" strokeWidth="0.6" />
      <line x1="0.5" y1="5" x2="17.5" y2="5" stroke="#CBD5E1" strokeWidth="0.6" />
      <line x1="0.5" y1="10" x2="17.5" y2="10" stroke="#CBD5E1" strokeWidth="0.6" />
      {type === 'header' && (
        <rect x="0.5" y="0.5" width="17" height="4.5" fill={checked ? activeColor : inactiveColor} opacity={checked ? 0.95 : 0.4} />
      )}
      {type === 'total' && (
        <rect x="0.5" y="10" width="17" height="4.5" fill={checked ? activeColor : inactiveColor} opacity={checked ? 0.95 : 0.4} />
      )}
      {type === 'bandedRows' && (
        <>
          <rect x="0.5" y="0.5" width="17" height="4.5" fill={checked ? activeColor : inactiveColor} opacity={checked ? 0.95 : 0.4} />
          <rect x="0.5" y="10" width="17" height="4.5" fill={checked ? activeColor : inactiveColor} opacity={checked ? 0.95 : 0.4} />
        </>
      )}
      {type === 'firstCol' && (
        <rect x="0.5" y="0.5" width="5.5" height="14" fill={checked ? activeColor : inactiveColor} opacity={checked ? 0.95 : 0.4} />
      )}
      {type === 'lastCol' && (
        <rect x="12" y="0.5" width="5.5" height="14" fill={checked ? activeColor : inactiveColor} opacity={checked ? 0.95 : 0.4} />
      )}
      {type === 'bandedCols' && (
        <>
          <rect x="0.5" y="0.5" width="5.5" height="14" fill={checked ? activeColor : inactiveColor} opacity={checked ? 0.95 : 0.4} />
          <rect x="12" y="0.5" width="5.5" height="14" fill={checked ? activeColor : inactiveColor} opacity={checked ? 0.95 : 0.4} />
        </>
      )}
    </svg>
  );
};

// ================= EXACT TABLE STYLE THUMBNAILS (FROM SCREENSHOT) =================
const PlainGridThumb = () => (
  <svg width="46" height="32" viewBox="0 0 46 32" className="w-full h-full">
    <rect x="0.5" y="0.5" width="45" height="31" fill="#FFFFFF" stroke="#333333" strokeWidth="1" />
    <line x1="0" y1="7" x2="46" y2="7" stroke="#333333" strokeWidth="0.8" />
    <line x1="0" y1="13" x2="46" y2="13" stroke="#333333" strokeWidth="0.6" />
    <line x1="0" y1="19" x2="46" y2="19" stroke="#333333" strokeWidth="0.6" />
    <line x1="0" y1="25" x2="46" y2="25" stroke="#333333" strokeWidth="0.6" />
    <line x1="11" y1="0" x2="11" y2="32" stroke="#333333" strokeWidth="0.6" />
    <line x1="23" y1="0" x2="23" y2="32" stroke="#333333" strokeWidth="0.6" />
    <line x1="34" y1="0" x2="34" y2="32" stroke="#333333" strokeWidth="0.6" />
    {[4, 10, 16, 22, 28].map((y, i) => (
      <g key={i}>
        <line x1="3" y1={y} x2="8" y2={y} stroke="#333333" strokeWidth="0.8" />
        <line x1="14" y1={y} x2="20" y2={y} stroke="#333333" strokeWidth="0.8" />
        <line x1="26" y1={y} x2="31" y2={y} stroke="#333333" strokeWidth="0.8" />
        <line x1="37" y1={y} x2="43" y2={y} stroke="#333333" strokeWidth="0.8" />
      </g>
    ))}
  </svg>
);

const LightShadingThumb = () => (
  <svg width="46" height="32" viewBox="0 0 46 32" className="w-full h-full">
    <rect x="0.5" y="0.5" width="45" height="31" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="0.8" />
    <line x1="0" y1="7" x2="46" y2="7" stroke="#CBD5E1" strokeWidth="0.6" strokeDasharray="1.5 1" />
    <line x1="0" y1="13" x2="46" y2="13" stroke="#E2E8F0" strokeWidth="0.6" strokeDasharray="1.5 1" />
    <line x1="0" y1="19" x2="46" y2="19" stroke="#E2E8F0" strokeWidth="0.6" strokeDasharray="1.5 1" />
    <line x1="0" y1="25" x2="46" y2="25" stroke="#E2E8F0" strokeWidth="0.6" strokeDasharray="1.5 1" />
    <line x1="11" y1="0" x2="11" y2="32" stroke="#E2E8F0" strokeWidth="0.6" strokeDasharray="1.5 1" />
    <line x1="23" y1="0" x2="23" y2="32" stroke="#E2E8F0" strokeWidth="0.6" strokeDasharray="1.5 1" />
    <line x1="34" y1="0" x2="34" y2="32" stroke="#E2E8F0" strokeWidth="0.6" strokeDasharray="1.5 1" />
    {[4, 10, 16, 22, 28].map((y, i) => (
      <g key={i}>
        <line x1="3" y1={y} x2="8" y2={y} stroke="#94A3B8" strokeWidth="0.8" />
        <line x1="14" y1={y} x2="20" y2={y} stroke="#94A3B8" strokeWidth="0.8" />
        <line x1="26" y1={y} x2="31" y2={y} stroke="#94A3B8" strokeWidth="0.8" />
        <line x1="37" y1={y} x2="43" y2={y} stroke="#94A3B8" strokeWidth="0.8" />
      </g>
    ))}
  </svg>
);

const LightGridThumb = () => (
  <svg width="46" height="32" viewBox="0 0 46 32" className="w-full h-full">
    <rect x="0.5" y="0.5" width="45" height="31" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="0.8" />
    <line x1="0" y1="7" x2="46" y2="7" stroke="#94A3B8" strokeWidth="0.7" />
    <line x1="0" y1="13" x2="46" y2="13" stroke="#CBD5E1" strokeWidth="0.6" />
    <line x1="0" y1="19" x2="46" y2="19" stroke="#CBD5E1" strokeWidth="0.6" />
    <line x1="0" y1="25" x2="46" y2="25" stroke="#CBD5E1" strokeWidth="0.6" />
    <line x1="11" y1="0" x2="11" y2="32" stroke="#CBD5E1" strokeWidth="0.6" />
    <line x1="23" y1="0" x2="23" y2="32" stroke="#CBD5E1" strokeWidth="0.6" />
    <line x1="34" y1="0" x2="34" y2="32" stroke="#CBD5E1" strokeWidth="0.6" />
    {[4, 10, 16, 22, 28].map((y, i) => (
      <g key={i}>
        <line x1="3" y1={y} x2="8" y2={y} stroke="#64748B" strokeWidth="0.8" />
        <line x1="14" y1={y} x2="20" y2={y} stroke="#64748B" strokeWidth="0.8" />
        <line x1="26" y1={y} x2="31" y2={y} stroke="#64748B" strokeWidth="0.8" />
        <line x1="37" y1={y} x2="43" y2={y} stroke="#64748B" strokeWidth="0.8" />
      </g>
    ))}
  </svg>
);

const HorizontalRulesThumb = () => (
  <svg width="46" height="32" viewBox="0 0 46 32" className="w-full h-full">
    <line x1="0" y1="1" x2="46" y2="1" stroke="#333333" strokeWidth="1" />
    <line x1="0" y1="7" x2="46" y2="7" stroke="#333333" strokeWidth="1" />
    <line x1="0" y1="13" x2="46" y2="13" stroke="#64748B" strokeWidth="0.5" strokeDasharray="2 1" />
    <line x1="0" y1="19" x2="46" y2="19" stroke="#64748B" strokeWidth="0.5" strokeDasharray="2 1" />
    <line x1="0" y1="25" x2="46" y2="25" stroke="#64748B" strokeWidth="0.5" strokeDasharray="2 1" />
    <line x1="0" y1="31" x2="46" y2="31" stroke="#333333" strokeWidth="1" />
    {[4, 10, 16, 22, 28].map((y, i) => (
      <g key={i}>
        <line x1="3" y1={y} x2="8" y2={y} stroke="#333333" strokeWidth="0.8" />
        <line x1="14" y1={y} x2="20" y2={y} stroke="#333333" strokeWidth="0.8" />
        <line x1="26" y1={y} x2="31" y2={y} stroke="#333333" strokeWidth="0.8" />
        <line x1="37" y1={y} x2="43" y2={y} stroke="#333333" strokeWidth="0.8" />
      </g>
    ))}
  </svg>
);

const HeaderFirstColThumb = () => (
  <svg width="46" height="32" viewBox="0 0 46 32" className="w-full h-full">
    <line x1="0" y1="1" x2="46" y2="1" stroke="#333333" strokeWidth="1.2" />
    <line x1="0" y1="7" x2="46" y2="7" stroke="#333333" strokeWidth="1.2" />
    <line x1="12" y1="0" x2="12" y2="32" stroke="#333333" strokeWidth="1.2" />
    <line x1="12" y1="13" x2="46" y2="13" stroke="#94A3B8" strokeWidth="0.5" strokeDasharray="2 1" />
    <line x1="12" y1="19" x2="46" y2="19" stroke="#94A3B8" strokeWidth="0.5" strokeDasharray="2 1" />
    <line x1="12" y1="25" x2="46" y2="25" stroke="#94A3B8" strokeWidth="0.5" strokeDasharray="2 1" />
    <line x1="23" y1="7" x2="23" y2="32" stroke="#CBD5E1" strokeWidth="0.5" strokeDasharray="2 1" />
    <line x1="34" y1="7" x2="34" y2="32" stroke="#CBD5E1" strokeWidth="0.5" strokeDasharray="2 1" />
    {[4, 10, 16, 22, 28].map((y, i) => (
      <g key={i}>
        <line x1="2" y1={y} x2="9" y2={y} stroke="#333333" strokeWidth="0.8" />
        <line x1="15" y1={y} x2="20" y2={y} stroke="#64748B" strokeWidth="0.8" />
        <line x1="26" y1={y} x2="31" y2={y} stroke="#64748B" strokeWidth="0.8" />
        <line x1="37" y1={y} x2="43" y2={y} stroke="#64748B" strokeWidth="0.8" />
      </g>
    ))}
  </svg>
);

const ArtistPaletteIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="w-6 h-6">
    <path
      d="M12 2C6.48 2 2 6.48 2 12c0 4.42 2.87 8.17 6.84 9.5.5.18 1.16-.18 1.16-.71v-1.12c0-.72.58-1.3 1.3-1.3h1.8c4.42 0 8-3.58 8-8 0-5.52-4.48-10-9.1-10.37z"
      fill="#FFFFFF"
      stroke="#605E5C"
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
    <circle cx="6.5" cy="11.5" r="1.6" fill="#E81123" />
    <circle cx="9" cy="6.5" r="1.6" fill="#FF8C00" />
    <circle cx="14.5" cy="6.5" r="1.6" fill="#107C41" />
    <circle cx="17.5" cy="11" r="1.6" fill="#0078D4" />
    <ellipse cx="14" cy="15" rx="1.6" ry="1.2" fill="#605E5C" />
  </svg>
);

const CellShadingIcon = ({ color }: { color?: string }) => (
  <div className="flex flex-col items-center">
    <svg width="22" height="20" viewBox="0 0 24 24" fill="none" className="w-5 h-5">
      <path
        d="M19.35 10.04L13.96 4.65c-.78-.78-2.05-.78-2.83 0L3.71 12.07c-.78.78-.78 2.05 0 2.83l5.66 5.66c.78.78 2.05.78 2.83 0l7.15-7.15c.78-.79.78-2.05 0-2.84l-.001-.53z"
        fill="#FFFFFF"
        stroke="#605E5C"
        strokeWidth="1.5"
      />
      <path d="M5.12 10.66L14.31 1.47" stroke="#605E5C" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M19 12c0 2-2 4-2 4s-2-2-2-4 1-3 2-3 2 1 2 3z" fill="#0078D4" />
    </svg>
    <div
      className="w-5 h-1.5 mt-0.5 rounded-xs border border-slate-400"
      style={{ backgroundColor: color || '#0078D4' }}
    />
  </div>
);

const InsertRowAboveIcon = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="w-4 h-4 shrink-0">
    <rect x="2" y="7" width="14" height="9" rx="0.5" stroke="#605E5C" strokeWidth="1" fill="#FFFFFF" />
    <line x1="2" y1="11.5" x2="16" y2="11.5" stroke="#CBD5E1" strokeWidth="0.8" />
    <line x1="9" y1="7" x2="9" y2="16" stroke="#CBD5E1" strokeWidth="0.8" />
    <rect x="2" y="2" width="14" height="3.5" rx="0.5" fill="#0078D4" />
    <path d="M9 1L6.5 3.5h5L9 1z" fill="#107C41" />
  </svg>
);

const InsertRowBelowIcon = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="w-4 h-4 shrink-0">
    <rect x="2" y="2" width="14" height="9" rx="0.5" stroke="#605E5C" strokeWidth="1" fill="#FFFFFF" />
    <line x1="2" y1="6.5" x2="16" y2="6.5" stroke="#CBD5E1" strokeWidth="0.8" />
    <line x1="9" y1="2" x2="9" y2="11" stroke="#CBD5E1" strokeWidth="0.8" />
    <rect x="2" y="12.5" width="14" height="3.5" rx="0.5" fill="#0078D4" />
    <path d="M9 17L6.5 14.5h5L9 17z" fill="#107C41" />
  </svg>
);

const InsertColLeftIcon = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="w-4 h-4 shrink-0">
    <rect x="7" y="2" width="9" height="14" rx="0.5" stroke="#605E5C" strokeWidth="1" fill="#FFFFFF" />
    <line x1="7" y1="9" x2="16" y2="9" stroke="#CBD5E1" strokeWidth="0.8" />
    <line x1="11.5" y1="2" x2="11.5" y2="16" stroke="#CBD5E1" strokeWidth="0.8" />
    <rect x="2" y="2" width="3.5" height="14" rx="0.5" fill="#0078D4" />
    <path d="M1 9L3.5 6.5v5L1 9z" fill="#107C41" />
  </svg>
);

const InsertColRightIcon = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="w-4 h-4 shrink-0">
    <rect x="2" y="2" width="9" height="14" rx="0.5" stroke="#605E5C" strokeWidth="1" fill="#FFFFFF" />
    <line x1="2" y1="9" x2="11" y2="9" stroke="#CBD5E1" strokeWidth="0.8" />
    <line x1="6.5" y1="2" x2="6.5" y2="16" stroke="#CBD5E1" strokeWidth="0.8" />
    <rect x="12.5" y="2" width="3.5" height="14" rx="0.5" fill="#0078D4" />
    <path d="M17 9L14.5 6.5v5L17 9z" fill="#107C41" />
  </svg>
);

const DeleteTableMenuIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="w-6 h-6">
    <rect x="3" y="4" width="14" height="14" rx="1" stroke="#605E5C" strokeWidth="1.4" fill="#FFFFFF" />
    <line x1="3" y1="10" x2="17" y2="10" stroke="#CBD5E1" strokeWidth="1" />
    <line x1="10" y1="4" x2="10" y2="18" stroke="#CBD5E1" strokeWidth="1" />
    <circle cx="17.5" cy="17.5" r="5.5" fill="#D83B01" stroke="#FFFFFF" strokeWidth="1.5" />
    <path d="M15.5 15.5l4 4M19.5 15.5l-4 4" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const BlankPageIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="w-6 h-6">
    <rect x="4" y="3" width="16" height="18" rx="2" stroke="#605E5C" strokeWidth="1.5" fill="#FFFFFF" />
    <path d="M14 3v5h5" stroke="#605E5C" strokeWidth="1.2" fill="none" />
    <circle cx="12" cy="13" r="3.5" fill="#0078D4" opacity="0.15" />
    <path d="M12 11.2v3.6M10.2 13h3.6" stroke="#0078D4" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const TextBoxIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="w-6 h-6">
    <rect x="3" y="3" width="18" height="18" rx="2" stroke="#0078D4" strokeWidth="1.5" strokeDasharray="3 2" fill="#F8FAFC" />
    <text x="12" y="16" textAnchor="middle" fontSize="13" fontWeight="bold" fill="#185ABD" fontFamily="serif">A</text>
  </svg>
);

const WordArtIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="w-6 h-6">
    <text x="4" y="19" fontSize="19" fontWeight="900" fill="url(#wordArtGrad)" fontFamily="Arial, sans-serif" fontStyle="italic">A</text>
    <defs>
      <linearGradient id="wordArtGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#185ABD" />
        <stop offset="50%" stopColor="#2563EB" />
        <stop offset="100%" stopColor="#7C3AED" />
      </linearGradient>
    </defs>
  </svg>
);

const PageBreakIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="w-6 h-6">
    <path d="M4 5h16v2" stroke="#605E5C" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M4 5v2" stroke="#605E5C" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M3 12h18" stroke="#0078D4" strokeWidth="1.75" strokeDasharray="3 2" strokeLinecap="round" />
    <path d="M4 19h16v-2" stroke="#605E5C" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M4 19v-2" stroke="#605E5C" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const TableGridIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="w-6 h-6">
    <rect x="3" y="3" width="18" height="18" rx="1.5" stroke="#605E5C" strokeWidth="1.5" fill="#F8FAFC" />
    <line x1="3" y1="9" x2="21" y2="9" stroke="#605E5C" strokeWidth="1.2" />
    <line x1="3" y1="15" x2="21" y2="15" stroke="#605E5C" strokeWidth="1.2" />
    <line x1="9" y1="3" x2="9" y2="21" stroke="#605E5C" strokeWidth="1.2" />
    <line x1="15" y1="3" x2="15" y2="21" stroke="#605E5C" strokeWidth="1.2" />
  </svg>
);

const PictureIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="w-6 h-6">
    <rect x="3" y="4" width="18" height="16" rx="1.5" stroke="#605E5C" strokeWidth="1.5" fill="#FFFFFF" />
    <path d="M3 16l5-5 4 4 3-3 6 6v1a1 1 0 01-1 1H4a1 1 0 01-1-1v-4z" fill="#0078D4" opacity="0.85" />
    <circle cx="16" cy="9" r="1.75" fill="#D83B01" />
  </svg>
);

const DrawingIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="w-6 h-6">
    <ellipse cx="10" cy="11" rx="6.5" ry="6.5" stroke="#605E5C" strokeWidth="1.5" fill="none" />
    <path d="M12 17l7-7a1.5 1.5 0 00-2.12-2.12l-7 7L9 18l3-1z" fill="#0078D4" stroke="#005A9E" strokeWidth="1.2" strokeLinejoin="round" />
    <path d="M9 18l1.5-3.5L14 11" stroke="#FFFFFF" strokeWidth="1" strokeLinecap="round" />
  </svg>
);

const LinkChainIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="w-6 h-6">
    <path d="M10 13a4.5 4.5 0 006.36 0l2.83-2.83a4.5 4.5 0 00-6.36-6.36L11.5 5.14" stroke="#605E5C" strokeWidth="1.6" strokeLinecap="round" />
    <path d="M14 11a4.5 4.5 0 00-6.36 0L4.81 13.83a4.5 4.5 0 006.36 6.36L12.5 18.86" stroke="#605E5C" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

const BookmarksIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="w-6 h-6">
    <path d="M6 3h12a1 1 0 011 1v17l-7-4-7 4V4a1 1 0 011-1z" stroke="#605E5C" strokeWidth="1.6" fill="#FFFFFF" strokeLinejoin="round" />
  </svg>
);

const OnlineVideoIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="w-6 h-6">
    <rect x="2" y="4" width="16" height="13" rx="1.5" stroke="#605E5C" strokeWidth="1.5" fill="#FFFFFF" />
    <line x1="2" y1="7.5" x2="5" y2="7.5" stroke="#605E5C" strokeWidth="1.2" />
    <line x1="2" y1="13.5" x2="5" y2="13.5" stroke="#605E5C" strokeWidth="1.2" />
    <line x1="15" y1="7.5" x2="18" y2="7.5" stroke="#605E5C" strokeWidth="1.2" />
    <line x1="15" y1="13.5" x2="18" y2="13.5" stroke="#605E5C" strokeWidth="1.2" />
    <circle cx="17.5" cy="16.5" r="4.5" stroke="#0078D4" strokeWidth="1.3" fill="#FFFFFF" />
    <ellipse cx="17.5" cy="16.5" rx="1.8" ry="4.5" stroke="#0078D4" strokeWidth="1" />
    <line x1="13" y1="16.5" x2="22" y2="16.5" stroke="#0078D4" strokeWidth="1" />
  </svg>
);

const NewCommentIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="w-6 h-6">
    <path d="M4 6h16a1 1 0 011 1v9a1 1 0 01-1 1H8l-5 4V7a1 1 0 011-1z" stroke="#605E5C" strokeWidth="1.5" fill="#FFFFFF" strokeLinejoin="round" />
    <path d="M6 3v6M3 6h6" stroke="#107C41" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const HeaderFooterIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="w-6 h-6">
    <rect x="5" y="3" width="14" height="18" rx="1" stroke="#605E5C" strokeWidth="1.5" fill="#FFFFFF" />
    <rect x="7" y="5" width="10" height="2.5" rx="0.5" fill="#D83B01" />
    <rect x="7" y="16.5" width="10" height="2.5" rx="0.5" fill="#D83B01" />
  </svg>
);

const PageNumbersIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="w-6 h-6">
    <path d="M6 3h8l5 5v13a1 1 0 01-1 1H6a1 1 0 01-1-1V4a1 1 0 011-1z" stroke="#605E5C" strokeWidth="1.5" fill="#FFFFFF" />
    <path d="M14 3v5h5" stroke="#605E5C" strokeWidth="1.2" />
    <text x="12" y="17" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#0078D4" fontFamily="Segoe UI, sans-serif">#</text>
  </svg>
);

const EquationIcon = () => (
  <span className="text-xl font-serif font-bold text-slate-800 leading-none select-none flex items-center justify-center w-6 h-6">
    π
  </span>
);

const SymbolOmegaIcon = () => (
  <span className="text-xl font-serif font-bold text-slate-800 leading-none select-none flex items-center justify-center w-6 h-6">
    Ω
  </span>
);

const EmojiFaceIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="w-6 h-6">
    <circle cx="12" cy="12" r="9" stroke="#605E5C" strokeWidth="1.6" fill="#FFFFFF" />
    <circle cx="9" cy="10" r="1.2" fill="#323130" />
    <circle cx="15" cy="10" r="1.2" fill="#323130" />
    <path d="M8.5 14.5c1 1.5 2.2 2 3.5 2s2.5-.5 3.5-2" stroke="#323130" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const INSERT_QUICK_SYMBOLS = [
  '©', '®', '™', '€', '£', '¥', '¢', '§', '¶', '•', '†', '‡', '±', '≠', '≤', '≥', '÷', '×', '∞', '√', '∑', '∫', '≈', '°'
];

const MarginsRibbonIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="shrink-0">
    <rect x="3.5" y="2.5" width="17" height="19" rx="1" fill="#FFFFFF" stroke="#605E5C" strokeWidth="1.2" />
    <line x1="7.5" y1="2.5" x2="7.5" y2="21.5" stroke="#185ABD" strokeWidth="1" strokeDasharray="1.5 1" />
    <line x1="16.5" y1="2.5" x2="16.5" y2="21.5" stroke="#185ABD" strokeWidth="1" strokeDasharray="1.5 1" />
    <line x1="3.5" y1="6.5" x2="20.5" y2="6.5" stroke="#185ABD" strokeWidth="1" strokeDasharray="1.5 1" />
    <line x1="3.5" y1="17.5" x2="20.5" y2="17.5" stroke="#185ABD" strokeWidth="1" strokeDasharray="1.5 1" />
  </svg>
);

const OrientationRibbonIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="shrink-0">
    <rect x="3" y="2.5" width="10" height="13.5" rx="0.8" fill="#FFFFFF" stroke="#605E5C" strokeWidth="1" />
    <rect x="7" y="7.5" width="13.5" height="10" rx="0.8" fill="#FFFFFF" stroke="#605E5C" strokeWidth="1" />
    <path d="M13 3.5C16.5 3.5 18 5.5 17.5 7.5" stroke="#185ABD" strokeWidth="1.4" strokeLinecap="round" />
    <polyline points="15.5,7.5 17.5,7.5 18.5,5.5" stroke="#185ABD" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const SizeRibbonIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="shrink-0">
    <rect x="6.5" y="4.5" width="12" height="16" rx="0.8" fill="#FFFFFF" stroke="#605E5C" strokeWidth="1.2" />
    <path d="M14 4.5V8H18.5" stroke="#605E5C" strokeWidth="0.8" />
    <line x1="6.5" y1="2" x2="18.5" y2="2" stroke="#185ABD" strokeWidth="1.2" />
    <line x1="6.5" y1="1" x2="6.5" y2="3" stroke="#185ABD" strokeWidth="1.2" />
    <line x1="18.5" y1="1" x2="18.5" y2="3" stroke="#185ABD" strokeWidth="1.2" />
    <line x1="3.5" y1="4.5" x2="3.5" y2="20.5" stroke="#185ABD" strokeWidth="1.2" />
    <line x1="2.5" y1="4.5" x2="4.5" y2="4.5" stroke="#185ABD" strokeWidth="1.2" />
    <line x1="2.5" y1="20.5" x2="4.5" y2="20.5" stroke="#185ABD" strokeWidth="1.2" />
  </svg>
);

const ColumnsRibbonIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="shrink-0">
    <rect x="3.5" y="2.5" width="17" height="19" rx="1" fill="#FFFFFF" stroke="#605E5C" strokeWidth="1.2" />
    <line x1="6" y1="6" x2="10" y2="6" stroke="#185ABD" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="6" y1="9" x2="10" y2="9" stroke="#185ABD" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="6" y1="12" x2="10" y2="12" stroke="#185ABD" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="6" y1="15" x2="10" y2="15" stroke="#185ABD" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="6" y1="18" x2="9" y2="18" stroke="#185ABD" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="14" y1="6" x2="18" y2="6" stroke="#185ABD" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="14" y1="9" x2="18" y2="9" stroke="#185ABD" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="14" y1="12" x2="18" y2="12" stroke="#185ABD" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="14" y1="15" x2="18" y2="15" stroke="#185ABD" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="14" y1="18" x2="17" y2="18" stroke="#185ABD" strokeWidth="1.2" strokeLinecap="round" />
  </svg>
);

const BreaksRibbonIcon = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="shrink-0">
    <rect x="2.5" y="1.5" width="13" height="6" rx="0.5" fill="#FFFFFF" stroke="#605E5C" strokeWidth="0.8" />
    <line x1="1" y1="9" x2="17" y2="9" stroke="#185ABD" strokeWidth="1.2" strokeDasharray="2 1.5" />
    <rect x="2.5" y="10.5" width="13" height="6" rx="0.5" fill="#FFFFFF" stroke="#605E5C" strokeWidth="0.8" />
  </svg>
);

const ColumnBreakRibbonIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" className="shrink-0">
    <rect x="3" y="3" width="8" height="18" rx="0.8" fill="#FFFFFF" stroke="#605E5C" strokeWidth="1" />
    <rect x="13" y="3" width="8" height="18" rx="0.8" fill="#FFFFFF" stroke="#605E5C" strokeWidth="1" />
    <line x1="5" y1="6" x2="9" y2="6" stroke="#94A3B8" strokeWidth="0.8" />
    <line x1="5" y1="9" x2="9" y2="9" stroke="#94A3B8" strokeWidth="0.8" />
    <line x1="5" y1="12" x2="9" y2="12" stroke="#185ABD" strokeWidth="1.2" />
    <polyline points="7.5,14 10.5,14 10.5,11" stroke="#185ABD" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    <line x1="15" y1="6" x2="19" y2="6" stroke="#94A3B8" strokeWidth="0.8" />
    <line x1="15" y1="9" x2="19" y2="9" stroke="#94A3B8" strokeWidth="0.8" />
    <line x1="15" y1="12" x2="19" y2="12" stroke="#94A3B8" strokeWidth="0.8" />
  </svg>
);

const PageBordersRibbonIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="shrink-0">
    <rect x="3.5" y="2.5" width="17" height="19" rx="1.5" fill="#FFFFFF" stroke="#185ABD" strokeWidth="1.6" strokeDasharray="3 1.5" />
    <rect x="6.5" y="5.5" width="11" height="13" rx="0.5" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="0.8" />
    <line x1="8.5" y1="8" x2="15.5" y2="8" stroke="#CBD5E1" strokeWidth="1" strokeLinecap="round" />
    <line x1="8.5" y1="10.5" x2="15.5" y2="10.5" stroke="#CBD5E1" strokeWidth="1" strokeLinecap="round" />
    <line x1="8.5" y1="13" x2="13.5" y2="13" stroke="#CBD5E1" strokeWidth="1" strokeLinecap="round" />
  </svg>
);

const LineNumbersRibbonIcon = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="shrink-0">
    <text x="1.5" y="6" fontSize="6" fill="#185ABD" fontWeight="bold" fontFamily="sans-serif">1</text>
    <text x="1.5" y="11" fontSize="6" fill="#185ABD" fontWeight="bold" fontFamily="sans-serif">2</text>
    <text x="1.5" y="16" fontSize="6" fill="#185ABD" fontWeight="bold" fontFamily="sans-serif">3</text>
    <line x1="7" y1="5" x2="16" y2="5" stroke="#605E5C" strokeWidth="1" strokeLinecap="round" />
    <line x1="7" y1="10" x2="16" y2="10" stroke="#605E5C" strokeWidth="1" strokeLinecap="round" />
    <line x1="7" y1="15" x2="14" y2="15" stroke="#605E5C" strokeWidth="1" strokeLinecap="round" />
  </svg>
);

const HyphenationRibbonIcon = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="shrink-0">
    <line x1="2" y1="5" x2="11" y2="5" stroke="#605E5C" strokeWidth="1" strokeLinecap="round" />
    <line x1="13" y1="5" x2="15" y2="5" stroke="#185ABD" strokeWidth="1.5" strokeLinecap="round" />
    <line x1="2" y1="9" x2="14" y2="9" stroke="#605E5C" strokeWidth="1" strokeLinecap="round" />
    <line x1="2" y1="13" x2="9" y2="13" stroke="#605E5C" strokeWidth="1" strokeLinecap="round" />
    <line x1="11" y1="13" x2="13" y2="13" stroke="#185ABD" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const SelectionPaneRibbonIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="shrink-0">
    <rect x="4" y="8" width="11" height="11" rx="1" fill="#FFFFFF" stroke="#605E5C" strokeWidth="1.2" />
    <rect x="9" y="3.5" width="11" height="11" rx="1" fill="#F4B042" stroke="#C27D00" strokeWidth="1.2" />
    <path d="M15 8L18.5 15.5L16.5 16.5L14 12L12 14.5V7L15 8Z" fill="#FFFFFF" stroke="#1E293B" strokeWidth="0.8" />
  </svg>
);

const AlignRibbonIcon = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="shrink-0">
    <rect x="2" y="2" width="4" height="14" fill="#F4B042" stroke="#C27D00" strokeWidth="0.8" rx="0.5" />
    <line x1="1" y1="9" x2="17" y2="9" stroke="#185ABD" strokeWidth="1.2" />
    <polyline points="4,7 2,9 4,11" stroke="#185ABD" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const GroupRibbonIcon = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="shrink-0">
    <rect x="1.5" y="1.5" width="15" height="15" stroke="#94A3B8" strokeWidth="1" strokeDasharray="2 1.5" rx="1" />
    <rect x="3.5" y="3.5" width="4.5" height="4.5" fill="#CBD5E1" stroke="#64748B" strokeWidth="0.8" />
    <rect x="9.5" y="9.5" width="5" height="5" fill="#CBD5E1" stroke="#64748B" strokeWidth="0.8" />
  </svg>
);

const RotateRibbonIcon = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="shrink-0">
    <polygon points="5,14 14,14 14,5" fill="#E2E8F0" stroke="#605E5C" strokeWidth="1" />
    <path d="M5 5C7.5 2.5 11.5 2.5 14 5" stroke="#185ABD" strokeWidth="1.2" strokeLinecap="round" />
    <polyline points="12,2.5 14,5 11.5,5.5" stroke="#185ABD" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const PositionRibbonIcon = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="shrink-0">
    <rect x="2.5" y="1.5" width="13" height="15" rx="0.8" fill="#FFFFFF" stroke="#605E5C" strokeWidth="1" />
    <rect x="4.5" y="3.5" width="4" height="4" fill="#185ABD" rx="0.5" />
    <line x1="10" y1="4.5" x2="13.5" y2="4.5" stroke="#94A3B8" strokeWidth="0.8" strokeLinecap="round" />
    <line x1="10" y1="6.5" x2="13.5" y2="6.5" stroke="#94A3B8" strokeWidth="0.8" strokeLinecap="round" />
    <line x1="4.5" y1="10" x2="13.5" y2="10" stroke="#94A3B8" strokeWidth="0.8" strokeLinecap="round" />
    <line x1="4.5" y1="12" x2="13.5" y2="12" stroke="#94A3B8" strokeWidth="0.8" strokeLinecap="round" />
    <line x1="4.5" y1="14" x2="11.5" y2="14" stroke="#94A3B8" strokeWidth="0.8" strokeLinecap="round" />
  </svg>
);

const WrapTextRibbonIcon = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="shrink-0">
    <rect x="6.5" y="5.5" width="5" height="5" fill="#185ABD" rx="0.5" />
    <line x1="2" y1="3" x2="16" y2="3" stroke="#605E5C" strokeWidth="1" strokeLinecap="round" />
    <line x1="2" y1="7" x2="4.5" y2="7" stroke="#605E5C" strokeWidth="1" strokeLinecap="round" />
    <line x1="13.5" y1="7" x2="16" y2="7" stroke="#605E5C" strokeWidth="1" strokeLinecap="round" />
    <line x1="2" y1="11" x2="16" y2="11" stroke="#605E5C" strokeWidth="1" strokeLinecap="round" />
    <line x1="2" y1="15" x2="13" y2="15" stroke="#605E5C" strokeWidth="1" strokeLinecap="round" />
  </svg>
);

const IndentLeftIcon = () => (
  <svg width="16" height="14" viewBox="0 0 16 14" fill="none" className="shrink-0">
    <line x1="5.5" y1="2" x2="15" y2="2" stroke="#605E5C" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="5.5" y1="5.5" x2="15" y2="5.5" stroke="#605E5C" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="5.5" y1="9" x2="15" y2="9" stroke="#605E5C" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="5.5" y1="12.5" x2="12" y2="12.5" stroke="#605E5C" strokeWidth="1.2" strokeLinecap="round" />
    <path d="M1 7.25H4.5" stroke="#185ABD" strokeWidth="1.4" strokeLinecap="round" />
    <polyline points="3,5.5 4.5,7.25 3,9" stroke="#185ABD" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const IndentRightIcon = () => (
  <svg width="16" height="14" viewBox="0 0 16 14" fill="none" className="shrink-0">
    <line x1="1" y1="2" x2="10.5" y2="2" stroke="#605E5C" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="1" y1="5.5" x2="10.5" y2="5.5" stroke="#605E5C" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="1" y1="9" x2="10.5" y2="9" stroke="#605E5C" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="1" y1="12.5" x2="8" y2="12.5" stroke="#605E5C" strokeWidth="1.2" strokeLinecap="round" />
    <path d="M15 7.25H11.5" stroke="#185ABD" strokeWidth="1.4" strokeLinecap="round" />
    <polyline points="13,5.5 11.5,7.25 13,9" stroke="#185ABD" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const SpacingBeforeIcon = () => (
  <svg width="16" height="14" viewBox="0 0 16 14" fill="none" className="shrink-0">
    <line x1="2" y1="3" x2="2" y2="11" stroke="#185ABD" strokeWidth="1.3" strokeLinecap="round" />
    <polyline points="0.5,5 2,3 3.5,5" stroke="#185ABD" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    <polyline points="0.5,9 2,11 3.5,9" stroke="#185ABD" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    <line x1="6.5" y1="3" x2="15" y2="3" stroke="#605E5C" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="6.5" y1="7" x2="15" y2="7" stroke="#605E5C" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="6.5" y1="11" x2="15" y2="11" stroke="#605E5C" strokeWidth="1.2" strokeLinecap="round" />
  </svg>
);

const SpacingAfterIcon = () => (
  <svg width="16" height="14" viewBox="0 0 16 14" fill="none" className="shrink-0">
    <line x1="2" y1="3" x2="2" y2="11" stroke="#185ABD" strokeWidth="1.3" strokeLinecap="round" />
    <polyline points="0.5,5 2,3 3.5,5" stroke="#185ABD" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    <polyline points="0.5,9 2,11 3.5,9" stroke="#185ABD" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    <line x1="6.5" y1="3" x2="15" y2="3" stroke="#605E5C" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="6.5" y1="7" x2="15" y2="7" stroke="#605E5C" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="6.5" y1="11" x2="15" y2="11" stroke="#605E5C" strokeWidth="1.2" strokeLinecap="round" />
  </svg>
);

export const OfficeRibbon: React.FC<RibbonProps> = ({
  onExecuteCommand,
  onInsertTable,
  onFormatTable,
  onInsertTableRow,
  onInsertTableColumn,
  onDeleteTableRow,
  onDeleteTableColumn,
  onDeleteTable,
  onSetTableCellShading,
  onInsertImage,
  onInsertLink,
  onPageBreak,
  onInsertHtml,
  onChangeCase,
  onClearFormatting,
  onSortParagraphs,
  onApplyStyle,
  onSetUnderlineStyle,
  onSetParagraphShading,
  onSetParagraphBorder,
  onSetTextEffect,
  onCopyFormatting,
  onSelectCurrentBlock,
  onUpdateTableStyleOptions,
  onSetTableThemeColor,
  onSetTableCellAlignment,
  onSetTableBorders,
  onCut,
  onCopy,
  onPaste,
  onPreviewFont,
  onPreviewFontSize,
  onPreviewStyle,
  onPreviewWordArt,
  onRevertPreview,
  onInsertBlankPage,
  onInsertTextBox,
  onInsertWordArt,
  onSetParagraphIndent,
  onSetParagraphSpacing,
  onRotateElement,
  onAlignElement,
  onWrapTextElement,
  onPositionElement,
  onBringForwardElement,
  onSendBackwardElement,
  onGroupElements,
  onInsertColumnBreak,
  onInsertSmartArt,
  onInsertChart,
  onInsertIcon,
  onUpdateSmartArtLayout,
  onUpdateSmartArtColorTheme,
  onAddSmartArtShape,
  onResetSmartArt,
  onUpdateChartType,
  onUpdateChartTitle,
  onUpdateChartLegend,
  onUpdateChartDataLabels,
  onUpdateChartDimensions,
  onOpenChartDataEditor,
}) => {
  const {
    activeTab,
    setActiveTab,
    setBackstageOpen,
    setCopilotOpen,
    setFindReplaceOpen,
    setStatsOpen,
    metadata,
    setMargins,
    setOrientation,
    setPageSize,
    setZoom,
    isRulerVisible,
    toggleRuler,
    isDarkCanvas,
    toggleDarkCanvas,
    setPageNumberFormat,
    setPageNumberPosition,
    setPageNumberModalOpen,
    // Ribbon collapse state
    isRibbonCollapsed,
    toggleRibbonCollapsed,
    // Formatting marks & format painter
    showFormattingMarks,
    toggleFormattingMarks,
    isFormatPainterActive,
    activeFormatting,
    // Contextual Table Tools
    isTableActive,
    tableStyleOptions,
    setTableStyleOptions,
    tableThemeColor,
    setTableThemeColor,
    // Columns & Icons Dialogs
    setColumnsDialogOpen,
    setIconLibraryOpen,
    // SmartArt state
    isSmartArtActive,
    setIsSmartArtActive,
    smartArtLayout,
    setSmartArtLayout,
    smartArtColorTheme,
    setSmartArtColorTheme,
    isSmartArtTextPaneOpen,
    toggleSmartArtTextPane,
    setSmartArtGalleryOpen,
    // Chart state
    isChartActive,
    setIsChartActive,
    chartType,
    setChartType,
    chartTitle,
    setChartTitle,
    chartShowLegend,
    setChartShowLegend,
    chartLegendPosition,
    setChartLegendPosition,
    chartShowDataLabels,
    setChartShowDataLabels,
    chartWidthPt,
    chartHeightPt,
    setChartDimensions,
    isChartDataEditorOpen,
    setChartDataEditorOpen,
    chartData,
    setChartData,
    // Dialog launchers
    setClipboardDialogOpen,
    setFontDialogOpen,
    setParagraphDialogOpen,
    setStylesPaneOpen,
    isPageSetupDialogOpen,
    setPageSetupDialogOpen,
    isSelectionPaneOpen,
    toggleSelectionPane,
    setColumns,
    setLineNumbers,
    setHyphenation,
    setParagraphIndent,
    setParagraphSpacing,
    setPageBorder,
    spellErrorCount,
    setSpellingDialogOpen,
    viewMode,
    setViewMode,
  } = useDocumentStore();

  // Unified single-active-menu tracker so opening one immediately closes any other
  const [activeMenu, setActiveMenu] = useState<string | null>(null);

  const toggleMenu = (menuName: string) => {
    setActiveMenu((prev) => (prev === menuName ? null : menuName));
  };

  const closeAllMenus = () => {
    setActiveMenu(null);
  };

  // Dropdown states derived from activeMenu
  const showPasteMenu = activeMenu === 'paste';
  const showChangeCaseMenu = activeMenu === 'changeCase';
  const showUnderlineMenu = activeMenu === 'underline';
  const showTextEffectsMenu = activeMenu === 'textEffects';
  const showHighlightMenu = activeMenu === 'highlight';
  const showFontColorMenu = activeMenu === 'fontColor';
  const showFontFamilyMenu = activeMenu === 'fontFamily';
  const showFontSizeMenu = activeMenu === 'fontSize';
  const showBulletsMenu = activeMenu === 'bullets';
  const showNumberingMenu = activeMenu === 'numbering';
  const showMultilevelMenu = activeMenu === 'multilevel';
  const showLineSpacingMenu = activeMenu === 'lineSpacing';
  const showShadingMenu = activeMenu === 'shading';
  const showBordersMenu = activeMenu === 'borders';
  const showFindMenu = activeMenu === 'find';
  const showSelectMenu = activeMenu === 'select';
  const showTablePicker = activeMenu === 'table';
  const showPictureMenu = activeMenu === 'picture';
  const showLinkMenu = activeMenu === 'link';
  const showBookmarksMenu = activeMenu === 'bookmarks';
  const showPageNumberPicker = activeMenu === 'pageNumber';
  const showSymbolMenu = activeMenu === 'symbol';
  const showEmojiPicker = activeMenu === 'emoji';
  const showTextBoxMenu = activeMenu === 'textBox';
  const showWordArtMenu = activeMenu === 'wordArt';
  const showPageBreakMenu = activeMenu === 'pageBreak';
  const showColumnBreakMenu = activeMenu === 'columnBreak';
  const showTableStylesMenu = activeMenu === 'tableStyles';
  const showTableStylesMoreMenu = activeMenu === 'tableStylesMore';
  const showTableColorsMenu = activeMenu === 'tableColors';
  const showTableShadingMenu = activeMenu === 'tableShading';
  const showTableBordersMenu = activeMenu === 'tableBorders';
  const showTableDeleteMenu = activeMenu === 'tableDelete';

  // SmartArt & Chart Dropdown flags
  const showSmartArtColorsMenu = activeMenu === 'smartArtColors';
  const showChartTitleMenu = activeMenu === 'chartTitle';
  const showChartLegendMenu = activeMenu === 'chartLegend';
  const showChartDataLabelsMenu = activeMenu === 'chartDataLabels';
  const showChartTypeMenu = activeMenu === 'chartType';

  // Layout Tab Dropdown flags
  const showMarginsMenu = activeMenu === 'layoutMargins';
  const showOrientationMenu = activeMenu === 'layoutOrientation';
  const showSizeMenu = activeMenu === 'layoutSize';
  const showColumnsMenu = activeMenu === 'layoutColumns';
  const showBreaksMenu = activeMenu === 'layoutBreaks';
  const showPageBordersMenu = activeMenu === 'layoutPageBorders';
  const showPositionMenu = activeMenu === 'layoutPosition';
  const showWrapTextMenu = activeMenu === 'layoutWrapText';
  const showBringForwardMenu = activeMenu === 'layoutBringForward';
  const showSendBackwardMenu = activeMenu === 'layoutSendBackward';
  const showAlignMenu = activeMenu === 'layoutAlign';
  const showGroupMenu = activeMenu === 'layoutGroup';
  const showRotateMenu = activeMenu === 'layoutRotate';

  // Column Break Customization State (Insert Tab)
  const [columnBreakStyle, setColumnBreakStyle] = useState<'dotted' | 'solid' | 'dashed' | 'clean'>('dotted');
  const [columnBreakSpacing, setColumnBreakSpacing] = useState<'compact' | 'normal' | 'generous'>('normal');
  const [columnBreakLabel, setColumnBreakLabel] = useState<string>('');

  // Modals for Insert Tab
  const [isDrawingModalOpen, setIsDrawingModalOpen] = useState(false);
  const [isOnlineVideoModalOpen, setIsOnlineVideoModalOpen] = useState(false);
  const [isStockImagesModalOpen, setIsStockImagesModalOpen] = useState(false);
  const [isBookmarksModalOpen, setIsBookmarksModalOpen] = useState(false);
  const [isCommentModalOpen, setIsCommentModalOpen] = useState(false);
  const [isHeaderFooterModalOpen, setIsHeaderFooterModalOpen] = useState(false);
  const [isEquationModalOpen, setIsEquationModalOpen] = useState(false);
  const [isSymbolModalOpen, setIsSymbolModalOpen] = useState(false);

  const [tableGridHover, setTableGridHover] = useState<{ r: number; c: number }>({ r: 3, c: 3 });
  const [selectedTableStyle, setSelectedTableStyle] = useState<string>('plain_grid');
  const [lastFontColor, setLastFontColor] = useState<string>('#C00000');
  const [lastHighlightColor, setLastHighlightColor] = useState<string>('#FFFF00');

  useEffect(() => {
    if (activeFormatting.color && activeFormatting.color !== 'inherit') {
      setLastFontColor(activeFormatting.color);
    }
  }, [activeFormatting.color]);

  useEffect(() => {
    if (activeFormatting.highlight && activeFormatting.highlight !== 'inherit') {
      setLastHighlightColor(activeFormatting.highlight);
    }
  }, [activeFormatting.highlight]);

  // Refs for outside click closing
  const ribbonRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ribbonRef.current && !ribbonRef.current.contains(e.target as Node)) {
        closeAllMenus();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fontFamilies = [
    'Aptos (Body)',
    'Calibri',
    'Arial',
    'Times New Roman',
    'Georgia',
    'Segoe UI',
    'Garamond',
    'JetBrains Mono',
    'Courier New',
    'Trebuchet MS',
  ];

  const fontSizes = [
    '8', '9', '10', '11', '12', '14', '16', '18', '20', '22', '24', '26', '28', '36', '48', '72',
  ];

  const themeColors = [
    ['#FFFFFF', '#F2F2F2', '#D9D9D9', '#BFBFBF', '#A6A6A6', '#7F7F7F'],
    ['#000000', '#7F7F7F', '#595959', '#3F3F3F', '#262626', '#0C0C0C'],
    ['#E7E6E6', '#F2F2F2', '#D9D9D9', '#BFBFBF', '#A6A6A6', '#333333'],
    ['#44546A', '#D5DCE4', '#ACB9CA', '#8497B0', '#2E3B4E', '#16202C'],
    ['#4472C4', '#D9E1F2', '#B4C6E7', '#8EA9DB', '#2F5597', '#1F3864'],
    ['#ED7D31', '#FCE4D6', '#F8CBAD', '#F4B084', '#C65911', '#833C0C'],
    ['#A5A5A5', '#EDEDED', '#DBDBDB', '#C9C9C9', '#7B7B7B', '#525252'],
    ['#FFC000', '#FFF2CC', '#FFE699', '#FFD966', '#BF8F00', '#7F6000'],
    ['#5B9BD5', '#DDEBF7', '#BDD7EE', '#9CC2E5', '#1F4E79', '#16365C'],
    ['#70AD47', '#E2EFDA', '#C6E0B4', '#A9D08E', '#375623', '#273C19'],
  ];

  const standardColors = [
    '#C00000', '#FF0000', '#FFC000', '#FFFF00', '#92D050', '#00B050', '#00B0F0', '#0070C0', '#002060', '#7030A0',
  ];

  const highlightColors = [
    { label: 'Yellow', color: '#FFFF00' },
    { label: 'Bright Green', color: '#00FF00' },
    { label: 'Cyan', color: '#00FFFF' },
    { label: 'Magenta', color: '#FF00FF' },
    { label: 'Blue', color: '#0000FF' },
    { label: 'Red', color: '#FF0000' },
    { label: 'Dark Blue', color: '#000080' },
    { label: 'Teal', color: '#008080' },
    { label: 'Green', color: '#008000' },
    { label: 'Violet', color: '#800080' },
    { label: 'Dark Red', color: '#800000' },
    { label: 'Dark Yellow', color: '#808000' },
    { label: '50% Gray', color: '#808080' },
    { label: '25% Gray', color: '#C0C0C0' },
    { label: 'Black', color: '#000000' },
  ];

  const tabList: { id: RibbonTab; label: string }[] = [
    { id: 'home', label: 'Home' },
    { id: 'insert', label: 'Insert' },
    { id: 'layout', label: 'Layout' },
    { id: 'review', label: 'Review' },
    { id: 'view', label: 'View' },
    { id: 'copilot', label: 'Copilot AI' },
  ];

  const handleFontChange = (val: string) => {
    const cleanFont = val.replace(' (Body)', '');
    onExecuteCommand('fontName', cleanFont);
  };

  const quickStyles = [
    { name: 'Normal', sample: 'AaBbCcD', color: '#1E293B', bold: false, italic: false },
    { name: 'No Spacing', sample: 'AaBbCcD', color: '#1E293B', bold: false, italic: false },
    { name: 'Heading 1', sample: 'AaBbCcD', color: '#185ABD', bold: true, italic: false },
    { name: 'Heading 2', sample: 'AaBbCcD', color: '#2B579A', bold: true, italic: false },
    { name: 'Title', sample: 'AaBbCcD', color: '#185ABD', bold: true, italic: false },
    { name: 'Subtitle', sample: 'AaBbCcD', color: '#64748B', bold: false, italic: true },
    { name: 'Quote', sample: '“AaBbCcD”', color: '#334155', bold: false, italic: true },
    { name: 'Emphasis', sample: 'AaBbCcD', color: '#185ABD', bold: false, italic: true },
    { name: 'Strong', sample: 'AaBbCcD', color: '#0F172A', bold: true, italic: false },
  ];

  const [styleIndex, setStyleIndex] = useState(0);

  return (
    <div
      ref={ribbonRef}
      className="relative z-40 bg-[#F3F2F1] border-b border-[#D2D0CE] select-none text-slate-700 shrink-0 shadow-sm no-print"
    >
      {/* 1. Ribbon Tabs Header Row */}
      <div className="flex items-center justify-between px-2 pt-1 border-b border-[#E1DFDD] bg-white">
        <div className="flex items-center space-x-0.5">
          {/* File Button (Backstage View) */}
          <button
            onClick={() => setBackstageOpen(true, 'info')}
            className="px-4 py-1.5 bg-[#185ABD] hover:bg-[#104A9B] text-white font-semibold text-xs rounded-t transition-colors mr-1 flex items-center gap-1.5"
            title="Open File Menu and Document Operations"
          >
            <span>File</span>
          </button>

          {/* Standard Tabs */}
          {tabList.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  closeAllMenus();
                }}
                className={`relative px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  isActive
                    ? 'text-[#185ABD] font-semibold bg-[#F3F2F1] rounded-t'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <span className="flex items-center gap-1">
                  {tab.id === 'copilot' && <Sparkles className="w-3.5 h-3.5 text-blue-600 animate-pulse" />}
                  {tab.label}
                </span>
                {isActive && (
                  <div className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#185ABD] rounded-full" />
                )}
              </button>
            );
          })}

          {/* Contextual Tab: Table Design */}
          {isTableActive && (
            <div className="flex items-center ml-1 pl-1 border-l border-slate-300">
              <button
                onClick={() => {
                  setActiveTab('table_design');
                  closeAllMenus();
                }}
                className={`relative px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  activeTab === 'table_design'
                    ? 'text-[#185ABD] font-semibold bg-[#F3F2F1] rounded-t'
                    : 'text-blue-700 hover:text-blue-900 hover:bg-blue-50/60'
                }`}
              >
                <span>Table Design</span>
                {activeTab === 'table_design' && (
                  <div className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#185ABD] rounded-full" />
                )}
              </button>
            </div>
          )}

          {/* Contextual Tab: SmartArt Design */}
          {isSmartArtActive && (
            <div className="flex items-center ml-1 pl-1 border-l border-slate-300">
              <button
                onClick={() => {
                  setActiveTab('smartart_design');
                  closeAllMenus();
                }}
                className={`relative px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  activeTab === 'smartart_design'
                    ? 'text-[#185ABD] font-semibold bg-[#F3F2F1] rounded-t'
                    : 'text-blue-700 hover:text-blue-900 hover:bg-blue-50/60'
                }`}
              >
                <span>SmartArt Design</span>
                {activeTab === 'smartart_design' && (
                  <div className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#185ABD] rounded-full" />
                )}
              </button>
            </div>
          )}

          {/* Contextual Tab: Chart Design */}
          {isChartActive && (
            <div className="flex items-center ml-1 pl-1 border-l border-slate-300">
              <button
                onClick={() => {
                  setActiveTab('chart_design');
                  closeAllMenus();
                }}
                className={`relative px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  activeTab === 'chart_design'
                    ? 'text-[#185ABD] font-semibold bg-[#F3F2F1] rounded-t'
                    : 'text-blue-700 hover:text-blue-900 hover:bg-blue-50/60'
                }`}
              >
                <span>Chart Design</span>
                {activeTab === 'chart_design' && (
                  <div className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#185ABD] rounded-full" />
                )}
              </button>
            </div>
          )}
        </div>

        {/* Right side of tab header */}
        <div className="flex items-center gap-2 pb-1">
          <button
            onClick={() => setCopilotOpen(true)}
            className="flex items-center gap-1.5 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 hover:border-blue-400 text-[#185ABD] px-3 py-1 rounded text-xs font-medium transition shadow-xs"
            title="Open AI Copilot Writing Assistant"
          >
            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
            <span className="hidden sm:inline">Copilot Assistant</span>
          </button>

          {/* Header Quick Expand/Collapse Button */}
          <button
            onClick={toggleRibbonCollapsed}
            className="p-1 hover:bg-slate-200 rounded text-slate-500 hover:text-slate-800 transition"
            title={isRibbonCollapsed ? 'Expand Ribbon (Ctrl+F1)' : 'Collapse Ribbon (Ctrl+F1)'}
          >
            {isRibbonCollapsed ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* 2. Ribbon Content Toolbar Body - Only visible when expanded */}
      {!isRibbonCollapsed && (
        <div className="h-24 px-2 py-1 flex items-center gap-2 text-xs bg-[#F9FBFD] relative z-40 overflow-visible">
          {/* ================= HOME TAB (EXACT MS WORD REPLICA) ================= */}
          {activeTab === 'home' && (
            <>
              {/* GROUP 1: CLIPBOARD */}
              <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] pr-2.5 shrink-0 relative">
                <div className="flex items-center gap-1 h-[68px]">
                  {/* Large Paste Split Button */}
                  <div className="relative flex flex-col items-center">
                    <button
                      onClick={() => {
                        closeAllMenus();
                        if (onPaste) onPaste('source');
                        else onExecuteCommand('paste');
                      }}
                      className="flex flex-col items-center justify-center px-2 py-1 hover:bg-slate-200 rounded transition group"
                      title="Paste (Ctrl+V)"
                    >
                      {/* Authentic MS Word Gold Clipboard SVG */}
                      <svg className="w-7 h-7" viewBox="0 0 32 32" fill="none">
                        <rect x="7" y="6" width="18" height="23" rx="2" fill="#E69500" stroke="#C27D00" strokeWidth="1.2" />
                        <rect x="10" y="9" width="15" height="20" rx="1" fill="#FFFFFF" />
                        <line x1="13" y1="14" x2="22" y2="14" stroke="#888888" strokeWidth="1.2" strokeLinecap="round" />
                        <line x1="13" y1="18" x2="22" y2="18" stroke="#888888" strokeWidth="1.2" strokeLinecap="round" />
                        <line x1="13" y1="22" x2="19" y2="22" stroke="#888888" strokeWidth="1.2" strokeLinecap="round" />
                        <path d="M12 4H20V7H12V4Z" fill="#C27D00" rx="1" />
                        <circle cx="16" cy="5.5" r="1.2" fill="#FFFFFF" />
                      </svg>
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleMenu('paste');
                      }}
                      className="flex items-center gap-0.5 text-[10px] px-1 hover:bg-slate-200 rounded text-slate-700"
                      title="Paste Options"
                    >
                      <span>Paste</span>
                      <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                    </button>

                    {/* Paste Options Dropdown */}
                    {showPasteMenu && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute top-16 left-0 bg-white border border-slate-300 rounded shadow-2xl p-1.5 z-50 w-52 text-slate-800 text-xs"
                      >
                        <span className="text-[10px] font-semibold text-slate-400 px-2 py-1 block">Paste Options:</span>
                        <button
                          onClick={() => {
                            closeAllMenus();
                            if (onPaste) onPaste('source');
                            else onExecuteCommand('paste');
                          }}
                          className="w-full text-left px-2 py-1.5 hover:bg-slate-100 rounded flex items-center gap-2"
                        >
                          <Clipboard className="w-3.5 h-3.5 text-[#185ABD]" />
                          <span>Keep Source Formatting (Ctrl+V)</span>
                        </button>
                        <button
                          onClick={() => {
                            closeAllMenus();
                            if (onPaste) onPaste('merge');
                            else onExecuteCommand('paste');
                          }}
                          className="w-full text-left px-2 py-1.5 hover:bg-slate-100 rounded flex items-center gap-2"
                        >
                          <FileText className="w-3.5 h-3.5 text-slate-600" />
                          <span>Merge Formatting</span>
                        </button>
                        <button
                          onClick={() => {
                            closeAllMenus();
                            if (onPaste) onPaste('text');
                            else onExecuteCommand('paste');
                          }}
                          className="w-full text-left px-2 py-1.5 hover:bg-slate-100 rounded flex items-center gap-2"
                        >
                          <Type className="w-3.5 h-3.5 text-slate-600" />
                          <span>Keep Text Only</span>
                        </button>
                        <div className="border-t border-slate-100 mt-1 pt-1">
                          <button
                            onClick={() => {
                              closeAllMenus();
                              setClipboardDialogOpen(true);
                            }}
                            className="w-full text-left px-2 py-1 text-slate-600 hover:bg-slate-100 rounded text-[11px]"
                          >
                            Paste Special...
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Cut, Copy, Format Painter Stack */}
                  <div className="flex flex-col justify-center gap-0.5">
                    <button
                      onClick={() => {
                        if (onCut) onCut();
                        else onExecuteCommand('cut');
                      }}
                      className="flex items-center gap-1 px-1.5 py-0.5 hover:bg-slate-200 rounded text-[11px] text-slate-700"
                      title="Cut (Ctrl+X)"
                    >
                      <Scissors className="w-3.5 h-3.5 text-slate-600" />
                      <span>Cut</span>
                    </button>
                    <button
                      onClick={() => {
                        if (onCopy) onCopy();
                        else onExecuteCommand('copy');
                      }}
                      className="flex items-center gap-1 px-1.5 py-0.5 hover:bg-slate-200 rounded text-[11px] text-slate-700"
                      title="Copy (Ctrl+C)"
                    >
                      <Copy className="w-3.5 h-3.5 text-slate-600" />
                      <span>Copy</span>
                    </button>
                    <button
                      onClick={() => {
                        if (onCopyFormatting) onCopyFormatting();
                      }}
                      className={`flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] transition ${
                        isFormatPainterActive
                          ? 'bg-blue-100 text-[#185ABD] ring-1 ring-blue-300 font-semibold'
                          : 'hover:bg-slate-200 text-slate-700'
                      }`}
                      title="Format Painter (Ctrl+Shift+C / Ctrl+Shift+V)"
                    >
                      <Paintbrush className="w-3.5 h-3.5 text-amber-600" />
                      <span>Format Painter</span>
                    </button>
                  </div>
                </div>

                {/* Group Footer Label + Launcher */}
                <div className="w-full flex items-center justify-between px-0.5 text-[10px] text-slate-400 font-medium">
                  <span className="mx-auto">Clipboard</span>
                  <button
                    onClick={() => setClipboardDialogOpen(true)}
                    className="p-0.5 hover:bg-slate-200 rounded text-slate-400 hover:text-slate-700"
                    title="Clipboard Options"
                  >
                    <ArrowUpRight className="w-2.5 h-2.5" />
                  </button>
                </div>
              </div>

              {/* GROUP 2: FONT */}
              <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] pr-2.5 shrink-0 relative">
                <div className="flex flex-col gap-1 w-full h-[68px] justify-center">
                  {/* Row 1: Font picker, size picker, grow, shrink, change case, clear format */}
                  <div className="flex items-center gap-1">
                    {/* Font Family Custom Dropdown with Live Hover Preview */}
                    <div className="relative">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleMenu('fontFamily');
                        }}
                        className="bg-white border border-[#D2D0CE] hover:border-[#8A8886] rounded-md px-2 py-0.5 text-xs outline-none focus:border-[#185ABD] w-32 cursor-pointer shadow-2xs flex items-center justify-between text-left"
                        title="Font Family"
                      >
                        <span className="truncate">{activeFormatting.fontName || 'Aptos (Body)'}</span>
                        <ChevronDown className="w-2.5 h-2.5 text-slate-500 shrink-0 ml-1" />
                      </button>

                      {showFontFamilyMenu && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="absolute top-7 left-0 bg-white border border-slate-300 rounded shadow-2xl p-1 z-50 w-48 text-slate-800 text-xs max-h-64 overflow-y-auto"
                        >
                          <span className="text-[10px] font-semibold text-slate-400 px-2 py-1 block">Theme Fonts:</span>
                          {fontFamilies.map((f) => (
                            <button
                              key={f}
                              onMouseEnter={() => onPreviewFont?.(f)}
                              onMouseLeave={() => onRevertPreview?.()}
                              onClick={() => {
                                handleFontChange(f);
                                closeAllMenus();
                              }}
                              style={{ fontFamily: f.replace(' (Body)', '') }}
                              className="w-full text-left px-2 py-1.5 hover:bg-blue-50 hover:text-[#185ABD] rounded text-xs flex items-center justify-between transition"
                            >
                              <span>{f}</span>
                              {(activeFormatting.fontName === f || (f.startsWith('Aptos') && !activeFormatting.fontName)) && (
                                <Check className="w-3 h-3 text-[#185ABD]" />
                              )}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Font Size Custom Dropdown with Live Hover Preview */}
                    <div className="relative">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleMenu('fontSize');
                        }}
                        className="bg-white border border-[#D2D0CE] hover:border-[#8A8886] rounded-md px-1.5 py-0.5 text-xs outline-none focus:border-[#185ABD] w-12 cursor-pointer shadow-2xs flex items-center justify-between text-left"
                        title="Font Size"
                      >
                        <span>{activeFormatting.fontSize ? activeFormatting.fontSize.replace('pt', '') : '11'}</span>
                        <ChevronDown className="w-2.5 h-2.5 text-slate-500 shrink-0 ml-0.5" />
                      </button>

                      {showFontSizeMenu && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="absolute top-7 left-0 bg-white border border-slate-300 rounded shadow-2xl p-1 z-50 w-24 text-slate-800 text-xs max-h-56 overflow-y-auto"
                        >
                          {fontSizes.map((s) => (
                            <button
                              key={s}
                              onMouseEnter={() => onPreviewFontSize?.(s)}
                              onMouseLeave={() => onRevertPreview?.()}
                              onClick={() => {
                                onExecuteCommand('fontSize', s);
                                closeAllMenus();
                              }}
                              className="w-full text-left px-2 py-1 hover:bg-blue-50 hover:text-[#185ABD] rounded text-xs flex items-center justify-between transition font-mono"
                            >
                              <span>{s}</span>
                              {activeFormatting.fontSize?.replace('pt', '') === s && (
                                <Check className="w-3 h-3 text-[#185ABD]" />
                              )}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Grow Font A^ */}
                    <button
                      onClick={() => onExecuteCommand('increaseFontSize')}
                      className="p-1 hover:bg-slate-200 rounded flex items-center justify-center"
                      title="Increase Font Size (Ctrl+>)"
                    >
                      <span className="font-semibold text-xs text-slate-700">A</span>
                      <ChevronUp className="w-2.5 h-2.5 text-blue-600 -ml-0.5 -mt-1 font-bold" />
                    </button>

                    {/* Shrink Font Av */}
                    <button
                      onClick={() => onExecuteCommand('decreaseFontSize')}
                      className="p-1 hover:bg-slate-200 rounded flex items-center justify-center"
                      title="Decrease Font Size (Ctrl+<)"
                    >
                      <span className="text-[10px] text-slate-700">A</span>
                      <ChevronDown className="w-2.5 h-2.5 text-blue-600 -ml-0.5 mt-0.5 font-bold" />
                    </button>

                    {/* Change Case (Aa ▾) */}
                    <div className="relative">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleMenu('changeCase');
                        }}
                        className="p-1 hover:bg-slate-200 rounded flex items-center gap-0.5"
                        title="Change Case"
                      >
                        <span className="text-xs font-semibold text-slate-700">Aa</span>
                        <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                      </button>

                      {showChangeCaseMenu && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="absolute top-8 left-0 bg-white border border-slate-300 rounded shadow-2xl p-1 z-50 w-44 text-slate-800 text-xs"
                        >
                          <button
                            onClick={() => {
                              onChangeCase?.('sentence');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1 hover:bg-slate-100 rounded"
                          >
                            Sentence case.
                          </button>
                          <button
                            onClick={() => {
                              onChangeCase?.('lowercase');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1 hover:bg-slate-100 rounded"
                          >
                            lowercase
                          </button>
                          <button
                            onClick={() => {
                              onChangeCase?.('uppercase');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1 hover:bg-slate-100 rounded"
                          >
                            UPPERCASE
                          </button>
                          <button
                            onClick={() => {
                              onChangeCase?.('capitalize');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1 hover:bg-slate-100 rounded"
                          >
                            Capitalize Each Word
                          </button>
                          <button
                            onClick={() => {
                              onChangeCase?.('toggle');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1 hover:bg-slate-100 rounded"
                          >
                            tOGGLE cASE
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Clear All Formatting (A with purple eraser) */}
                    <button
                      onClick={() => onClearFormatting?.()}
                      className="p-1 hover:bg-slate-200 rounded flex items-center justify-center relative"
                      title="Clear All Formatting"
                    >
                      <span className="font-semibold text-xs text-slate-700">A</span>
                      <span className="text-[9px] -ml-0.5 text-purple-600 font-bold">🧹</span>
                    </button>
                  </div>

                  {/* Row 2: B, I, U ▾, abc, x₂, x², Text Effects ▾, Highlight ▾, Font Color ▾ */}
                  <div className="flex items-center gap-0.5">
                    {/* Bold */}
                    <button
                      onClick={() => onExecuteCommand('bold')}
                      className={`p-1 rounded transition ${
                        activeFormatting.bold ? 'bg-blue-100 text-[#185ABD]' : 'hover:bg-slate-200 text-slate-700'
                      }`}
                      title="Bold (Ctrl+B)"
                    >
                      <Bold className="w-3.5 h-3.5" />
                    </button>

                    {/* Italic */}
                    <button
                      onClick={() => onExecuteCommand('italic')}
                      className={`p-1 rounded transition ${
                        activeFormatting.italic ? 'bg-blue-100 text-[#185ABD]' : 'hover:bg-slate-200 text-slate-700'
                      }`}
                      title="Italic (Ctrl+I)"
                    >
                      <Italic className="w-3.5 h-3.5" />
                    </button>

                    {/* Underline with ▾ dropdown */}
                    <div className="relative flex items-center">
                      <button
                        onClick={() => onExecuteCommand('underline')}
                        className={`p-1 rounded-l transition ${
                          activeFormatting.underline ? 'bg-blue-100 text-[#185ABD]' : 'hover:bg-slate-200 text-slate-700'
                        }`}
                        title="Underline (Ctrl+U)"
                      >
                        <Underline className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleMenu('underline');
                        }}
                        className="p-0.5 hover:bg-slate-200 rounded-r text-slate-500"
                        title="Underline Styles"
                      >
                        <ChevronDown className="w-2.5 h-2.5" />
                      </button>

                      {showUnderlineMenu && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="absolute top-7 left-0 bg-white border border-slate-300 rounded shadow-2xl p-1 z-50 w-48 text-slate-800 text-xs"
                        >
                          <button
                            onClick={() => {
                              onSetUnderlineStyle?.('solid');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1.5 hover:bg-slate-100 rounded flex items-center justify-between"
                          >
                            <span>Single</span>
                            <span className="font-mono text-slate-500 underline">______</span>
                          </button>
                          <button
                            onClick={() => {
                              onSetUnderlineStyle?.('double');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1.5 hover:bg-slate-100 rounded flex items-center justify-between"
                          >
                            <span>Double</span>
                            <span className="font-mono text-slate-500 underline decoration-double">======</span>
                          </button>
                          <button
                            onClick={() => {
                              onSetUnderlineStyle?.('dotted');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1.5 hover:bg-slate-100 rounded flex items-center justify-between"
                          >
                            <span>Dotted</span>
                            <span className="font-mono text-slate-500 underline decoration-dotted">......</span>
                          </button>
                          <button
                            onClick={() => {
                              onSetUnderlineStyle?.('dashed');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1.5 hover:bg-slate-100 rounded flex items-center justify-between"
                          >
                            <span>Dashed</span>
                            <span className="font-mono text-slate-500 underline decoration-dashed">------</span>
                          </button>
                          <button
                            onClick={() => {
                              onSetUnderlineStyle?.('wavy');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1.5 hover:bg-slate-100 rounded flex items-center justify-between"
                          >
                            <span>Wavy</span>
                            <span className="font-mono text-slate-500 underline decoration-wavy">~~~~~~</span>
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Strikethrough (abc) */}
                    <button
                      onClick={() => onExecuteCommand('strikeThrough')}
                      className={`p-1 rounded transition ${
                        activeFormatting.strikethrough ? 'bg-blue-100 text-[#185ABD]' : 'hover:bg-slate-200 text-slate-700'
                      }`}
                      title="Strikethrough"
                    >
                      <Strikethrough className="w-3.5 h-3.5" />
                    </button>

                    {/* Subscript (x₂) */}
                    <button
                      onClick={() => onExecuteCommand('subscript')}
                      className={`p-1 rounded transition ${
                        activeFormatting.subscript ? 'bg-blue-100 text-[#185ABD]' : 'hover:bg-slate-200 text-slate-700'
                      }`}
                      title="Subscript (Ctrl+=)"
                    >
                      <Subscript className="w-3.5 h-3.5" />
                    </button>

                    {/* Superscript (x²) */}
                    <button
                      onClick={() => onExecuteCommand('superscript')}
                      className={`p-1 rounded transition ${
                        activeFormatting.superscript ? 'bg-blue-100 text-[#185ABD]' : 'hover:bg-slate-200 text-slate-700'
                      }`}
                      title="Superscript (Ctrl+Shift++)"
                    >
                      <Superscript className="w-3.5 h-3.5" />
                    </button>

                    {/* Text Effects and Typography (A with blue glow + ▾) */}
                    <div className="relative">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleMenu('textEffects');
                        }}
                        className="p-1 hover:bg-slate-200 rounded flex items-center gap-0.5"
                        title="Text Effects and Typography"
                      >
                        <span className="font-bold text-xs text-blue-600 drop-shadow-xs">A</span>
                        <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                      </button>

                      {showTextEffectsMenu && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="absolute top-7 left-0 bg-white border border-slate-300 rounded shadow-2xl p-2 z-50 w-44 text-slate-800 text-xs"
                        >
                          <span className="text-[10px] font-semibold text-slate-400 block mb-1">Text Effects:</span>
                          <button
                            onClick={() => {
                              onSetTextEffect?.('shadow');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1 hover:bg-slate-100 rounded"
                          >
                            Shadow
                          </button>
                          <button
                            onClick={() => {
                              onSetTextEffect?.('reflection');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1 hover:bg-slate-100 rounded"
                          >
                            Reflection
                          </button>
                          <button
                            onClick={() => {
                              onSetTextEffect?.('glow');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1 hover:bg-slate-100 rounded"
                          >
                            Glow
                          </button>
                          <button
                            onClick={() => {
                              onSetTextEffect?.('outline');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1 hover:bg-slate-100 rounded"
                          >
                            Outline
                          </button>
                          <button
                            onClick={() => {
                              onSetTextEffect?.('none');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1 hover:bg-slate-100 text-rose-600 rounded border-t border-slate-100 mt-1"
                          >
                            Clear Effects
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Text Highlight Color (Pen with dynamic color bar + ▾) */}
                    <div className="relative flex items-center">
                      <button
                        onClick={() => onExecuteCommand('hiliteColor', lastHighlightColor)}
                        className="p-1 hover:bg-slate-200 rounded-l flex flex-col items-center"
                        title={`Text Highlight Color (${lastHighlightColor})`}
                      >
                        <Highlighter className="w-3.5 h-3.5 text-slate-700" />
                        <div
                          className="w-3.5 h-1 -mt-0.5 rounded-full border border-black/10"
                          style={{
                            backgroundColor:
                              lastHighlightColor === 'transparent' ? '#CBD5E1' : lastHighlightColor,
                          }}
                        />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleMenu('highlight');
                        }}
                        className="p-0.5 hover:bg-slate-200 rounded-r text-slate-500"
                        title="Highlight Color Palette"
                      >
                        <ChevronDown className="w-2.5 h-2.5" />
                      </button>

                      {showHighlightMenu && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          onMouseDown={(e) => e.stopPropagation()}
                          className="absolute top-7 left-0 bg-white border border-slate-300 rounded shadow-2xl p-2.5 z-50 w-52 text-slate-800 text-xs"
                        >
                          <span className="text-[10px] font-semibold text-slate-400 block mb-1">Highlight Colors:</span>
                          <div className="grid grid-cols-5 gap-1.5 mb-2">
                            {highlightColors.map((hc) => (
                              <button
                                key={hc.color}
                                onClick={() => {
                                  setLastHighlightColor(hc.color);
                                  onExecuteCommand('hiliteColor', hc.color);
                                  closeAllMenus();
                                }}
                                style={{ backgroundColor: hc.color }}
                                className="w-6 h-6 rounded border border-slate-300 hover:scale-110 transition shadow-2xs cursor-pointer"
                                title={hc.label}
                              />
                            ))}
                          </div>
                          <button
                            onClick={() => {
                              setLastHighlightColor('transparent');
                              onExecuteCommand('hiliteColor', 'transparent');
                              closeAllMenus();
                            }}
                            className="w-full text-center py-1 hover:bg-slate-100 rounded text-[11px] text-slate-600 border-t border-slate-100 mb-2"
                          >
                            No Color
                          </button>

                          {/* Custom Highlight Color Picker */}
                          <div
                            className="pt-1.5 border-t border-slate-100 flex items-center justify-between"
                            onClick={(e) => e.stopPropagation()}
                            onMouseDown={(e) => e.stopPropagation()}
                          >
                            <label
                              className="flex items-center gap-1.5 cursor-pointer text-slate-700 hover:text-[#185ABD]"
                              onClick={(e) => e.stopPropagation()}
                              onMouseDown={(e) => e.stopPropagation()}
                            >
                              <input
                                type="color"
                                value={lastHighlightColor.startsWith('#') ? lastHighlightColor : '#FFFF00'}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setLastHighlightColor(val);
                                  onExecuteCommand('hiliteColor', val);
                                }}
                                onClick={(e) => e.stopPropagation()}
                                onMouseDown={(e) => e.stopPropagation()}
                                className="w-6 h-6 rounded border border-slate-300 cursor-pointer p-0 bg-white shadow-2xs"
                                title="Custom Highlight Color"
                              />
                              <span className="text-[11px] font-medium">Custom Highlight...</span>
                            </label>
                            <button
                              onClick={() => closeAllMenus()}
                              className="px-2 py-0.5 text-[10px] bg-slate-100 hover:bg-slate-200 text-slate-700 rounded font-medium"
                            >
                              Done
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Font Color (A with dynamic color bar + ▾) */}
                    <div className="relative flex items-center">
                      <button
                        onClick={() => onExecuteCommand('foreColor', lastFontColor)}
                        className="p-1 hover:bg-slate-200 rounded-l flex flex-col items-center"
                        title={`Font Color (${lastFontColor})`}
                      >
                        <span className="font-bold text-xs text-slate-800">A</span>
                        <div
                          className="w-3.5 h-1 -mt-0.5 rounded-full border border-black/10"
                          style={{ backgroundColor: lastFontColor }}
                        />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleMenu('fontColor');
                        }}
                        className="p-0.5 hover:bg-slate-200 rounded-r text-slate-500"
                        title="Font Color Palette"
                      >
                        <ChevronDown className="w-2.5 h-2.5" />
                      </button>

                      {showFontColorMenu && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          onMouseDown={(e) => e.stopPropagation()}
                          className="absolute top-7 left-0 bg-white border border-slate-300 rounded shadow-2xl p-2.5 z-50 w-56 text-slate-800 text-xs"
                        >
                          <span className="text-[10px] font-semibold text-slate-400 block mb-1">Theme Colors:</span>
                          <div className="flex gap-1 mb-2">
                            {themeColors.map((column, idx) => (
                              <div key={idx} className="flex flex-col gap-0.5">
                                {column.map((color, cIdx) => (
                                  <button
                                    key={cIdx}
                                    onClick={() => {
                                      setLastFontColor(color);
                                      onExecuteCommand('foreColor', color);
                                      closeAllMenus();
                                    }}
                                    style={{ backgroundColor: color }}
                                    className="w-4 h-4 rounded-xs border border-slate-200 hover:scale-110 transition cursor-pointer"
                                  />
                                ))}
                              </div>
                            ))}
                          </div>

                          <span className="text-[10px] font-semibold text-slate-400 block mb-1">Standard Colors:</span>
                          <div className="flex gap-1 mb-2">
                            {standardColors.map((sc) => (
                              <button
                                key={sc}
                                onClick={() => {
                                  setLastFontColor(sc);
                                  onExecuteCommand('foreColor', sc);
                                  closeAllMenus();
                                }}
                                style={{ backgroundColor: sc }}
                                className="w-4 h-4 rounded-xs border border-slate-300 hover:scale-110 transition cursor-pointer"
                              />
                            ))}
                          </div>

                          {/* Clickable Custom Color Wheel without dialog auto-close */}
                          <div
                            className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2"
                            onClick={(e) => e.stopPropagation()}
                            onMouseDown={(e) => e.stopPropagation()}
                          >
                            <label
                              className="flex items-center gap-2 cursor-pointer text-slate-700 hover:text-[#185ABD] select-none"
                              onClick={(e) => e.stopPropagation()}
                              onMouseDown={(e) => e.stopPropagation()}
                            >
                              <input
                                type="color"
                                value={lastFontColor.startsWith('#') ? lastFontColor : '#C00000'}
                                onChange={(e) => {
                                  const newColor = e.target.value;
                                  setLastFontColor(newColor);
                                  onExecuteCommand('foreColor', newColor);
                                }}
                                onClick={(e) => e.stopPropagation()}
                                onMouseDown={(e) => e.stopPropagation()}
                                className="w-7 h-7 rounded border border-slate-300 cursor-pointer p-0.5 bg-white shadow-xs"
                                title="Click to open Color Wheel / Custom Picker"
                              />
                              <div className="flex flex-col">
                                <span className="text-xs font-semibold text-slate-800">Color Wheel</span>
                                <span className="text-[10px] text-slate-400 font-mono">{lastFontColor}</span>
                              </div>
                            </label>
                            <button
                              onClick={() => closeAllMenus()}
                              className="px-2.5 py-1 text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 rounded font-medium"
                            >
                              Done
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Group Footer Label + Launcher */}
                <div className="w-full flex items-center justify-between px-0.5 text-[10px] text-slate-400 font-medium">
                  <span className="mx-auto">Font</span>
                  <button
                    onClick={() => setFontDialogOpen(true)}
                    className="p-0.5 hover:bg-slate-200 rounded text-slate-400 hover:text-slate-700"
                    title="Font Settings"
                  >
                    <ArrowUpRight className="w-2.5 h-2.5" />
                  </button>
                </div>
              </div>

              {/* GROUP 3: PARAGRAPH */}
              <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] pr-2.5 shrink-0 relative">
                <div className="flex flex-col gap-1 w-full h-[68px] justify-center">
                  {/* Row 1: Bullets ▾, Numbering ▾, Multilevel ▾, Decrease Indent, Increase Indent, Sort, Pilcrow */}
                  <div className="flex items-center gap-0.5">
                    {/* Bullets with dropdown */}
                    <div className="relative flex items-center">
                      <button
                        onClick={() => onExecuteCommand('insertUnorderedList')}
                        className={`p-1 rounded-l transition ${
                          activeFormatting.isBulletList ? 'bg-blue-100 text-[#185ABD]' : 'hover:bg-slate-200 text-slate-700'
                        }`}
                        title="Bullets"
                      >
                        <List className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleMenu('bullets');
                        }}
                        className="p-0.5 hover:bg-slate-200 rounded-r text-slate-500"
                        title="Bullet Library"
                      >
                        <ChevronDown className="w-2.5 h-2.5" />
                      </button>

                      {showBulletsMenu && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="absolute top-7 left-0 bg-white border border-slate-300 rounded shadow-2xl p-2 z-50 w-44 text-slate-800 text-xs"
                        >
                          <span className="text-[10px] font-semibold text-slate-400 block mb-1">Bullet Library:</span>
                          <div className="grid grid-cols-3 gap-1">
                            {['•', '○', '■', '◆', '➢', '✔'].map((sym) => (
                              <button
                                key={sym}
                                onClick={() => {
                                  onExecuteCommand('insertUnorderedList');
                                  closeAllMenus();
                                }}
                                className="h-8 border border-slate-200 hover:border-[#185ABD] hover:bg-blue-50 rounded flex items-center justify-center text-sm font-semibold"
                              >
                                {sym}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Numbering with dropdown */}
                    <div className="relative flex items-center">
                      <button
                        onClick={() => onExecuteCommand('insertOrderedList')}
                        className={`p-1 rounded-l transition ${
                          activeFormatting.isOrderedList ? 'bg-blue-100 text-[#185ABD]' : 'hover:bg-slate-200 text-slate-700'
                        }`}
                        title="Numbering"
                      >
                        <ListOrdered className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleMenu('numbering');
                        }}
                        className="p-0.5 hover:bg-slate-200 rounded-r text-slate-500"
                        title="Numbering Library"
                      >
                        <ChevronDown className="w-2.5 h-2.5" />
                      </button>

                      {showNumberingMenu && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="absolute top-7 left-0 bg-white border border-slate-300 rounded shadow-2xl p-2 z-50 w-48 text-slate-800 text-xs"
                        >
                          <span className="text-[10px] font-semibold text-slate-400 block mb-1">Numbering Library:</span>
                          <div className="grid grid-cols-2 gap-1.5">
                            {['1. 2. 3.', '1) 2) 3)', 'A. B. C.', 'a) b) c)', 'I. II. III.', 'i) ii) iii)'].map((style) => (
                              <button
                                key={style}
                                onClick={() => {
                                  onExecuteCommand('insertOrderedList');
                                  closeAllMenus();
                                }}
                                className="p-1.5 border border-slate-200 hover:border-[#185ABD] hover:bg-blue-50 rounded text-[11px] font-mono text-center"
                              >
                                {style}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Multilevel List with dropdown */}
                    <div className="relative flex items-center">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleMenu('multilevel');
                        }}
                        className="p-1 hover:bg-slate-200 rounded flex items-center gap-0.5 text-slate-700"
                        title="Multilevel List"
                      >
                        <span className="text-[10px] font-mono leading-none">1<sub className="text-[8px]">a</sub></span>
                        <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                      </button>

                      {showMultilevelMenu && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="absolute top-7 left-0 bg-white border border-slate-300 rounded shadow-2xl p-2 z-50 w-52 text-slate-800 text-xs"
                        >
                          <span className="text-[10px] font-semibold text-slate-400 block mb-1">List Library:</span>
                          <div className="space-y-1">
                            <button
                              onClick={() => {
                                onExecuteCommand('insertOrderedList');
                                closeAllMenus();
                              }}
                              className="w-full text-left p-1.5 hover:bg-slate-100 rounded font-mono text-[11px]"
                            >
                              1) / a) / i)
                            </button>
                            <button
                              onClick={() => {
                                onExecuteCommand('insertOrderedList');
                                closeAllMenus();
                              }}
                              className="w-full text-left p-1.5 hover:bg-slate-100 rounded font-mono text-[11px]"
                            >
                              1. / 1.1 / 1.1.1
                            </button>
                            <button
                              onClick={() => {
                                onExecuteCommand('insertOrderedList');
                                closeAllMenus();
                              }}
                              className="w-full text-left p-1.5 hover:bg-slate-100 rounded font-mono text-[11px]"
                            >
                              Article I / Section 1.01
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Decrease Indent */}
                    <button
                      onClick={() => onExecuteCommand('outdent')}
                      className="p-1 hover:bg-slate-200 rounded text-slate-700"
                      title="Decrease Indent (Ctrl+Shift+M)"
                    >
                      <Outdent className="w-3.5 h-3.5" />
                    </button>

                    {/* Increase Indent */}
                    <button
                      onClick={() => onExecuteCommand('indent')}
                      className="p-1 hover:bg-slate-200 rounded text-slate-700"
                      title="Increase Indent (Ctrl+M)"
                    >
                      <Indent className="w-3.5 h-3.5" />
                    </button>

                    {/* Sort AZ */}
                    <button
                      onClick={() => onSortParagraphs?.(true)}
                      className="p-1 hover:bg-slate-200 rounded text-slate-700"
                      title="Sort Paragraphs (A to Z)"
                    >
                      <ArrowDownAZ className="w-3.5 h-3.5" />
                    </button>

                    {/* Show/Hide Formatting Marks ¶ */}
                    <button
                      onClick={toggleFormattingMarks}
                      className={`p-1 rounded transition ${
                        showFormattingMarks ? 'bg-blue-100 text-[#185ABD]' : 'hover:bg-slate-200 text-slate-700'
                      }`}
                      title="Show/Hide Formatting Marks (¶)"
                    >
                      <Pilcrow className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Row 2: Align Left, Center, Align Right, Justify, Line Spacing ▾, Shading ▾, Borders ▾ */}
                  <div className="flex items-center gap-0.5">
                    <button
                      onClick={() => onExecuteCommand('justifyLeft')}
                      className={`p-1 rounded transition ${
                        activeFormatting.align === 'left' ? 'bg-blue-100 text-[#185ABD]' : 'hover:bg-slate-200 text-slate-700'
                      }`}
                      title="Align Left (Ctrl+L)"
                    >
                      <AlignLeft className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => onExecuteCommand('justifyCenter')}
                      className={`p-1 rounded transition ${
                        activeFormatting.align === 'center' ? 'bg-blue-100 text-[#185ABD]' : 'hover:bg-slate-200 text-slate-700'
                      }`}
                      title="Center (Ctrl+E)"
                    >
                      <AlignCenter className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => onExecuteCommand('justifyRight')}
                      className={`p-1 rounded transition ${
                        activeFormatting.align === 'right' ? 'bg-blue-100 text-[#185ABD]' : 'hover:bg-slate-200 text-slate-700'
                      }`}
                      title="Align Right (Ctrl+R)"
                    >
                      <AlignRight className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => onExecuteCommand('justifyFull')}
                      className={`p-1 rounded transition ${
                        activeFormatting.align === 'justify' ? 'bg-blue-100 text-[#185ABD]' : 'hover:bg-slate-200 text-slate-700'
                      }`}
                      title="Justify (Ctrl+J)"
                    >
                      <AlignJustify className="w-3.5 h-3.5" />
                    </button>

                    {/* Line & Paragraph Spacing Dropdown */}
                    <div className="relative">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleMenu('lineSpacing');
                        }}
                        className="p-1 hover:bg-slate-200 rounded flex items-center gap-0.5 text-slate-700"
                        title="Line and Paragraph Spacing"
                      >
                        <span className="text-[11px] font-mono leading-none">↕≡</span>
                        <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                      </button>

                      {showLineSpacingMenu && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="absolute top-7 left-0 bg-white border border-slate-300 rounded shadow-2xl p-1 z-50 w-44 text-slate-800 text-xs"
                        >
                          {['1.0', '1.15', '1.5', '2.0', '2.5', '3.0'].map((spacing) => (
                            <button
                              key={spacing}
                              onClick={() => {
                                onExecuteCommand('lineSpacing', spacing);
                                closeAllMenus();
                              }}
                              className="w-full text-left px-2 py-1 hover:bg-slate-100 rounded flex items-center justify-between"
                            >
                              <span>{spacing}</span>
                              {activeFormatting.lineSpacing === spacing && <Check className="w-3 h-3 text-[#185ABD]" />}
                            </button>
                          ))}
                          <div className="border-t border-slate-100 my-1 pt-1">
                            <button
                              onClick={() => {
                                closeAllMenus();
                                setParagraphDialogOpen(true);
                              }}
                              className="w-full text-left px-2 py-1 text-slate-600 hover:bg-slate-100 rounded text-[11px]"
                            >
                              Line Spacing Options...
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Shading / Bucket Fill Dropdown */}
                    <div className="relative">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleMenu('shading');
                        }}
                        className="p-1 hover:bg-slate-200 rounded flex items-center gap-0.5 text-slate-700"
                        title="Shading / Background Fill"
                      >
                        <PaintBucket className="w-3.5 h-3.5" />
                        <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                      </button>

                      {showShadingMenu && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="absolute top-7 left-0 bg-white border border-slate-300 rounded shadow-2xl p-2 z-50 w-48 text-slate-800 text-xs"
                        >
                          <span className="text-[10px] font-semibold text-slate-400 block mb-1">Theme Colors:</span>
                          <div className="grid grid-cols-6 gap-1 mb-2">
                            {['#F8FAFC', '#F1F5F9', '#E2E8F0', '#DBEAFE', '#FEF3C7', '#DCFCE7'].map((c) => (
                              <button
                                key={c}
                                onClick={() => {
                                  onSetParagraphShading?.(c);
                                  closeAllMenus();
                                }}
                                style={{ backgroundColor: c }}
                                className="w-5 h-5 rounded border border-slate-300 hover:scale-110 transition"
                              />
                            ))}
                          </div>
                          <button
                            onClick={() => {
                              onSetParagraphShading?.('transparent');
                              closeAllMenus();
                            }}
                            className="w-full text-center py-1 text-[11px] text-slate-600 hover:bg-slate-100 rounded border-t border-slate-100"
                          >
                            No Color
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Borders Dropdown */}
                    <div className="relative">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleMenu('borders');
                        }}
                        className="p-1 hover:bg-slate-200 rounded flex items-center gap-0.5 text-slate-700"
                        title="Borders"
                      >
                        <Square className="w-3.5 h-3.5" />
                        <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                      </button>

                      {showBordersMenu && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="absolute top-7 left-0 bg-white border border-slate-300 rounded shadow-2xl p-1 z-50 w-44 text-slate-800 text-xs"
                        >
                          <button
                            onClick={() => {
                              onSetParagraphBorder?.('bottom');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1 hover:bg-slate-100 rounded"
                          >
                            Bottom Border
                          </button>
                          <button
                            onClick={() => {
                              onSetParagraphBorder?.('top');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1 hover:bg-slate-100 rounded"
                          >
                            Top Border
                          </button>
                          <button
                            onClick={() => {
                              onSetParagraphBorder?.('left');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1 hover:bg-slate-100 rounded"
                          >
                            Left Border
                          </button>
                          <button
                            onClick={() => {
                              onSetParagraphBorder?.('right');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1 hover:bg-slate-100 rounded"
                          >
                            Right Border
                          </button>
                          <button
                            onClick={() => {
                              onSetParagraphBorder?.('box');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1 hover:bg-slate-100 rounded"
                          >
                            Outside Borders
                          </button>
                          <button
                            onClick={() => {
                              onSetParagraphBorder?.('none');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1 text-rose-600 hover:bg-rose-50 rounded border-t border-slate-100"
                          >
                            No Border
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Group Footer Label + Launcher */}
                <div className="w-full flex items-center justify-between px-0.5 text-[10px] text-slate-400 font-medium">
                  <span className="mx-auto">Paragraph</span>
                  <button
                    onClick={() => setParagraphDialogOpen(true)}
                    className="p-0.5 hover:bg-slate-200 rounded text-slate-400 hover:text-slate-700"
                    title="Paragraph Settings"
                  >
                    <ArrowUpRight className="w-2.5 h-2.5" />
                  </button>
                </div>
              </div>

              {/* GROUP 4: STYLES (Restored MS Word Style Cards + Direct Styles Pane Launcher) */}
              <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] pr-2.5 shrink-0 relative">
                <div className="flex items-center gap-1.5 h-[68px]">
                  {/* Style Cards Strip */}
                  <div className="flex items-center gap-1">
                    {quickStyles.slice(styleIndex, styleIndex + 4).map((st) => {
                      const isActive =
                        activeFormatting.heading === st.name ||
                        (st.name === 'Normal' && (!activeFormatting.heading || activeFormatting.heading === 'Normal'));
                      return (
                        <button
                          key={st.name}
                          onMouseEnter={() => onPreviewStyle?.(st.name)}
                          onMouseLeave={() => onRevertPreview?.()}
                          onClick={() => {
                            if (onApplyStyle) onApplyStyle(st.name);
                          }}
                          className={`w-[68px] h-[58px] p-1.5 rounded-sm border transition flex flex-col justify-between items-start text-left bg-white shadow-2xs group cursor-pointer ${
                            isActive
                              ? 'border-[#185ABD] bg-blue-50/70 ring-1 ring-[#185ABD]/40'
                              : 'border-slate-200 hover:border-[#185ABD] hover:bg-slate-50'
                          }`}
                          title={`Apply ${st.name} Style`}
                        >
                          <span
                            className="text-xs truncate w-full"
                            style={{
                              color: st.color,
                              fontWeight: st.bold ? 700 : 400,
                              fontStyle: st.italic ? 'italic' : 'normal',
                            }}
                          >
                            {st.sample}
                          </span>
                          <span className="text-[10px] text-slate-600 truncate w-full font-sans group-hover:text-[#185ABD]">
                            {st.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Vertical Quick Navigation Buttons: Up, Down, More */}
                  <div className="flex flex-col h-[58px] justify-between border border-slate-200 rounded-sm bg-white overflow-hidden shadow-2xs">
                    {/* Up button */}
                    <button
                      onClick={() => setStyleIndex((prev) => Math.max(0, prev - 1))}
                      disabled={styleIndex === 0}
                      className="px-1 py-0.5 hover:bg-slate-100 disabled:opacity-25 disabled:hover:bg-white text-slate-600 flex items-center justify-center transition border-b border-slate-100"
                      title="Previous Styles"
                    >
                      <ChevronUp className="w-3 h-3" />
                    </button>

                    {/* Down button */}
                    <button
                      onClick={() => setStyleIndex((prev) => Math.min(quickStyles.length - 4, prev + 1))}
                      disabled={styleIndex >= quickStyles.length - 4}
                      className="px-1 py-0.5 hover:bg-slate-100 disabled:opacity-25 disabled:hover:bg-white text-slate-600 flex items-center justify-center transition border-b border-slate-100"
                      title="Next Styles"
                    >
                      <ChevronDown className="w-3 h-3" />
                    </button>

                    {/* More button: directly opens Styles Pane */}
                    <button
                      onClick={() => {
                        closeAllMenus();
                        setStylesPaneOpen(true);
                      }}
                      className="px-1 py-0.5 hover:bg-blue-50 text-slate-700 hover:text-[#185ABD] flex flex-col items-center justify-center transition"
                      title="More Styles (Open Styles Pane)"
                    >
                      <Minus className="w-2.5 h-1 -mb-1 text-slate-500" />
                      <ChevronDown className="w-3 h-2.5" />
                    </button>
                  </div>
                </div>

                {/* Group Footer Label + Launcher */}
                <div className="w-full flex items-center justify-between px-0.5 text-[10px] text-slate-400 font-medium">
                  <span className="mx-auto">Styles</span>
                  <button
                    onClick={() => {
                      closeAllMenus();
                      setStylesPaneOpen(true);
                    }}
                    className="p-0.5 hover:bg-slate-200 rounded text-slate-400 hover:text-slate-700"
                    title="Open Styles Pane"
                  >
                    <ArrowUpRight className="w-2.5 h-2.5" />
                  </button>
                </div>
              </div>

              {/* GROUP 5: EDITING */}
              <div className="flex flex-col items-center justify-between h-full pr-1 shrink-0 relative">
                <div className="flex flex-col justify-center gap-0.5 h-[68px]">
                  {/* Find ▾ */}
                  <div className="relative">
                    <button
                      onClick={() => setFindReplaceOpen(true)}
                      className="flex items-center gap-1.5 px-2 py-0.5 hover:bg-slate-200 rounded text-xs text-slate-700 w-full"
                      title="Find (Ctrl+F)"
                    >
                      <Search className="w-3.5 h-3.5 text-slate-600" />
                      <span>Find</span>
                      <ChevronDown className="w-2.5 h-2.5 text-slate-400 ml-auto" />
                    </button>
                  </div>

                  {/* Replace */}
                  <button
                    onClick={() => setFindReplaceOpen(true)}
                    className="flex items-center gap-1.5 px-2 py-0.5 hover:bg-slate-200 rounded text-xs text-slate-700 w-full"
                    title="Replace (Ctrl+H)"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-blue-600" />
                    <span>Replace</span>
                  </button>

                  {/* Select ▾ */}
                  <div className="relative">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleMenu('select');
                      }}
                      className="flex items-center gap-1.5 px-2 py-0.5 hover:bg-slate-200 rounded text-xs text-slate-700 w-full"
                      title="Select"
                    >
                      <MousePointer className="w-3.5 h-3.5 text-slate-600" />
                      <span>Select</span>
                      <ChevronDown className="w-2.5 h-2.5 text-slate-400 ml-auto" />
                    </button>

                    {showSelectMenu && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute top-7 right-0 bg-white border border-slate-300 rounded shadow-2xl p-1 z-50 w-48 text-slate-800 text-xs"
                      >
                        <button
                          onClick={() => {
                            onExecuteCommand('selectAll');
                            closeAllMenus();
                          }}
                          className="w-full text-left px-2 py-1.5 hover:bg-slate-100 rounded flex items-center justify-between"
                        >
                          <span>Select All</span>
                          <span className="text-[10px] text-slate-400 font-mono">Ctrl+A</span>
                        </button>
                        <button
                          onClick={() => {
                            onSelectCurrentBlock?.();
                            closeAllMenus();
                          }}
                          className="w-full text-left px-2 py-1.5 hover:bg-slate-100 rounded"
                        >
                          Select Current Paragraph
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Group Footer Label */}
                <div className="w-full text-center text-[10px] text-slate-400 font-medium">
                  <span>Editing</span>
                </div>
              </div>
            </>
          )}

          {/* ================= INSERT TAB (Microsoft Word 365 1:1 Layout) ================= */}
          {activeTab === 'insert' && (
            <div className="flex items-center h-full px-1 overflow-visible select-none">
              {/* GROUP 1: PAGES */}
              <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] px-2 shrink-0">
                <div className="flex items-center gap-1">
                  {/* Blank Page Button */}
                  <button
                    onClick={() => {
                      closeAllMenus();
                      if (onInsertBlankPage) onInsertBlankPage();
                    }}
                    className="flex flex-col items-center justify-center min-w-[50px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border border-transparent transition cursor-pointer group text-slate-700"
                    title="Insert Blank Page: Add a new blank page to your document"
                  >
                    <BlankPageIcon />
                    <span className="text-[10.5px] leading-tight text-center mt-0.5 font-sans group-hover:text-[#185ABD]">
                      Blank<br />Page
                    </span>
                  </button>

                  {/* Page Break Split Button (Dotted / Solid Divider) */}
                  <div className="relative flex items-center">
                    <button
                      onClick={() => {
                        closeAllMenus();
                        onPageBreak?.('dotted');
                      }}
                      className="flex flex-col items-center justify-center min-w-[48px] h-[58px] p-1 rounded-l hover:bg-slate-100 hover:border-slate-300 border border-transparent transition cursor-pointer group text-slate-700"
                      title="Insert Page Break (Dotted Divider)"
                    >
                      <PageBreakIcon />
                      <span className="text-[10.5px] leading-tight text-center mt-0.5 font-sans group-hover:text-[#185ABD]">
                        Page<br />Break
                      </span>
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleMenu('pageBreak');
                      }}
                      className="h-[58px] px-1 hover:bg-slate-100 rounded-r border-l border-transparent hover:border-slate-300 text-slate-500 cursor-pointer"
                      title="Choose Page Break Divider Style"
                    >
                      <ChevronDown className="w-2.5 h-2.5" />
                    </button>

                    {showPageBreakMenu && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute top-14 left-0 bg-white border border-slate-300 rounded shadow-2xl p-1.5 z-50 w-52 text-slate-800 text-xs animate-in fade-in duration-100"
                      >
                        <button
                          onClick={() => {
                            onPageBreak?.('dotted');
                            closeAllMenus();
                          }}
                          className="w-full text-left px-2.5 py-1.5 hover:bg-slate-100 rounded flex flex-col"
                        >
                          <span className="font-semibold text-xs text-slate-800">Dotted Page Break</span>
                          <span className="text-[10px] text-slate-400 font-mono">···· Page Break ····</span>
                        </button>
                        <button
                          onClick={() => {
                            onPageBreak?.('solid');
                            closeAllMenus();
                          }}
                          className="w-full text-left px-2.5 py-1.5 hover:bg-slate-100 rounded flex flex-col border-t border-slate-100 mt-1 pt-1"
                        >
                          <span className="font-semibold text-xs text-slate-800">Solid Page Break</span>
                          <span className="text-[10px] text-slate-400 font-mono">———— Page Break ————</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Column Break Split Button (Moved from Layout Tab & Fully Customizable) */}
                  <div className="relative flex items-center">
                    <button
                      onClick={() => {
                        closeAllMenus();
                        onInsertColumnBreak?.({
                          style: columnBreakStyle,
                          spacing: columnBreakSpacing,
                          label: columnBreakLabel.trim() || undefined,
                        });
                      }}
                      className="flex flex-col items-center justify-center min-w-[50px] h-[58px] p-1 rounded-l hover:bg-slate-100 hover:border-slate-300 border border-transparent transition cursor-pointer group text-slate-700"
                      title="Insert Column Break (Text following break begins in next column)"
                    >
                      <ColumnBreakRibbonIcon />
                      <span className="text-[10.5px] leading-tight text-center mt-0.5 font-sans group-hover:text-[#185ABD]">
                        Column<br />Break
                      </span>
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleMenu('columnBreak');
                      }}
                      className="h-[58px] px-1 hover:bg-slate-100 rounded-r border-l border-transparent hover:border-slate-300 text-slate-500 cursor-pointer"
                      title="Choose & Customize Column Break Style and Spacing"
                    >
                      <ChevronDown className="w-2.5 h-2.5" />
                    </button>

                    {showColumnBreakMenu && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute top-14 left-0 bg-white border border-slate-300 rounded-lg shadow-2xl p-3 z-50 w-72 text-slate-800 text-xs animate-in fade-in duration-100"
                      >
                        <div className="flex items-center justify-between pb-1.5 border-b border-slate-200 mb-2">
                          <span className="font-semibold text-slate-800 text-xs flex items-center gap-1.5">
                            <ColumnBreakRibbonIcon />
                            <span>Column Break Options</span>
                          </span>
                          <span className="text-[10px] text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded font-medium">Page Breaks</span>
                        </div>

                        {/* Break Style Options */}
                        <div className="space-y-1 mb-2.5">
                          <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">
                            Break Visual Style
                          </span>
                          {[
                            { id: 'dotted', label: 'Dotted Line Divider', sample: '···· Column Break ····' },
                            { id: 'solid', label: 'Solid Line Divider', sample: '———— Column Break ————' },
                            { id: 'dashed', label: 'Dashed Line Divider', sample: '- - - Column Break - - -' },
                            { id: 'clean', label: 'Clean (Invisible Break)', sample: 'Seamless column flow' },
                          ].map((st) => (
                            <button
                              key={st.id}
                              onClick={() => setColumnBreakStyle(st.id as any)}
                              className={`w-full text-left px-2 py-1.5 rounded text-xs flex items-center justify-between transition cursor-pointer ${
                                columnBreakStyle === st.id ? 'bg-blue-50 text-[#185ABD] font-semibold ring-1 ring-blue-200' : 'hover:bg-slate-100'
                              }`}
                            >
                              <div>
                                <span className="block font-medium">{st.label}</span>
                                <span className="text-[10px] text-slate-400 font-mono">{st.sample}</span>
                              </div>
                              {columnBreakStyle === st.id && <Check className="w-3.5 h-3.5 text-[#185ABD]" />}
                            </button>
                          ))}
                        </div>

                        {/* Spacing Selector */}
                        <div className="mb-2.5">
                          <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                            Break Spacing
                          </span>
                          <div className="grid grid-cols-3 gap-1">
                            {[
                              { id: 'compact', label: 'Compact', pt: '6 pt' },
                              { id: 'normal', label: 'Normal', pt: '14 pt' },
                              { id: 'generous', label: 'Generous', pt: '24 pt' },
                            ].map((sp) => (
                              <button
                                key={sp.id}
                                onClick={() => setColumnBreakSpacing(sp.id as any)}
                                className={`px-1.5 py-1 text-center rounded border text-[11px] transition cursor-pointer ${
                                  columnBreakSpacing === sp.id
                                    ? 'bg-blue-50 border-[#185ABD] text-[#185ABD] font-semibold'
                                    : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                                }`}
                              >
                                <div>{sp.label}</div>
                                <div className="text-[9px] text-slate-400">{sp.pt}</div>
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Optional Custom Label */}
                        <div className="mb-2.5">
                          <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                            Break Label Note (Optional)
                          </span>
                          <input
                            type="text"
                            value={columnBreakLabel}
                            onChange={(e) => setColumnBreakLabel(e.target.value)}
                            placeholder="e.g. Column Break"
                            className="w-full px-2 py-1 border border-slate-300 rounded text-xs outline-none focus:border-[#185ABD] focus:ring-1 focus:ring-blue-200"
                          />
                        </div>

                        {/* Single Column Helper Notice */}
                        {(metadata.columns || 1) < 2 && (
                          <div className="p-2 mb-2.5 bg-blue-50/80 border border-blue-200/90 rounded text-[11px] text-blue-900 leading-tight">
                            <span className="font-semibold block mb-0.5">Single-column layout detected</span>
                            Inserting this break will automatically set your document to 2 columns so text flows immediately across columns.
                          </div>
                        )}

                        {/* Actions */}
                        <div className="flex items-center gap-1.5 pt-1.5 border-t border-slate-200">
                          <button
                            onClick={() => {
                              onInsertColumnBreak?.({
                                style: columnBreakStyle,
                                spacing: columnBreakSpacing,
                                label: columnBreakLabel.trim() || undefined,
                              });
                              closeAllMenus();
                            }}
                            className="w-full bg-[#185ABD] hover:bg-[#104A9B] text-white py-1.5 rounded font-medium text-xs shadow-xs transition cursor-pointer"
                          >
                            Insert Column Break
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
                  Pages
                </span>
              </div>

              {/* GROUP 2: TABLES (Clean Empty Table Grid) */}
              <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] px-2 shrink-0 relative">
                <div className="relative">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleMenu('table');
                    }}
                    className={`flex flex-col items-center justify-center min-w-[50px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border transition cursor-pointer group text-slate-700 ${
                      showTablePicker ? 'bg-slate-100 border-slate-300 ring-1 ring-blue-300' : 'border-transparent'
                    }`}
                    title="Insert Empty Table Grid"
                  >
                    <TableGridIcon />
                    <span className="text-[10.5px] leading-tight text-center mt-0.5 font-sans flex items-center justify-center gap-0.5 group-hover:text-[#185ABD]">
                      <span>Table</span>
                      <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                    </span>
                  </button>

                  {/* Clean Empty Table Grid Picker */}
                  {showTablePicker && (
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="absolute top-14 left-0 bg-white border border-slate-300 rounded-lg shadow-2xl p-3 z-50 w-64 animate-in fade-in duration-100 text-slate-800 text-xs"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-semibold text-slate-800">
                          Insert Table ({tableGridHover.c} × {tableGridHover.r})
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {tableGridHover.c} Cols × {tableGridHover.r} Rows
                        </span>
                      </div>

                      {/* 8 x 6 Grid cells */}
                      <div className="grid grid-cols-8 gap-1 mb-3 bg-slate-50 p-1.5 rounded border border-slate-200">
                        {Array.from({ length: 48 }).map((_, idx) => {
                          const r = Math.floor(idx / 8) + 1;
                          const c = (idx % 8) + 1;
                          const isHovered = r <= tableGridHover.r && c <= tableGridHover.c;
                          return (
                            <div
                              key={idx}
                              onMouseEnter={() => setTableGridHover({ r, c })}
                              onClick={() => {
                                onInsertTable(tableGridHover.r, tableGridHover.c, 'plain_grid');
                                closeAllMenus();
                              }}
                              className={`w-5 h-5 border rounded-xs cursor-pointer transition-colors ${
                                isHovered ? 'bg-[#185ABD] border-[#104A9B]' : 'bg-white border-slate-300 hover:border-slate-400'
                              }`}
                            />
                          );
                        })}
                      </div>

                      {/* Custom Empty Table Dialog Action */}
                      <div className="pt-2 border-t border-slate-100">
                        <button
                          onClick={() => {
                            const rows = parseInt(prompt('Number of Rows:', '3') || '3', 10);
                            const cols = parseInt(prompt('Number of Columns:', '3') || '3', 10);
                            if (rows > 0 && cols > 0) {
                              onInsertTable(rows, cols, 'plain_grid');
                            }
                            closeAllMenus();
                          }}
                          className="w-full text-center py-1.5 text-slate-700 hover:text-[#185ABD] hover:bg-slate-50 rounded font-medium text-[11px] border border-slate-200"
                        >
                          Insert Custom Empty Table...
                        </button>
                      </div>
                    </div>
                  )}
                </div>
                <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
                  Tables
                </span>
              </div>

              {/* GROUP 3: PICTURE */}
              <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] px-2 shrink-0 relative">
                <div className="relative">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleMenu('picture');
                    }}
                    className={`flex flex-col items-center justify-center min-w-[50px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border transition cursor-pointer group text-slate-700 ${
                      showPictureMenu ? 'bg-slate-100 border-slate-300 ring-1 ring-blue-300' : 'border-transparent'
                    }`}
                    title="Insert Picture"
                  >
                    <PictureIcon />
                    <span className="text-[10.5px] leading-tight text-center mt-0.5 font-sans flex items-center justify-center gap-0.5 group-hover:text-[#185ABD]">
                      <span>Picture</span>
                      <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                    </span>
                  </button>

                  {/* Picture Dropdown Menu */}
                  {showPictureMenu && (
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="absolute top-14 left-0 bg-white border border-slate-300 rounded shadow-2xl p-1.5 z-50 w-52 animate-in fade-in duration-100 text-slate-800 text-xs"
                    >
                      <button
                        onClick={() => {
                          closeAllMenus();
                          onInsertImage();
                        }}
                        className="w-full text-left px-2.5 py-1.5 hover:bg-slate-100 rounded flex items-center gap-2"
                      >
                        <ImageIcon className="w-4 h-4 text-blue-600" />
                        <div>
                          <span className="block font-medium">This Device...</span>
                          <span className="text-[10px] text-slate-400">Choose from local storage</span>
                        </div>
                      </button>

                      <button
                        onClick={() => {
                          closeAllMenus();
                          setIsStockImagesModalOpen(true);
                        }}
                        className="w-full text-left px-2.5 py-1.5 hover:bg-slate-100 rounded flex items-center gap-2"
                      >
                        <Sparkles className="w-4 h-4 text-amber-500" />
                        <div>
                          <span className="block font-medium">Stock Images...</span>
                          <span className="text-[10px] text-slate-400">Curated high-res photography</span>
                        </div>
                      </button>

                      <button
                        onClick={() => {
                          closeAllMenus();
                          setIsStockImagesModalOpen(true);
                        }}
                        className="w-full text-left px-2.5 py-1.5 hover:bg-slate-100 rounded flex items-center gap-2"
                      >
                        <Globe className="w-4 h-4 text-emerald-600" />
                        <div>
                          <span className="block font-medium">Online Pictures (URL)...</span>
                          <span className="text-[10px] text-slate-400">Paste any web image link</span>
                        </div>
                      </button>
                    </div>
                  )}
                </div>
                <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
                  Picture
                </span>
              </div>

              {/* GROUP 4: ILLUSTRATIONS (DRAWING, ICONS, SMARTART, CHART) */}
              <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] px-2 shrink-0">
                <div className="flex items-center gap-1.5 h-[68px]">
                  {/* Drawing large button */}
                  <button
                    onClick={() => setIsDrawingModalOpen(true)}
                    className="flex flex-col items-center justify-center min-w-[50px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border border-transparent transition cursor-pointer group text-slate-700"
                    title="Drawing Canvas and Custom Shapes"
                  >
                    <DrawingIcon />
                    <span className="text-[10.5px] leading-tight text-center mt-0.5 font-sans group-hover:text-[#185ABD]">
                      Drawing
                    </span>
                  </button>

                  {/* Vertical 3-button stack: Icons, SmartArt, Chart matching image_ca12f64a.png */}
                  <div className="flex flex-col justify-between h-[58px] py-0.5">
                    {/* Icons Button */}
                    <button
                      onClick={() => {
                        closeAllMenus();
                        setIconLibraryOpen(true);
                      }}
                      className="flex items-center gap-1.5 px-2 py-0.5 hover:bg-slate-200/80 rounded text-[11px] font-sans text-slate-700 hover:text-[#185ABD] transition cursor-pointer"
                      title="Insert Icons from Stock Icon Library"
                    >
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-600">
                        <circle cx="12" cy="12" r="10" />
                        <path d="M8 14s1.5 2 4 2 4-2 4-2" />
                        <line x1="9" y1="9" x2="9.01" y2="9" />
                        <line x1="15" y1="9" x2="15.01" y2="9" />
                      </svg>
                      <span className="font-medium">Icons</span>
                    </button>

                    {/* SmartArt Button */}
                    <button
                      onClick={() => {
                        closeAllMenus();
                        setSmartArtGalleryOpen(true);
                      }}
                      className="flex items-center gap-1.5 px-2 py-0.5 hover:bg-slate-200/80 rounded text-[11px] font-sans text-slate-700 hover:text-[#185ABD] transition cursor-pointer"
                      title="Choose and Insert SmartArt Graphic"
                    >
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" className="shrink-0">
                        <rect x="7" y="2" width="10" height="5" rx="1" fill="#185ABD" />
                        <line x1="12" y1="7" x2="12" y2="12" stroke="#94A3B8" strokeWidth="1.5" />
                        <line x1="4" y1="12" x2="20" y2="12" stroke="#94A3B8" strokeWidth="1.5" />
                        <line x1="4" y1="12" x2="4" y2="15" stroke="#94A3B8" strokeWidth="1.5" />
                        <line x1="12" y1="12" x2="12" y2="15" stroke="#94A3B8" strokeWidth="1.5" />
                        <line x1="20" y1="12" x2="20" y2="15" stroke="#94A3B8" strokeWidth="1.5" />
                        <rect x="1" y="15" width="6" height="5" rx="1" fill="#3B82F6" />
                        <rect x="9" y="15" width="6" height="5" rx="1" fill="#3B82F6" />
                        <rect x="17" y="15" width="6" height="5" rx="1" fill="#3B82F6" />
                      </svg>
                      <span className="font-medium">SmartArt</span>
                    </button>

                    {/* Chart Button */}
                    <button
                      onClick={() => {
                        closeAllMenus();
                        if (onInsertChart) onInsertChart();
                      }}
                      className="flex items-center gap-1.5 px-2 py-0.5 hover:bg-slate-200/80 rounded text-[11px] font-sans text-slate-700 hover:text-[#185ABD] transition cursor-pointer"
                      title="Insert Chart and Open Chart Design Tab"
                    >
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" className="shrink-0">
                        <rect x="2.5" y="9" width="4.5" height="12" rx="1" fill="#4472C4" />
                        <rect x="9.5" y="4" width="4.5" height="17" rx="1" fill="#ED7D31" />
                        <rect x="16.5" y="7" width="4.5" height="14" rx="1" fill="#70AD47" />
                        <line x1="1" y1="21.5" x2="23" y2="21.5" stroke="#94A3B8" strokeWidth="1.5" strokeLinecap="round" />
                      </svg>
                      <span className="font-medium">Chart</span>
                    </button>
                  </div>
                </div>
                <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
                  Illustrations
                </span>
              </div>

              {/* GROUP 5: LINKS */}
              <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] px-2 shrink-0 relative">
                <div className="relative">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleMenu('link');
                    }}
                    className={`flex flex-col items-center justify-center min-w-[50px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border transition cursor-pointer group text-slate-700 ${
                      showLinkMenu ? 'bg-slate-100 border-slate-300 ring-1 ring-blue-300' : 'border-transparent'
                    }`}
                    title="Insert Hyperlink (Ctrl+K)"
                  >
                    <LinkChainIcon />
                    <span className="text-[10.5px] leading-tight text-center mt-0.5 font-sans flex items-center justify-center gap-0.5 group-hover:text-[#185ABD]">
                      <span>Link</span>
                      <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                    </span>
                  </button>

                  {showLinkMenu && (
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="absolute top-14 left-0 bg-white border border-slate-300 rounded shadow-2xl p-1.5 z-50 w-56 animate-in fade-in duration-100 text-slate-800 text-xs"
                    >
                      <button
                        onClick={() => {
                          closeAllMenus();
                          onInsertLink();
                        }}
                        className="w-full text-left px-2.5 py-1.5 hover:bg-slate-100 rounded flex items-center justify-between"
                      >
                        <span className="font-medium">Insert Hyperlink...</span>
                        <span className="text-[10px] text-slate-400 font-mono">Ctrl+K</span>
                      </button>
                      <button
                        onClick={() => {
                          closeAllMenus();
                          setIsBookmarksModalOpen(true);
                        }}
                        className="w-full text-left px-2.5 py-1.5 hover:bg-slate-100 rounded flex items-center justify-between"
                      >
                        <span>Link to Bookmark...</span>
                      </button>
                    </div>
                  )}
                </div>
                <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
                  Links
                </span>
              </div>

              {/* GROUP 6: BOOKMARKS */}
              <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] px-2 shrink-0 relative">
                <button
                  onClick={() => setIsBookmarksModalOpen(true)}
                  className="flex flex-col items-center justify-center min-w-[58px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border border-transparent transition cursor-pointer group text-slate-700"
                  title="Bookmark Specific Locations"
                >
                  <BookmarksIcon />
                  <span className="text-[10.5px] leading-tight text-center mt-0.5 font-sans flex items-center justify-center gap-0.5 group-hover:text-[#185ABD]">
                    <span>Bookmarks</span>
                    <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                  </span>
                </button>
                <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
                  Bookmarks
                </span>
              </div>

              {/* GROUP 7: MEDIA (ONLINE VIDEO) */}
              <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] px-2 shrink-0">
                <button
                  onClick={() => setIsOnlineVideoModalOpen(true)}
                  className="flex flex-col items-center justify-center min-w-[54px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border border-transparent transition cursor-pointer group text-slate-700"
                  title="Insert Online Video (YouTube, Vimeo, MP4)"
                >
                  <OnlineVideoIcon />
                  <span className="text-[10.5px] leading-tight text-center mt-0.5 font-sans group-hover:text-[#185ABD]">
                    Online<br />Video
                  </span>
                </button>
                <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
                  Media
                </span>
              </div>

              {/* GROUP 8: COMMENTS */}
              <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] px-2 shrink-0">
                <button
                  onClick={() => setIsCommentModalOpen(true)}
                  className="flex flex-col items-center justify-center min-w-[54px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border border-transparent transition cursor-pointer group text-slate-700"
                  title="Add a New Comment"
                >
                  <NewCommentIcon />
                  <span className="text-[10.5px] leading-tight text-center mt-0.5 font-sans group-hover:text-[#185ABD]">
                    New<br />Comment
                  </span>
                </button>
                <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
                  Comments
                </span>
              </div>

              {/* GROUP 9: HEADER & FOOTER */}
              <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] px-2 shrink-0 relative">
                <div className="flex items-center gap-1.5 h-[68px]">
                  {/* Header & Footer Button */}
                  <button
                    onClick={() => setIsHeaderFooterModalOpen(true)}
                    className="flex flex-col items-center justify-center min-w-[54px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border border-transparent transition cursor-pointer group text-slate-700"
                    title="Configure Document Header and Footer"
                  >
                    <HeaderFooterIcon />
                    <span className="text-[10.5px] leading-tight text-center mt-0.5 font-sans group-hover:text-[#185ABD]">
                      Header &<br />Footer
                    </span>
                  </button>

                  {/* Page Number Split Button & Absolute Dropdown */}
                  <div className="relative flex items-center">
                    <button
                      onClick={() => {
                        closeAllMenus();
                        setPageNumberModalOpen(true);
                      }}
                      className="flex flex-col items-center justify-center min-w-[50px] h-[58px] p-1 rounded-l hover:bg-slate-100 hover:border-slate-300 border border-transparent transition cursor-pointer group text-slate-700"
                      title="Open Page Number Settings Dialog"
                    >
                      <PageNumbersIcon />
                      <span className="text-[10.5px] leading-tight text-center mt-0.5 font-sans group-hover:text-[#185ABD]">
                        Page<br />Number
                      </span>
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleMenu('pageNumber');
                      }}
                      className={`h-[58px] px-1 hover:bg-slate-200 rounded-r border border-l-0 border-transparent transition cursor-pointer text-slate-500 hover:text-slate-800 ${
                        showPageNumberPicker ? 'bg-slate-200 border-slate-300' : ''
                      }`}
                      title="Page Number Placement Options"
                    >
                      <ChevronDown className="w-2.5 h-2.5" />
                    </button>

                    {/* Absolute Page Number Presets Dropdown */}
                    {showPageNumberPicker && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute top-16 left-0 bg-white border border-slate-300 rounded-lg shadow-2xl p-1.5 z-50 w-56 text-slate-800 text-xs animate-in fade-in duration-100"
                      >
                        <button
                          onClick={() => {
                            closeAllMenus();
                            setPageNumberModalOpen(true);
                          }}
                          className="w-full text-left px-2.5 py-2 hover:bg-blue-50 text-[#185ABD] font-semibold rounded flex items-center gap-2 border-b border-slate-100 mb-1 cursor-pointer transition"
                        >
                          <Hash className="w-4 h-4 text-[#185ABD]" />
                          <span>Page Number Settings...</span>
                        </button>

                        <span className="text-[10px] font-semibold text-slate-400 px-2 py-0.5 block uppercase tracking-wider">
                          Quick Placements:
                        </span>
                        <button
                          onClick={() => {
                            setPageNumberFormat('page_x_of_y');
                            setPageNumberPosition('right');
                            closeAllMenus();
                          }}
                          className={`w-full text-left px-2.5 py-1.5 hover:bg-slate-100 rounded flex items-center justify-between ${
                            metadata.pageNumberFormat === 'page_x_of_y' && metadata.pageNumberPosition === 'right'
                              ? 'bg-blue-50 text-[#185ABD] font-semibold'
                              : ''
                          }`}
                        >
                          <span>Bottom Right (Page X of Y)</span>
                          {metadata.pageNumberFormat === 'page_x_of_y' && metadata.pageNumberPosition === 'right' && (
                            <Check className="w-3.5 h-3.5 text-[#185ABD]" />
                          )}
                        </button>
                        <button
                          onClick={() => {
                            setPageNumberFormat('page_x');
                            setPageNumberPosition('center');
                            closeAllMenus();
                          }}
                          className={`w-full text-left px-2.5 py-1.5 hover:bg-slate-100 rounded flex items-center justify-between ${
                            metadata.pageNumberFormat === 'page_x' && metadata.pageNumberPosition === 'center'
                              ? 'bg-blue-50 text-[#185ABD] font-semibold'
                              : ''
                          }`}
                        >
                          <span>Bottom Center (Page X)</span>
                          {metadata.pageNumberFormat === 'page_x' && metadata.pageNumberPosition === 'center' && (
                            <Check className="w-3.5 h-3.5 text-[#185ABD]" />
                          )}
                        </button>
                        <button
                          onClick={() => {
                            setPageNumberFormat('number_only');
                            setPageNumberPosition('right');
                            closeAllMenus();
                          }}
                          className={`w-full text-left px-2.5 py-1.5 hover:bg-slate-100 rounded flex items-center justify-between ${
                            metadata.pageNumberFormat === 'number_only' && metadata.pageNumberPosition === 'right'
                              ? 'bg-blue-50 text-[#185ABD] font-semibold'
                              : ''
                          }`}
                        >
                          <span>Bottom Right (Number Only)</span>
                          {metadata.pageNumberFormat === 'number_only' && metadata.pageNumberPosition === 'right' && (
                            <Check className="w-3.5 h-3.5 text-[#185ABD]" />
                          )}
                        </button>

                        <div className="border-t border-slate-100 mt-1 pt-1">
                          <button
                            onClick={() => {
                              setPageNumberFormat('none');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2.5 py-1.5 text-rose-600 hover:bg-rose-50 rounded text-xs transition cursor-pointer"
                          >
                            Remove Page Numbers
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
                  Header & Footer
                </span>
              </div>

              {/* GROUP 10: TEXT (Text Box & WordArt) */}
              <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] px-2 shrink-0 relative">
                <div className="flex items-center gap-1">
                  {/* Text Box Button & Dropdown */}
                  <div className="relative">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleMenu('textBox');
                      }}
                      className={`flex flex-col items-center justify-center min-w-[50px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border transition cursor-pointer group text-slate-700 ${
                        showTextBoxMenu ? 'bg-slate-100 border-slate-300 ring-1 ring-blue-300' : 'border-transparent'
                      }`}
                      title="Insert Text Box"
                    >
                      <TextBoxIcon />
                      <span className="text-[10.5px] leading-tight text-center mt-0.5 font-sans flex items-center justify-center gap-0.5 group-hover:text-[#185ABD]">
                        <span>Text Box</span>
                        <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                      </span>
                    </button>

                    {showTextBoxMenu && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute top-14 left-0 bg-white border border-slate-300 rounded-lg shadow-2xl p-2 z-50 w-56 text-slate-800 text-xs animate-in fade-in duration-100"
                      >
                        <span className="text-[10px] font-semibold text-slate-400 block mb-1 uppercase tracking-wider">
                          Built-in Text Boxes:
                        </span>
                        <div className="space-y-1">
                          <button
                            onClick={() => {
                              onInsertTextBox?.('simple');
                              closeAllMenus();
                            }}
                            className="w-full text-left p-1.5 hover:bg-blue-50 hover:text-[#185ABD] rounded border border-slate-200 transition"
                          >
                            <span className="font-semibold block text-xs">Simple Text Box</span>
                            <span className="text-[10px] text-slate-500">Standard clean container</span>
                          </button>
                          <button
                            onClick={() => {
                              onInsertTextBox?.('sidebar');
                              closeAllMenus();
                            }}
                            className="w-full text-left p-1.5 hover:bg-blue-50 hover:text-[#185ABD] rounded border border-slate-200 transition"
                          >
                            <span className="font-semibold block text-xs">Sidebar Accent Callout</span>
                            <span className="text-[10px] text-slate-500">Blue vertical border line</span>
                          </button>
                          <button
                            onClick={() => {
                              onInsertTextBox?.('quote');
                              closeAllMenus();
                            }}
                            className="w-full text-left p-1.5 hover:bg-blue-50 hover:text-[#185ABD] rounded border border-slate-200 transition"
                          >
                            <span className="font-semibold block text-xs">Quotation Box</span>
                            <span className="text-[10px] text-slate-500">Executive quote container</span>
                          </button>
                          <button
                            onClick={() => {
                              onInsertTextBox?.('warning');
                              closeAllMenus();
                            }}
                            className="w-full text-left p-1.5 hover:bg-amber-50 hover:text-amber-800 rounded border border-amber-200 transition"
                          >
                            <span className="font-semibold block text-xs">Notice & Caution Box</span>
                            <span className="text-[10px] text-amber-700">Amber highlighted callout</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* WordArt Button & Dropdown */}
                  <div className="relative">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleMenu('wordArt');
                      }}
                      className={`flex flex-col items-center justify-center min-w-[50px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border transition cursor-pointer group text-slate-700 ${
                        showWordArtMenu ? 'bg-slate-100 border-slate-300 ring-1 ring-blue-300' : 'border-transparent'
                      }`}
                      title="Insert WordArt (Stylized Typography)"
                    >
                      <WordArtIcon />
                      <span className="text-[10.5px] leading-tight text-center mt-0.5 font-sans flex items-center justify-center gap-0.5 group-hover:text-[#185ABD]">
                        <span>WordArt</span>
                        <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                      </span>
                    </button>

                    {showWordArtMenu && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute top-14 left-0 bg-white border border-slate-300 rounded-lg shadow-2xl p-2.5 z-50 w-72 text-slate-800 text-xs animate-in fade-in duration-100"
                      >
                        <span className="text-[10px] font-semibold text-slate-400 block mb-2 uppercase tracking-wider">
                          WordArt Gallery (Select Style):
                        </span>
                        <div className="grid grid-cols-4 gap-2">
                          {[
                            { id: 'blue_gradient', label: 'Blue Horizon', sample: 'A', bg: 'bg-gradient-to-br from-blue-600 to-indigo-600 text-white font-bold' },
                            { id: 'gold_3d', label: '3D Gold', sample: 'A', bg: 'bg-gradient-to-br from-amber-500 to-yellow-600 text-white font-black' },
                            { id: 'neon_cyan', label: 'Neon Cyan', sample: 'A', bg: 'bg-slate-950 text-cyan-400 font-bold' },
                            { id: 'crimson', label: 'Crimson', sample: 'A', bg: 'bg-gradient-to-br from-rose-600 to-red-500 text-white font-bold' },
                            { id: 'emerald', label: 'Emerald', sample: 'A', bg: 'bg-gradient-to-br from-emerald-600 to-teal-500 text-white font-bold' },
                            { id: 'stencil', label: 'Stencil Outline', sample: 'A', bg: 'bg-white border-2 border-[#185ABD] text-[#185ABD] font-black' },
                            { id: 'classic_serif', label: 'Classic Serif', sample: 'A', bg: 'bg-slate-100 text-slate-800 font-serif font-bold italic' },
                            { id: 'purple_glow', label: 'Purple Pop', sample: 'A', bg: 'bg-gradient-to-br from-purple-600 to-pink-500 text-white font-bold' },
                          ].map((st) => (
                            <button
                              key={st.id}
                              onMouseEnter={() => onPreviewWordArt?.(st.id)}
                              onMouseLeave={() => onRevertPreview?.()}
                              onClick={() => {
                                onInsertWordArt?.(st.id);
                                closeAllMenus();
                              }}
                              className={`h-11 rounded-md border border-slate-200 hover:scale-110 hover:shadow-lg transition flex items-center justify-center text-lg cursor-pointer ${st.bg}`}
                              title={st.label}
                            >
                              {st.sample}
                            </button>
                          ))}
                        </div>
                        <div className="mt-2 pt-1.5 border-t border-slate-100 text-[10px] text-slate-500 text-center">
                          Hover to live preview • Click to apply to selected text or insert
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
                  Text
                </span>
              </div>

              {/* GROUP 11: SYMBOLS (Equation + Symbol ⌵) */}
              <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] px-2 shrink-0 relative">
                <div className="flex items-center gap-1">
                  {/* Equation Button */}
                  <button
                    onClick={() => setIsEquationModalOpen(true)}
                    className="flex flex-col items-center justify-center min-w-[50px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border border-transparent transition cursor-pointer group text-slate-700"
                    title="Insert Mathematical Equation"
                  >
                    <EquationIcon />
                    <span className="text-[10.5px] leading-tight text-center mt-0.5 font-sans group-hover:text-[#185ABD]">
                      Equation
                    </span>
                  </button>

                  {/* Symbol Button & Quick Dropdown */}
                  <div className="relative">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleMenu('symbol');
                      }}
                      className={`flex flex-col items-center justify-center min-w-[50px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border transition cursor-pointer group text-slate-700 ${
                        showSymbolMenu ? 'bg-slate-100 border-slate-300 ring-1 ring-blue-300' : 'border-transparent'
                      }`}
                      title="Insert Special Characters and Symbols"
                    >
                      <SymbolOmegaIcon />
                      <span className="text-[10.5px] leading-tight text-center mt-0.5 font-sans flex items-center justify-center gap-0.5 group-hover:text-[#185ABD]">
                        <span>Symbol</span>
                        <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                      </span>
                    </button>

                    {showSymbolMenu && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute top-14 left-0 bg-white border border-slate-300 rounded shadow-2xl p-2.5 z-50 w-60 animate-in fade-in duration-100 text-slate-800 text-xs"
                      >
                        <span className="text-[10px] font-semibold text-slate-400 block mb-1.5 uppercase">
                          Quick Symbols:
                        </span>
                        <div className="grid grid-cols-6 gap-1 mb-2">
                          {INSERT_QUICK_SYMBOLS.map((sym) => (
                            <button
                              key={sym}
                              onClick={() => {
                                if (onInsertHtml) onInsertHtml(sym);
                                else onExecuteCommand('insertText', sym);
                                closeAllMenus();
                              }}
                              className="w-8 h-8 rounded border border-slate-200 hover:border-[#185ABD] hover:bg-blue-50 font-serif text-base flex items-center justify-center transition cursor-pointer"
                              title={`Insert ${sym}`}
                            >
                              {sym}
                            </button>
                          ))}
                        </div>
                        <div className="pt-1.5 border-t border-slate-100">
                          <button
                            onClick={() => {
                              closeAllMenus();
                              setIsSymbolModalOpen(true);
                            }}
                            className="w-full text-center py-1 font-semibold text-[#185ABD] hover:bg-blue-50 rounded transition"
                          >
                            More Symbols Character Map...
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
                  Symbols
                </span>
              </div>

              {/* GROUP 11: EMOJIS */}
              <div className="flex flex-col items-center justify-between h-full px-2 shrink-0 relative">
                <div className="relative">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleMenu('emoji');
                    }}
                    className={`flex flex-col items-center justify-center min-w-[50px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border transition cursor-pointer group text-slate-700 ${
                      showEmojiPicker ? 'bg-slate-100 border-slate-300 ring-1 ring-blue-300' : 'border-transparent'
                    }`}
                    title="Insert Emojis"
                  >
                    <EmojiFaceIcon />
                    <span className="text-[10.5px] leading-tight text-center mt-0.5 font-sans flex items-center justify-center gap-0.5 group-hover:text-[#185ABD]">
                      <span>Emoji</span>
                      <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                    </span>
                  </button>

                  {/* Rich Categorized Emoji Popover */}
                  <EmojiPopover
                    isOpen={showEmojiPicker}
                    onClose={() => closeAllMenus()}
                    onInsertEmoji={(emojiChar) => {
                      if (onInsertHtml) onInsertHtml(emojiChar);
                      else onExecuteCommand('insertText', emojiChar);
                    }}
                  />
                </div>
                <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
                  Emojis
                </span>
              </div>
            </div>
          )}

          {/* ================= LAYOUT TAB (EXACT MS WORD 365 REPLICA) ================= */}
          {activeTab === 'layout' && (
            <div className="flex items-center gap-2 h-full">
              {/* GROUP 1: PAGE SETUP (SCREENSHOT 1) */}
              <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] pr-2.5 shrink-0 relative">
                <div className="flex items-center gap-1 h-[68px]">
                  {/* Margins Dropdown Button */}
                  <div className="relative">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleMenu('layoutMargins');
                      }}
                      className={`flex flex-col items-center justify-center min-w-[50px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border transition cursor-pointer group text-slate-700 ${
                        showMarginsMenu ? 'bg-slate-100 border-slate-300 ring-1 ring-blue-300' : 'border-transparent'
                      }`}
                      title="Adjust Page Margins"
                    >
                      <MarginsRibbonIcon />
                      <span className="text-[10.5px] leading-tight text-center mt-0.5 font-sans flex items-center justify-center gap-0.5 group-hover:text-[#185ABD]">
                        <span>Margins</span>
                        <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                      </span>
                    </button>

                    {/* Margins Dropdown */}
                    {showMarginsMenu && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute top-16 left-0 bg-white border border-slate-300 rounded shadow-2xl p-2 z-50 w-72 text-slate-800 text-xs animate-in fade-in duration-100"
                      >
                        <span className="text-[10px] font-semibold text-slate-400 px-2 py-1 block">
                          Margin Presets
                        </span>

                        {/* Normal Margin */}
                        <button
                          onClick={() => {
                            setMargins({ top: 1, bottom: 1, left: 1, right: 1 });
                            closeAllMenus();
                          }}
                          className={`w-full text-left px-2 py-1.5 hover:bg-slate-100 rounded flex items-center justify-between ${
                            metadata.margins.top === 1 && metadata.margins.left === 1 ? 'bg-blue-50 text-[#185ABD]' : ''
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <div className="w-6 h-7 border border-slate-400 bg-white shadow-xs p-0.5 flex flex-col justify-between">
                              <div className="w-full h-0.5 bg-blue-300" />
                              <div className="w-full h-0.5 bg-blue-300" />
                            </div>
                            <div>
                              <span className="font-semibold block text-xs">Normal</span>
                              <span className="text-[10px] text-slate-500 block">Top: 1" · Bottom: 1" · Left: 1" · Right: 1"</span>
                            </div>
                          </div>
                          {metadata.margins.top === 1 && metadata.margins.left === 1 && (
                            <Check className="w-4 h-4 text-[#185ABD]" />
                          )}
                        </button>

                        {/* Narrow Margin */}
                        <button
                          onClick={() => {
                            setMargins({ top: 0.5, bottom: 0.5, left: 0.5, right: 0.5 });
                            closeAllMenus();
                          }}
                          className={`w-full text-left px-2 py-1.5 hover:bg-slate-100 rounded flex items-center justify-between ${
                            metadata.margins.top === 0.5 && metadata.margins.left === 0.5 ? 'bg-blue-50 text-[#185ABD]' : ''
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <div className="w-6 h-7 border border-slate-400 bg-white shadow-xs p-0.5 flex flex-col justify-between">
                              <div className="w-full h-0.5 bg-blue-400" />
                              <div className="w-full h-0.5 bg-blue-400" />
                            </div>
                            <div>
                              <span className="font-semibold block text-xs">Narrow</span>
                              <span className="text-[10px] text-slate-500 block">Top: 0.5" · Bottom: 0.5" · Left: 0.5" · Right: 0.5"</span>
                            </div>
                          </div>
                          {metadata.margins.top === 0.5 && metadata.margins.left === 0.5 && (
                            <Check className="w-4 h-4 text-[#185ABD]" />
                          )}
                        </button>

                        {/* Moderate Margin */}
                        <button
                          onClick={() => {
                            setMargins({ top: 1, bottom: 1, left: 0.75, right: 0.75 });
                            closeAllMenus();
                          }}
                          className={`w-full text-left px-2 py-1.5 hover:bg-slate-100 rounded flex items-center justify-between ${
                            metadata.margins.top === 1 && metadata.margins.left === 0.75 ? 'bg-blue-50 text-[#185ABD]' : ''
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <div className="w-6 h-7 border border-slate-400 bg-white shadow-xs p-0.5 flex flex-col justify-between">
                              <div className="w-full h-0.5 bg-slate-300" />
                              <div className="w-full h-0.5 bg-slate-300" />
                            </div>
                            <div>
                              <span className="font-semibold block text-xs">Moderate</span>
                              <span className="text-[10px] text-slate-500 block">Top: 1" · Bottom: 1" · Left: 0.75" · Right: 0.75"</span>
                            </div>
                          </div>
                          {metadata.margins.top === 1 && metadata.margins.left === 0.75 && (
                            <Check className="w-4 h-4 text-[#185ABD]" />
                          )}
                        </button>

                        {/* Wide Margin */}
                        <button
                          onClick={() => {
                            setMargins({ top: 1, bottom: 1, left: 1.5, right: 1.5 });
                            closeAllMenus();
                          }}
                          className={`w-full text-left px-2 py-1.5 hover:bg-slate-100 rounded flex items-center justify-between ${
                            metadata.margins.top === 1 && metadata.margins.left === 1.5 ? 'bg-blue-50 text-[#185ABD]' : ''
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <div className="w-6 h-7 border border-slate-400 bg-white shadow-xs p-0.5 flex flex-col justify-between">
                              <div className="w-full h-0.5 bg-slate-300" />
                              <div className="w-full h-0.5 bg-slate-300" />
                            </div>
                            <div>
                              <span className="font-semibold block text-xs">Wide</span>
                              <span className="text-[10px] text-slate-500 block">Top: 1" · Bottom: 1" · Left: 1.5" · Right: 1.5"</span>
                            </div>
                          </div>
                          {metadata.margins.top === 1 && metadata.margins.left === 1.5 && (
                            <Check className="w-4 h-4 text-[#185ABD]" />
                          )}
                        </button>

                        <div className="border-t border-slate-200 mt-1 pt-1">
                          <button
                            onClick={() => {
                              closeAllMenus();
                              setPageSetupDialogOpen(true);
                            }}
                            className="w-full text-left px-2 py-1.5 hover:bg-blue-50 text-[#185ABD] font-semibold rounded text-xs transition"
                          >
                            Custom Margins...
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Orientation Dropdown Button */}
                  <div className="relative">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleMenu('layoutOrientation');
                      }}
                      className={`flex flex-col items-center justify-center min-w-[50px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border transition cursor-pointer group text-slate-700 ${
                        showOrientationMenu ? 'bg-slate-100 border-slate-300 ring-1 ring-blue-300' : 'border-transparent'
                      }`}
                      title="Switch Page Orientation"
                    >
                      <OrientationRibbonIcon />
                      <span className="text-[10.5px] leading-tight text-center mt-0.5 font-sans flex items-center justify-center gap-0.5 group-hover:text-[#185ABD]">
                        <span>Orientation</span>
                        <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                      </span>
                    </button>

                    {/* Orientation Dropdown */}
                    {showOrientationMenu && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute top-16 left-0 bg-white border border-slate-300 rounded shadow-2xl p-1.5 z-50 w-44 text-slate-800 text-xs animate-in fade-in duration-100"
                      >
                        <button
                          onClick={() => {
                            setOrientation('portrait');
                            closeAllMenus();
                          }}
                          className={`w-full text-left px-2.5 py-2 hover:bg-slate-100 rounded flex items-center justify-between ${
                            metadata.orientation === 'portrait' ? 'bg-blue-50 text-[#185ABD] font-semibold' : ''
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <div className="w-4 h-6 border border-slate-500 bg-white rounded-xs shadow-2xs" />
                            <span>Portrait</span>
                          </div>
                          {metadata.orientation === 'portrait' && <Check className="w-4 h-4 text-[#185ABD]" />}
                        </button>

                        <button
                          onClick={() => {
                            setOrientation('landscape');
                            closeAllMenus();
                          }}
                          className={`w-full text-left px-2.5 py-2 hover:bg-slate-100 rounded flex items-center justify-between ${
                            metadata.orientation === 'landscape' ? 'bg-blue-50 text-[#185ABD] font-semibold' : ''
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <div className="w-6 h-4 border border-slate-500 bg-white rounded-xs shadow-2xs" />
                            <span>Landscape</span>
                          </div>
                          {metadata.orientation === 'landscape' && <Check className="w-4 h-4 text-[#185ABD]" />}
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Size Dropdown Button */}
                  <div className="relative">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleMenu('layoutSize');
                      }}
                      className={`flex flex-col items-center justify-center min-w-[50px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border transition cursor-pointer group text-slate-700 ${
                        showSizeMenu ? 'bg-slate-100 border-slate-300 ring-1 ring-blue-300' : 'border-transparent'
                      }`}
                      title="Choose Paper Size"
                    >
                      <SizeRibbonIcon />
                      <span className="text-[10.5px] leading-tight text-center mt-0.5 font-sans flex items-center justify-center gap-0.5 group-hover:text-[#185ABD]">
                        <span>Size</span>
                        <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                      </span>
                    </button>

                    {/* Size Dropdown */}
                    {showSizeMenu && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute top-16 left-0 bg-white border border-slate-300 rounded shadow-2xl p-1.5 z-50 w-60 text-slate-800 text-xs animate-in fade-in duration-100"
                      >
                        <span className="text-[10px] font-semibold text-slate-400 px-2 py-1 block">Paper Sizes</span>
                        {[
                          { id: 'letter', name: 'Letter', dims: '8.5" × 11"' },
                          { id: 'legal', name: 'Legal', dims: '8.5" × 14"' },
                          { id: 'executive', name: 'Executive', dims: '7.25" × 10.5"' },
                          { id: 'a4', name: 'A4', dims: '8.27" × 11.69" (210×297 mm)' },
                          { id: 'a5', name: 'A5', dims: '5.83" × 8.27" (148×210 mm)' },
                          { id: 'a3', name: 'A3', dims: '11.69" × 16.54" (297×420 mm)' },
                          { id: 'b5', name: 'B5', dims: '7.17" × 10.12" (182×257 mm)' },
                        ].map((sz) => (
                          <button
                            key={sz.id}
                            onClick={() => {
                              setPageSize(sz.id as any);
                              closeAllMenus();
                            }}
                            className={`w-full text-left px-2 py-1.5 hover:bg-slate-100 rounded flex items-center justify-between ${
                              metadata.pageSize === sz.id ? 'bg-blue-50 text-[#185ABD] font-semibold' : ''
                            }`}
                          >
                            <div>
                              <span className="block text-xs">{sz.name}</span>
                              <span className="text-[10px] text-slate-400 block">{sz.dims}</span>
                            </div>
                            {metadata.pageSize === sz.id && <Check className="w-4 h-4 text-[#185ABD]" />}
                          </button>
                        ))}
                        <div className="border-t border-slate-200 mt-1 pt-1">
                          <button
                            onClick={() => {
                              closeAllMenus();
                              setPageSetupDialogOpen(true);
                            }}
                            className="w-full text-left px-2 py-1.5 hover:bg-blue-50 text-[#185ABD] font-semibold rounded text-xs transition"
                          >
                            More Paper Sizes...
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Columns Dropdown Button */}
                  <div className="relative">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleMenu('layoutColumns');
                      }}
                      className={`flex flex-col items-center justify-center min-w-[50px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border transition cursor-pointer group text-slate-700 ${
                        showColumnsMenu ? 'bg-slate-100 border-slate-300 ring-1 ring-blue-300' : 'border-transparent'
                      }`}
                      title="Split Document into Columns"
                    >
                      <ColumnsRibbonIcon />
                      <span className="text-[10.5px] leading-tight text-center mt-0.5 font-sans flex items-center justify-center gap-0.5 group-hover:text-[#185ABD]">
                        <span>Columns</span>
                        <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                      </span>
                    </button>

                    {/* Columns Dropdown */}
                    {showColumnsMenu && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute top-16 left-0 bg-white border border-slate-300 rounded shadow-2xl p-1.5 z-50 w-56 text-slate-800 text-xs animate-in fade-in duration-100"
                      >
                        {[
                          { count: 1, id: 'one', label: 'One', desc: 'Single continuous column' },
                          { count: 2, id: 'two', label: 'Two', desc: 'Two equal columns' },
                          { count: 3, id: 'three', label: 'Three', desc: 'Three equal columns' },
                          { count: 2, id: 'left', label: 'Left', desc: 'Narrow column on left' },
                          { count: 2, id: 'right', label: 'Right', desc: 'Narrow column on right' },
                        ].map((col) => {
                          const isCurrent =
                            (metadata.columns || 1) === col.count &&
                            (metadata.columnPreset ? metadata.columnPreset === col.id : (col.count === 1 && col.id === 'one') || (col.count === 2 && col.id === 'two') || (col.count === 3 && col.id === 'three'));
                          return (
                            <button
                              key={col.id}
                              onClick={() => {
                                setColumns(
                                  col.count,
                                  col.id === 'left' ? '0.35in' : col.id === 'right' ? '0.35in' : '0.5in',
                                  true,
                                  col.id as any
                                );
                                closeAllMenus();
                              }}
                              className={`w-full text-left px-2 py-1.5 hover:bg-slate-100 rounded flex items-center justify-between cursor-pointer ${
                                isCurrent ? 'bg-blue-50 text-[#185ABD] font-semibold' : ''
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                <div className="w-4 h-5 border border-slate-400 bg-white p-0.5 flex gap-0.5 justify-between shadow-2xs">
                                  {col.id === 'one' && <div className="w-full bg-slate-300 h-full" />}
                                  {col.id === 'two' && (
                                    <>
                                      <div className="flex-1 bg-slate-300 h-full" />
                                      <div className="flex-1 bg-slate-300 h-full" />
                                    </>
                                  )}
                                  {col.id === 'three' && (
                                    <>
                                      <div className="flex-1 bg-slate-300 h-full" />
                                      <div className="flex-1 bg-slate-300 h-full" />
                                      <div className="flex-1 bg-slate-300 h-full" />
                                    </>
                                  )}
                                  {col.id === 'left' && (
                                    <>
                                      <div className="w-1 bg-slate-300 h-full" />
                                      <div className="flex-1 bg-slate-300 h-full" />
                                    </>
                                  )}
                                  {col.id === 'right' && (
                                    <>
                                      <div className="flex-1 bg-slate-300 h-full" />
                                      <div className="w-1 bg-slate-300 h-full" />
                                    </>
                                  )}
                                </div>
                                <div>
                                  <span className="block text-xs">{col.label}</span>
                                  <span className="text-[10px] text-slate-400 block">{col.desc}</span>
                                </div>
                              </div>
                              {isCurrent && <Check className="w-4 h-4 text-[#185ABD]" />}
                            </button>
                          );
                        })}

                        <div className="border-t border-slate-200 mt-1 pt-1">
                          <button
                            onClick={() => {
                              closeAllMenus();
                              setColumnsDialogOpen(true);
                            }}
                            className="w-full text-left px-2 py-1.5 hover:bg-blue-50 text-[#185ABD] font-semibold rounded text-xs transition cursor-pointer"
                          >
                            More Columns...
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Breaks Dropdown */}
                  <div className="relative">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleMenu('layoutBreaks');
                      }}
                      className={`flex flex-col items-center justify-center min-w-[48px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border transition cursor-pointer group text-slate-700 ${
                        showBreaksMenu ? 'bg-slate-100 border-slate-300 ring-1 ring-blue-300' : 'border-transparent'
                      }`}
                      title="Insert Page and Section Breaks"
                    >
                      <BreaksRibbonIcon />
                      <span className="text-[10.5px] leading-tight text-center mt-0.5 font-sans flex items-center justify-center gap-0.5 group-hover:text-[#185ABD]">
                        <span>Breaks</span>
                        <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                      </span>
                    </button>

                    {showBreaksMenu && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute top-16 left-0 bg-white border border-slate-300 rounded shadow-2xl p-1.5 z-50 w-56 text-slate-800 text-xs animate-in fade-in duration-100"
                      >
                        <span className="text-[10px] font-semibold text-slate-400 px-2 py-0.5 block">Page Breaks</span>
                        <button
                          onClick={() => {
                            closeAllMenus();
                            if (onPageBreak) onPageBreak('dotted');
                            else onInsertBlankPage?.();
                          }}
                          className="w-full text-left px-2 py-1.5 hover:bg-slate-100 rounded flex items-center gap-2 cursor-pointer"
                        >
                          <FileText className="w-3.5 h-3.5 text-blue-600" />
                          <div>
                            <span className="block font-medium">Page Break</span>
                            <span className="text-[10px] text-slate-400 block">Mark the point where one page ends and next begins</span>
                          </div>
                        </button>
                        <button
                          onClick={() => {
                            closeAllMenus();
                            if (onPageBreak) onPageBreak('solid');
                            else onInsertBlankPage?.();
                          }}
                          className="w-full text-left px-2 py-1.5 hover:bg-slate-100 rounded flex items-center gap-2 border-t border-slate-100 mt-1 pt-1 cursor-pointer"
                        >
                          <FileText className="w-3.5 h-3.5 text-slate-600" />
                          <div>
                            <span className="block font-medium">Solid Page Break</span>
                            <span className="text-[10px] text-slate-400 block">Insert clean solid page divider</span>
                          </div>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Page Borders Button & Comprehensive Options Panel */}
                  <div className="relative">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleMenu('layoutPageBorders');
                      }}
                      className={`flex flex-col items-center justify-center min-w-[52px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border transition cursor-pointer group text-slate-700 ${
                        showPageBordersMenu ? 'bg-slate-100 border-slate-300 ring-1 ring-blue-300' : 'border-transparent'
                      }`}
                      title="Page Borders: Add, customize, or remove borders around pages in your document"
                    >
                      <PageBordersRibbonIcon />
                      <span className="text-[10.5px] leading-tight text-center mt-0.5 font-sans flex items-center justify-center gap-0.5 group-hover:text-[#185ABD]">
                        <span>Page<br />Borders</span>
                      </span>
                    </button>

                    {showPageBordersMenu && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute top-16 left-0 bg-white border border-slate-300 rounded-lg shadow-2xl p-3.5 z-50 w-[420px] text-slate-800 text-xs animate-in fade-in duration-100"
                      >
                        {/* Titlebar */}
                        <div className="flex items-center justify-between pb-2 border-b border-slate-200 mb-2.5">
                          <div className="flex items-center gap-1.5 font-semibold text-slate-800 text-sm">
                            <PageBordersRibbonIcon />
                            <span>Borders and Shading - Page Border</span>
                          </div>
                          <span className="text-[10px] text-slate-400 font-mono">Word 365 Page Setup</span>
                        </div>

                        {/* Top Row: Presets & Preview */}
                        <div className="grid grid-cols-12 gap-3 mb-3">
                          {/* Left Column: Setting Presets */}
                          <div className="col-span-4 flex flex-col gap-1 border-r border-slate-200 pr-2.5">
                            <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-0.5">
                              Setting Presets
                            </span>
                            {[
                              { id: 'none', label: 'None', desc: 'No border', enabled: false },
                              { id: 'box', label: 'Box', desc: 'Standard 4 sides', enabled: true },
                              { id: 'shadow', label: 'Shadow', desc: 'Right & bottom shadow', enabled: true },
                              { id: '3d', label: '3-D', desc: 'Deep bevel inset', enabled: true },
                              { id: 'custom', label: 'Custom', desc: 'Individual edges', enabled: true },
                              { id: 'art', label: 'Art', desc: 'Decorative frame', enabled: true },
                            ].map((preset) => {
                              const currentBorder = metadata.pageBorder;
                              const isCurrent =
                                preset.id === 'none'
                                  ? !currentBorder?.enabled || currentBorder.style === 'none'
                                  : Boolean(currentBorder?.enabled && currentBorder.style === preset.id);

                              return (
                                <button
                                  key={preset.id}
                                  onClick={() => {
                                    if (preset.id === 'none') {
                                      setPageBorder({ enabled: false, style: 'none' });
                                    } else {
                                      setPageBorder({
                                        enabled: true,
                                        style: preset.id as any,
                                        edges: { top: true, bottom: true, left: true, right: true },
                                        ...(preset.id === 'art' && { artStyle: 'gold_frame' }),
                                      });
                                    }
                                  }}
                                  className={`w-full text-left px-2 py-1 rounded text-xs transition cursor-pointer border flex flex-col ${
                                    isCurrent
                                      ? 'bg-blue-50 border-[#185ABD] text-[#185ABD] font-semibold'
                                      : 'border-transparent hover:bg-slate-100 text-slate-700'
                                  }`}
                                >
                                  <span>{preset.label}</span>
                                  <span className="text-[9px] text-slate-400 font-normal">{preset.desc}</span>
                                </button>
                              );
                            })}
                          </div>

                          {/* Middle & Right: Style, Width, Color, and Interactive Edge Preview */}
                          <div className="col-span-8 space-y-2.5">
                            {/* Line Style Selector */}
                            <div>
                              <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                                Line Style
                              </span>
                              <div className="grid grid-cols-2 gap-1 max-h-24 overflow-y-auto pr-1">
                                {[
                                  { id: 'solid', label: 'Solid', borderStyle: 'solid' },
                                  { id: 'dashed', label: 'Dashed', borderStyle: 'dashed' },
                                  { id: 'dotted', label: 'Dotted', borderStyle: 'dotted' },
                                  { id: 'double', label: 'Double', borderStyle: 'double' },
                                  { id: 'triple', label: 'Triple', borderStyle: 'double' },
                                  { id: 'groove', label: 'Groove', borderStyle: 'groove' },
                                  { id: 'ridge', label: 'Ridge', borderStyle: 'ridge' },
                                  { id: 'inset', label: 'Inset', borderStyle: 'inset' },
                                ].map((ls) => {
                                  const isSel = (metadata.pageBorder?.lineStyle || 'solid') === ls.id;
                                  return (
                                    <button
                                      key={ls.id}
                                      onClick={() => setPageBorder({ enabled: true, lineStyle: ls.id as any })}
                                      className={`flex items-center justify-between px-2 py-1 border rounded text-[11px] transition cursor-pointer ${
                                        isSel
                                          ? 'bg-blue-50 border-[#185ABD] text-[#185ABD] font-semibold'
                                          : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                                      }`}
                                    >
                                      <span>{ls.label}</span>
                                      <div
                                        className="w-10 h-0"
                                        style={{ borderTop: `2px ${ls.borderStyle} ${metadata.pageBorder?.color || '#000000'}` }}
                                      />
                                    </button>
                                  );
                                })}
                              </div>
                            </div>

                            {/* Width and Color row */}
                            <div className="grid grid-cols-2 gap-2">
                              {/* Border Width */}
                              <div>
                                <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                                  Width: {metadata.pageBorder?.widthPt || 1.5} pt
                                </span>
                                <select
                                  value={metadata.pageBorder?.widthPt || 1.5}
                                  onChange={(e) => setPageBorder({ enabled: true, widthPt: parseFloat(e.target.value) })}
                                  className="w-full px-2 py-1 border border-slate-300 rounded text-xs outline-none bg-white focus:border-[#185ABD]"
                                >
                                  {[0.5, 1, 1.5, 2.25, 3, 4.5, 6].map((w) => (
                                    <option key={w} value={w}>{w} pt</option>
                                  ))}
                                </select>
                              </div>

                              {/* Border Color */}
                              <div>
                                <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                                  Color
                                </span>
                                <div className="flex items-center gap-1.5">
                                  <input
                                    type="color"
                                    value={metadata.pageBorder?.color || '#000000'}
                                    onChange={(e) => setPageBorder({ enabled: true, color: e.target.value })}
                                    className="w-7 h-7 p-0.5 border border-slate-300 rounded cursor-pointer bg-white"
                                    title="Pick Custom Color"
                                  />
                                  <div className="flex gap-1">
                                    {['#000000', '#185ABD', '#C00000', '#2E7D32', '#7030A0', '#D97706'].map((c) => (
                                      <button
                                        key={c}
                                        onClick={() => setPageBorder({ enabled: true, color: c })}
                                        className="w-4 h-6 rounded-xs border border-slate-300 hover:scale-110 transition"
                                        style={{ backgroundColor: c }}
                                        title={c}
                                      />
                                    ))}
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Interactive Edge Toggles with Mini Page Preview */}
                            <div>
                              <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                                Preview & Edge Toggles (Click to toggle edge)
                              </span>
                              <div className="flex items-center gap-3 bg-slate-50 p-2 rounded border border-slate-200">
                                {/* Diagram Page */}
                                <div className="relative w-16 h-20 bg-white border border-slate-300 shadow-xs flex items-center justify-center p-1 shrink-0">
                                  {/* Top Edge indicator */}
                                  <button
                                    onClick={() => {
                                      const cur = metadata.pageBorder?.edges?.top ?? true;
                                      setPageBorder({
                                        enabled: true,
                                        edges: { ...(metadata.pageBorder?.edges || { top: true, bottom: true, left: true, right: true }), top: !cur },
                                      });
                                    }}
                                    className={`absolute top-0 left-0 right-0 h-1.5 transition cursor-pointer ${
                                      (metadata.pageBorder?.edges?.top ?? true) ? 'bg-[#185ABD]' : 'bg-slate-200 hover:bg-slate-300'
                                    }`}
                                    title="Toggle Top Border"
                                  />
                                  {/* Bottom Edge indicator */}
                                  <button
                                    onClick={() => {
                                      const cur = metadata.pageBorder?.edges?.bottom ?? true;
                                      setPageBorder({
                                        enabled: true,
                                        edges: { ...(metadata.pageBorder?.edges || { top: true, bottom: true, left: true, right: true }), bottom: !cur },
                                      });
                                    }}
                                    className={`absolute bottom-0 left-0 right-0 h-1.5 transition cursor-pointer ${
                                      (metadata.pageBorder?.edges?.bottom ?? true) ? 'bg-[#185ABD]' : 'bg-slate-200 hover:bg-slate-300'
                                    }`}
                                    title="Toggle Bottom Border"
                                  />
                                  {/* Left Edge indicator */}
                                  <button
                                    onClick={() => {
                                      const cur = metadata.pageBorder?.edges?.left ?? true;
                                      setPageBorder({
                                        enabled: true,
                                        edges: { ...(metadata.pageBorder?.edges || { top: true, bottom: true, left: true, right: true }), left: !cur },
                                      });
                                    }}
                                    className={`absolute top-0 bottom-0 left-0 w-1.5 transition cursor-pointer ${
                                      (metadata.pageBorder?.edges?.left ?? true) ? 'bg-[#185ABD]' : 'bg-slate-200 hover:bg-slate-300'
                                    }`}
                                    title="Toggle Left Border"
                                  />
                                  {/* Right Edge indicator */}
                                  <button
                                    onClick={() => {
                                      const cur = metadata.pageBorder?.edges?.right ?? true;
                                      setPageBorder({
                                        enabled: true,
                                        edges: { ...(metadata.pageBorder?.edges || { top: true, bottom: true, left: true, right: true }), right: !cur },
                                      });
                                    }}
                                    className={`absolute top-0 bottom-0 right-0 w-1.5 transition cursor-pointer ${
                                      (metadata.pageBorder?.edges?.right ?? true) ? 'bg-[#185ABD]' : 'bg-slate-200 hover:bg-slate-300'
                                    }`}
                                    title="Toggle Right Border"
                                  />
                                  <span className="text-[8px] text-slate-300 select-none">PAGE</span>
                                </div>

                                {/* Buttons for explicit edge toggling */}
                                <div className="grid grid-cols-2 gap-1 flex-1">
                                  {(['top', 'bottom', 'left', 'right'] as const).map((edge) => {
                                    const active = metadata.pageBorder?.edges?.[edge] ?? true;
                                    return (
                                      <button
                                        key={edge}
                                        onClick={() => {
                                          setPageBorder({
                                            enabled: true,
                                            edges: {
                                              ...(metadata.pageBorder?.edges || { top: true, bottom: true, left: true, right: true }),
                                              [edge]: !active,
                                            },
                                          });
                                        }}
                                        className={`px-2 py-1 rounded text-[11px] border capitalize flex items-center justify-between cursor-pointer transition ${
                                          active
                                            ? 'bg-blue-50 border-[#185ABD] text-[#185ABD] font-semibold'
                                            : 'bg-white border-slate-300 text-slate-500 hover:bg-slate-100'
                                        }`}
                                      >
                                        <span>{edge}</span>
                                        {active ? <Check className="w-3 h-3 text-[#185ABD]" /> : <span className="text-[9px] text-slate-400">Off</span>}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Margin distance and Apply To row */}
                        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200 mb-3">
                          <div>
                            <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                              Distance from Margin
                            </span>
                            <div className="flex gap-1">
                              {[12, 18, 24, 31].map((dist) => (
                                <button
                                  key={dist}
                                  onClick={() => setPageBorder({ enabled: true, distancePt: dist })}
                                  className={`flex-1 py-1 text-center rounded border text-[11px] transition cursor-pointer ${
                                    (metadata.pageBorder?.distancePt || 18) === dist
                                      ? 'bg-blue-50 border-[#185ABD] text-[#185ABD] font-semibold'
                                      : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                                  }`}
                                >
                                  {dist} pt
                                </button>
                              ))}
                            </div>
                          </div>

                          <div>
                            <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                              Apply To
                            </span>
                            <select
                              value={metadata.pageBorder?.applyTo || 'all_pages'}
                              onChange={(e) => setPageBorder({ enabled: true, applyTo: e.target.value as any })}
                              className="w-full px-2 py-1 border border-slate-300 rounded text-xs outline-none bg-white focus:border-[#185ABD]"
                            >
                              <option value="all_pages">Whole document</option>
                              <option value="first_page">This section - First page only</option>
                              <option value="except_first">This section - All except first page</option>
                            </select>
                          </div>
                        </div>

                        {/* Art Styles (if Art preset selected) */}
                        {metadata.pageBorder?.style === 'art' && (
                          <div className="mb-3 p-2 bg-amber-50/70 border border-amber-200/80 rounded">
                            <span className="text-[10px] font-semibold text-amber-800 uppercase tracking-wider block mb-1">
                              Art Frame Pattern
                            </span>
                            <div className="grid grid-cols-3 gap-1">
                              {[
                                { id: 'gold_frame', label: 'Gold Frame' },
                                { id: 'stars', label: 'Stars' },
                                { id: 'classic_certificate', label: 'Certificate' },
                                { id: 'modern_ribbon', label: 'Modern Ribbon' },
                                { id: 'deco_lines', label: 'Deco Lines' },
                                { id: 'vintage_filigree', label: 'Filigree' },
                              ].map((art) => (
                                <button
                                  key={art.id}
                                  onClick={() => setPageBorder({ enabled: true, style: 'art', artStyle: art.id as any })}
                                  className={`px-1.5 py-1 text-center rounded text-[11px] border transition cursor-pointer ${
                                    (metadata.pageBorder?.artStyle || 'gold_frame') === art.id
                                      ? 'bg-amber-100 border-amber-600 text-amber-900 font-semibold'
                                      : 'border-amber-200/60 bg-white hover:bg-amber-50 text-slate-700'
                                  }`}
                                >
                                  {art.label}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Action Buttons */}
                        <div className="flex items-center justify-between pt-2 border-t border-slate-200">
                          <button
                            onClick={() => {
                              setPageBorder({ enabled: false, style: 'none' });
                              closeAllMenus();
                            }}
                            className="px-3 py-1.5 border border-slate-300 text-slate-700 hover:bg-slate-100 rounded text-xs transition cursor-pointer"
                          >
                            Remove Borders
                          </button>
                          <button
                            onClick={() => {
                              if (!metadata.pageBorder?.enabled) {
                                setPageBorder({ enabled: true, style: 'box' });
                              }
                              closeAllMenus();
                            }}
                            className="px-4 py-1.5 bg-[#185ABD] hover:bg-[#104A9B] text-white font-medium rounded text-xs shadow-xs transition cursor-pointer"
                          >
                            Apply
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Group Footer Label + Corner Dialog Launcher */}
                <div className="w-full flex items-center justify-between px-0.5 text-[10px] text-slate-400 font-medium">
                  <span className="mx-auto">Page Setup</span>
                  <button
                    onClick={() => setPageSetupDialogOpen(true)}
                    className="p-0.5 hover:bg-slate-200 rounded text-slate-400 hover:text-slate-700 transition cursor-pointer"
                    title="Page Setup Dialog"
                  >
                    <ArrowUpRight className="w-2.5 h-2.5" />
                  </button>
                </div>
              </div>

              {/* GROUP 2: PARAGRAPH (SCREENSHOT 2) */}
              <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] pr-2.5 shrink-0 relative">
                <div className="flex items-center gap-3 h-[68px] px-1">
                  {/* Sub-column 1: Indent */}
                  <div className="flex flex-col gap-1">
                    <span className="text-[11px] font-medium text-slate-600 block pl-0.5">Indent</span>

                    {/* Left Indent Row */}
                    <div className="flex items-center gap-1.5 text-xs">
                      <div className="w-4 h-4 flex items-center justify-center">
                        <IndentLeftIcon />
                      </div>
                      <span className="text-[11px] text-slate-600 w-9">Left:</span>
                      <div className="flex items-center border border-slate-300 rounded bg-white px-1 py-0.5 shadow-2xs w-20 justify-between">
                        <span className="text-[11px] font-medium text-slate-800">
                          {metadata.leftIndent ? `${metadata.leftIndent}"` : '0"'}
                        </span>
                        <div className="flex flex-col -space-y-0.5">
                          <button
                            onClick={() => {
                              const next = Math.min(5, Math.round(((metadata.leftIndent ?? 0) + 0.1) * 10) / 10);
                              setParagraphIndent({ left: next });
                              onSetParagraphIndent?.('left', next);
                            }}
                            className="hover:text-blue-600 text-slate-400 p-0 text-[8px] leading-none"
                            title="Increase Left Indent by 0.1 inch"
                          >
                            ▲
                          </button>
                          <button
                            onClick={() => {
                              const next = Math.max(0, Math.round(((metadata.leftIndent ?? 0) - 0.1) * 10) / 10);
                              setParagraphIndent({ left: next });
                              onSetParagraphIndent?.('left', next);
                            }}
                            className="hover:text-blue-600 text-slate-400 p-0 text-[8px] leading-none"
                            title="Decrease Left Indent by 0.1 inch"
                          >
                            ▼
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Right Indent Row */}
                    <div className="flex items-center gap-1.5 text-xs">
                      <div className="w-4 h-4 flex items-center justify-center">
                        <IndentRightIcon />
                      </div>
                      <span className="text-[11px] text-slate-600 w-9">Right:</span>
                      <div className="flex items-center border border-slate-300 rounded bg-white px-1 py-0.5 shadow-2xs w-20 justify-between">
                        <span className="text-[11px] font-medium text-slate-800">
                          {metadata.rightIndent ? `${metadata.rightIndent}"` : '0"'}
                        </span>
                        <div className="flex flex-col -space-y-0.5">
                          <button
                            onClick={() => {
                              const next = Math.min(5, Math.round(((metadata.rightIndent ?? 0) + 0.1) * 10) / 10);
                              setParagraphIndent({ right: next });
                              onSetParagraphIndent?.('right', next);
                            }}
                            className="hover:text-blue-600 text-slate-400 p-0 text-[8px] leading-none"
                            title="Increase Right Indent by 0.1 inch"
                          >
                            ▲
                          </button>
                          <button
                            onClick={() => {
                              const next = Math.max(0, Math.round(((metadata.rightIndent ?? 0) - 0.1) * 10) / 10);
                              setParagraphIndent({ right: next });
                              onSetParagraphIndent?.('right', next);
                            }}
                            className="hover:text-blue-600 text-slate-400 p-0 text-[8px] leading-none"
                            title="Decrease Right Indent by 0.1 inch"
                          >
                            ▼
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Sub-column 2: Spacing */}
                  <div className="flex flex-col gap-1">
                    <span className="text-[11px] font-medium text-slate-600 block pl-0.5">Spacing</span>

                    {/* Before Spacing Row */}
                    <div className="flex items-center gap-1.5 text-xs">
                      <div className="w-4 h-4 flex items-center justify-center">
                        <SpacingBeforeIcon />
                      </div>
                      <span className="text-[11px] text-slate-600 w-11">Before:</span>
                      <div className="flex items-center border border-slate-300 rounded bg-white px-1 py-0.5 shadow-2xs w-20 justify-between">
                        <span className="text-[11px] font-medium text-slate-800">
                          {metadata.spacingBefore ? `${metadata.spacingBefore} pt` : '0 pt'}
                        </span>
                        <div className="flex flex-col -space-y-0.5">
                          <button
                            onClick={() => {
                              const next = Math.min(72, (metadata.spacingBefore ?? 0) + 6);
                              setParagraphSpacing({ before: next });
                              onSetParagraphSpacing?.('before', next);
                            }}
                            className="hover:text-blue-600 text-slate-400 p-0 text-[8px] leading-none"
                            title="Increase Paragraph Spacing Before by 6 pt"
                          >
                            ▲
                          </button>
                          <button
                            onClick={() => {
                              const next = Math.max(0, (metadata.spacingBefore ?? 0) - 6);
                              setParagraphSpacing({ before: next });
                              onSetParagraphSpacing?.('before', next);
                            }}
                            className="hover:text-blue-600 text-slate-400 p-0 text-[8px] leading-none"
                            title="Decrease Paragraph Spacing Before by 6 pt"
                          >
                            ▼
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* After Spacing Row */}
                    <div className="flex items-center gap-1.5 text-xs">
                      <div className="w-4 h-4 flex items-center justify-center">
                        <SpacingAfterIcon />
                      </div>
                      <span className="text-[11px] text-slate-600 w-11">After:</span>
                      <div className="flex items-center border border-slate-300 rounded bg-white px-1 py-0.5 shadow-2xs w-20 justify-between">
                        <span className="text-[11px] font-medium text-slate-800">
                          {metadata.spacingAfter !== undefined ? `${metadata.spacingAfter} pt` : '8 pt'}
                        </span>
                        <div className="flex flex-col -space-y-0.5">
                          <button
                            onClick={() => {
                              const next = Math.min(72, (metadata.spacingAfter ?? 8) + 6);
                              setParagraphSpacing({ after: next });
                              onSetParagraphSpacing?.('after', next);
                            }}
                            className="hover:text-blue-600 text-slate-400 p-0 text-[8px] leading-none"
                            title="Increase Paragraph Spacing After by 6 pt"
                          >
                            ▲
                          </button>
                          <button
                            onClick={() => {
                              const next = Math.max(0, (metadata.spacingAfter ?? 8) - 6);
                              setParagraphSpacing({ after: next });
                              onSetParagraphSpacing?.('after', next);
                            }}
                            className="hover:text-blue-600 text-slate-400 p-0 text-[8px] leading-none"
                            title="Decrease Paragraph Spacing After by 6 pt"
                          >
                            ▼
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Group Footer Label + Corner Dialog Launcher */}
                <div className="w-full flex items-center justify-between px-0.5 text-[10px] text-slate-400 font-medium">
                  <span className="mx-auto">Paragraph</span>
                  <button
                    onClick={() => setParagraphDialogOpen(true)}
                    className="p-0.5 hover:bg-slate-200 rounded text-slate-400 hover:text-slate-700 transition cursor-pointer"
                    title="Paragraph Dialog (Indents & Spacing)"
                  >
                    <ArrowUpRight className="w-2.5 h-2.5" />
                  </button>
                </div>
              </div>

              {/* GROUP 3: ARRANGE (SCREENSHOT 3) */}
              <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] pr-2.5 shrink-0 relative">
                <div className="flex items-center gap-1.5 h-[68px]">
                  {/* Selection Pane Large Button (Screenshot 3) */}
                  <button
                    onClick={() => {
                      closeAllMenus();
                      toggleSelectionPane();
                    }}
                    className={`flex flex-col items-center justify-center min-w-[54px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border transition cursor-pointer group text-slate-700 ${
                      isSelectionPaneOpen ? 'bg-blue-50 border-blue-400 ring-1 ring-blue-300' : 'border-transparent'
                    }`}
                    title="Toggle Selection Pane"
                  >
                    <SelectionPaneRibbonIcon />
                    <span className="text-[10px] leading-tight text-center mt-0.5 font-sans group-hover:text-[#185ABD]">
                      Selection<br />Pane
                    </span>
                  </button>

                  {/* Stack 1: Align, Group, Rotate (Screenshot 3) */}
                  <div className="flex flex-col justify-center gap-0.5">
                    {/* Align Dropdown */}
                    <div className="relative">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleMenu('layoutAlign');
                        }}
                        className={`flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] transition hover:bg-slate-200 text-slate-700 ${
                          showAlignMenu ? 'bg-slate-200 font-semibold' : ''
                        }`}
                        title="Align Objects"
                      >
                        <AlignRibbonIcon />
                        <span>Align</span>
                        <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                      </button>

                      {showAlignMenu && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="absolute top-7 left-0 bg-white border border-slate-300 rounded shadow-2xl p-1.5 z-50 w-48 text-slate-800 text-xs animate-in fade-in duration-100"
                        >
                          <button
                            onClick={() => {
                              onAlignElement?.('left');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1 hover:bg-slate-100 rounded"
                          >
                            Align Left
                          </button>
                          <button
                            onClick={() => {
                              onAlignElement?.('center');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1 hover:bg-slate-100 rounded"
                          >
                            Align Center
                          </button>
                          <button
                            onClick={() => {
                              onAlignElement?.('right');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1 hover:bg-slate-100 rounded"
                          >
                            Align Right
                          </button>
                          <button
                            onClick={() => {
                              onAlignElement?.('justify');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1 hover:bg-slate-100 rounded"
                          >
                            Align Justify
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Group Dropdown */}
                    <div className="relative">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleMenu('layoutGroup');
                        }}
                        className={`flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] transition hover:bg-slate-200 text-slate-700 ${
                          showGroupMenu ? 'bg-slate-200 font-semibold' : ''
                        }`}
                        title="Group Objects"
                      >
                        <GroupRibbonIcon />
                        <span>Group</span>
                        <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                      </button>

                      {showGroupMenu && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="absolute top-7 left-0 bg-white border border-slate-300 rounded shadow-2xl p-1.5 z-50 w-40 text-slate-800 text-xs animate-in fade-in duration-100"
                        >
                          <button
                            onClick={() => {
                              onGroupElements?.(false);
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1 hover:bg-slate-100 rounded"
                          >
                            Group
                          </button>
                          <button
                            onClick={() => {
                              onGroupElements?.(true);
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1 hover:bg-slate-100 rounded"
                          >
                            Ungroup
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Rotate Dropdown */}
                    <div className="relative">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleMenu('layoutRotate');
                        }}
                        className={`flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] transition hover:bg-slate-200 text-slate-700 ${
                          showRotateMenu ? 'bg-slate-200 font-semibold' : ''
                        }`}
                        title="Rotate or Flip Selected Element"
                      >
                        <RotateRibbonIcon />
                        <span>Rotate</span>
                        <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                      </button>

                      {showRotateMenu && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="absolute top-7 left-0 bg-white border border-slate-300 rounded shadow-2xl p-1.5 z-50 w-48 text-slate-800 text-xs animate-in fade-in duration-100"
                        >
                          <button
                            onClick={() => {
                              onRotateElement?.(90);
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1 hover:bg-slate-100 rounded flex items-center justify-between"
                          >
                            <span>Rotate Right 90°</span>
                          </button>
                          <button
                            onClick={() => {
                              onRotateElement?.(-90);
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1 hover:bg-slate-100 rounded flex items-center justify-between"
                          >
                            <span>Rotate Left 90°</span>
                          </button>
                          <button
                            onClick={() => {
                              onRotateElement?.(0, 'y');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1 hover:bg-slate-100 rounded"
                          >
                            Flip Vertical
                          </button>
                          <button
                            onClick={() => {
                              onRotateElement?.(0, 'x');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1 hover:bg-slate-100 rounded"
                          >
                            Flip Horizontal
                          </button>
                          <div className="border-t border-slate-100 mt-1 pt-1">
                            <button
                              onClick={() => {
                                onRotateElement?.(0);
                                closeAllMenus();
                              }}
                              className="w-full text-left px-2 py-0.5 text-slate-500 hover:bg-slate-100 rounded text-[10.5px]"
                            >
                              Reset Rotation
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Stack 2: Position, Wrap Text, Layering */}
                  <div className="flex flex-col justify-center gap-0.5 pl-1 border-l border-slate-200">
                    {/* Position Dropdown */}
                    <div className="relative">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleMenu('layoutPosition');
                        }}
                        className={`flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] transition hover:bg-slate-200 text-slate-700 ${
                          showPositionMenu ? 'bg-slate-200 font-semibold' : ''
                        }`}
                        title="Position with Text Wrapping"
                      >
                        <PositionRibbonIcon />
                        <span>Position</span>
                        <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                      </button>

                      {showPositionMenu && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="absolute top-7 left-0 bg-white border border-slate-300 rounded shadow-2xl p-1.5 z-50 w-44 text-slate-800 text-xs animate-in fade-in duration-100"
                        >
                          <button
                            onClick={() => {
                              onPositionElement?.('inline');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1 hover:bg-slate-100 rounded"
                          >
                            In Line with Text
                          </button>
                          <button
                            onClick={() => {
                              onPositionElement?.('top_left');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1 hover:bg-slate-100 rounded"
                          >
                            Position in Top Left
                          </button>
                          <button
                            onClick={() => {
                              onPositionElement?.('center');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1 hover:bg-slate-100 rounded"
                          >
                            Position in Center
                          </button>
                          <button
                            onClick={() => {
                              onPositionElement?.('top_right');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1 hover:bg-slate-100 rounded"
                          >
                            Position in Top Right
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Wrap Text Dropdown */}
                    <div className="relative">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleMenu('layoutWrapText');
                        }}
                        className={`flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] transition hover:bg-slate-200 text-slate-700 ${
                          showWrapTextMenu ? 'bg-slate-200 font-semibold' : ''
                        }`}
                        title="Wrap Text around Objects"
                      >
                        <WrapTextRibbonIcon />
                        <span>Wrap Text</span>
                        <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                      </button>

                      {showWrapTextMenu && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="absolute top-7 left-0 bg-white border border-slate-300 rounded shadow-2xl p-1.5 z-50 w-48 text-slate-800 text-xs animate-in fade-in duration-100"
                        >
                          <button
                            onClick={() => {
                              onWrapTextElement?.('inline');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1 hover:bg-slate-100 rounded"
                          >
                            In Line with Text
                          </button>
                          <button
                            onClick={() => {
                              onWrapTextElement?.('square');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1 hover:bg-slate-100 rounded"
                          >
                            Square
                          </button>
                          <button
                            onClick={() => {
                              onWrapTextElement?.('tight');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1 hover:bg-slate-100 rounded"
                          >
                            Tight
                          </button>
                          <button
                            onClick={() => {
                              onWrapTextElement?.('top_bottom');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1 hover:bg-slate-100 rounded"
                          >
                            Top and Bottom
                          </button>
                          <button
                            onClick={() => {
                              onWrapTextElement?.('behind');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1 hover:bg-slate-100 rounded"
                          >
                            Behind Text
                          </button>
                          <button
                            onClick={() => {
                              onWrapTextElement?.('in_front');
                              closeAllMenus();
                            }}
                            className="w-full text-left px-2 py-1 hover:bg-slate-100 rounded"
                          >
                            In Front of Text
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Bring Forward / Send Backward buttons */}
                    <div className="flex items-center gap-1 px-1">
                      <button
                        onClick={() => onBringForwardElement?.(false)}
                        className="px-1 py-0.5 hover:bg-slate-200 rounded text-[10px] text-slate-600 transition"
                        title="Bring Forward"
                      >
                        Forward
                      </button>
                      <button
                        onClick={() => onSendBackwardElement?.(false)}
                        className="px-1 py-0.5 hover:bg-slate-200 rounded text-[10px] text-slate-600 transition"
                        title="Send Backward"
                      >
                        Backward
                      </button>
                    </div>
                  </div>
                </div>

                {/* Group Footer Label */}
                <div className="w-full flex items-center justify-center px-0.5 text-[10px] text-slate-400 font-medium">
                  <span>Arrange</span>
                </div>
              </div>
            </div>
          )}

          {/* ================= REVIEW TAB ================= */}
          {activeTab === 'review' && (
            <div className="flex items-center gap-2 h-full">
              {/* Proofing Group */}
              <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] pr-3 shrink-0">
                <div className="flex items-center gap-2 h-[68px]">
                  {/* Spelling & Grammar Editor Button */}
                  <button
                    onClick={() => setSpellingDialogOpen(true)}
                    className="flex flex-col items-center justify-center p-2 hover:bg-slate-200 rounded transition relative group"
                    title="Check Document Spelling & Grammar"
                  >
                    <div className="relative">
                      <CheckCircle2 className={`w-7 h-7 ${spellErrorCount > 0 ? 'text-rose-600' : 'text-emerald-600'}`} />
                      {spellErrorCount > 0 && (
                        <span className="absolute -top-1 -right-2 bg-rose-600 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center border border-white animate-pulse">
                          {spellErrorCount}
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] mt-1 font-medium text-slate-700">Spelling</span>
                  </button>

                  {/* Word Count */}
                  <button
                    onClick={() => setStatsOpen(true)}
                    className="flex flex-col items-center justify-center p-2 hover:bg-slate-200 rounded transition"
                    title="View Word Count and Document Statistics"
                  >
                    <FileText className="w-6 h-6 text-[#185ABD]" />
                    <span className="text-[10px] mt-1 font-medium text-slate-700">Word Count</span>
                  </button>
                </div>
                <span className="text-[10px] text-slate-400 font-medium mt-auto">Proofing</span>
              </div>
            </div>
          )}

          {/* ================= VIEW TAB ================= */}
          {activeTab === 'view' && (
            <>
              {/* GROUP 1: VIEWS (Word 365 Standard) */}
              <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] pr-3 shrink-0">
                <div className="flex items-center gap-1.5 h-[68px]">
                  {/* Read Mode */}
                  <button
                    onClick={() => setViewMode(viewMode === 'read' ? 'print' : 'read')}
                    className={`flex flex-col items-center justify-center p-1.5 rounded transition cursor-pointer min-w-[52px] ${
                      viewMode === 'read'
                        ? 'bg-[#D2D0CE] text-[#185ABD] font-semibold border border-[#A19F9D] shadow-2xs'
                        : 'hover:bg-slate-200 text-slate-700'
                    }`}
                    title="Read Mode: Maximizes document reading space"
                  >
                    <BookOpen className="w-5 h-5 text-[#185ABD]" />
                    <span className="text-[10px] mt-1">Read Mode</span>
                  </button>

                  {/* Print Layout */}
                  <button
                    onClick={() => setViewMode('print')}
                    className={`flex flex-col items-center justify-center p-1.5 rounded transition cursor-pointer min-w-[52px] ${
                      viewMode === 'print'
                        ? 'bg-[#D2D0CE] text-[#185ABD] font-semibold border border-[#A19F9D] shadow-2xs'
                        : 'hover:bg-slate-200 text-slate-700'
                    }`}
                    title="Print Layout: View the document as it will appear on the printed page"
                  >
                    <FileText className="w-5 h-5 text-[#185ABD]" />
                    <span className="text-[10px] mt-1">Print Layout</span>
                  </button>

                  {/* Web Layout */}
                  <button
                    onClick={() => setViewMode(viewMode === 'web' ? 'print' : 'web')}
                    className={`flex flex-col items-center justify-center p-1.5 rounded transition cursor-pointer min-w-[52px] ${
                      viewMode === 'web'
                        ? 'bg-[#D2D0CE] text-[#185ABD] font-semibold border border-[#A19F9D] shadow-2xs'
                        : 'hover:bg-slate-200 text-slate-700'
                    }`}
                    title="Web Layout: Continuous responsive webpage view"
                  >
                    <Globe className="w-5 h-5 text-[#185ABD]" />
                    <span className="text-[10px] mt-1">Web Layout</span>
                  </button>
                </div>
                <span className="text-[10px] text-slate-400 font-medium mt-auto">Views</span>
              </div>

              {/* Show / Hide */}
              <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] pr-3 shrink-0">
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-1.5 cursor-pointer text-xs">
                    <input
                      type="checkbox"
                      checked={isRulerVisible}
                      onChange={toggleRuler}
                      className="accent-[#185ABD] w-4 h-4 rounded"
                    />
                    <span>Ruler</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer text-xs">
                    <input
                      type="checkbox"
                      checked={isDarkCanvas}
                      onChange={toggleDarkCanvas}
                      className="accent-[#185ABD] w-4 h-4 rounded"
                    />
                    <span>Dark Canvas</span>
                  </label>
                </div>
                <span className="text-[10px] text-slate-400 font-medium mt-auto">Show</span>
              </div>

              {/* Zoom Presets */}
              <div className="flex flex-col items-center justify-between h-full pr-3 shrink-0">
                <div className="flex items-center gap-1">
                  {[75, 100, 125, 150].map((z) => (
                    <button
                      key={z}
                      onClick={() => setZoom(z)}
                      className={`px-2 py-1 rounded text-xs border ${
                        metadata.zoom === z
                          ? 'bg-[#185ABD] text-white border-[#185ABD]'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {z}%
                    </button>
                  ))}
                </div>
                <span className="text-[10px] text-slate-400 font-medium mt-auto">Zoom</span>
              </div>
            </>
          )}

          {/* ================= COPILOT TAB ================= */}
          {activeTab === 'copilot' && (
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCopilotOpen(true)}
                className="flex items-center gap-2 bg-[#185ABD] text-white px-4 py-2 rounded font-medium text-xs shadow-xs hover:bg-[#104A9B] transition"
              >
                <Sparkles className="w-4 h-4" />
                <span>Open Copilot Studio</span>
              </button>
              <span className="text-xs text-slate-500">
                Draft new chapters, polish tone, summarize text, or generate comparative data tables instantly.
              </span>
            </div>
          )}

          {/* ================= TABLE DESIGN TAB (Contextual) ================= */}
          {activeTab === 'table_design' && isTableActive && (
            <div className="flex items-center h-full px-1 overflow-visible select-none gap-2">
              {/* GROUP 1: TABLE STYLE OPTIONS (Matches Screenshot Exactly) */}
              <div className="flex flex-col justify-between h-full border-r border-[#E1DFDD] pr-2.5 shrink-0">
                <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 pt-0.5">
                  {/* Left Column */}
                  <button
                    type="button"
                    onClick={() => {
                      const updated = { headerRow: !tableStyleOptions.headerRow };
                      setTableStyleOptions(updated);
                      onUpdateTableStyleOptions?.(updated);
                    }}
                    className={`flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] transition select-none cursor-pointer ${
                      tableStyleOptions.headerRow
                        ? 'bg-[#D2D0CE] text-slate-900 font-semibold border border-[#A19F9D] shadow-2xs'
                        : 'hover:bg-slate-100 text-slate-700 border border-transparent'
                    }`}
                    title="Header Row: Display special formatting for the first row of the table"
                  >
                    <TableOptionIcon type="header" checked={tableStyleOptions.headerRow} />
                    <span className="whitespace-nowrap">Header Row</span>
                  </button>

                  {/* Right Column: First Column */}
                  <button
                    type="button"
                    onClick={() => {
                      const updated = { firstColumn: !tableStyleOptions.firstColumn };
                      setTableStyleOptions(updated);
                      onUpdateTableStyleOptions?.(updated);
                    }}
                    className={`flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] transition select-none cursor-pointer ${
                      tableStyleOptions.firstColumn
                        ? 'bg-[#D2D0CE] text-slate-900 font-semibold border border-[#A19F9D] shadow-2xs'
                        : 'hover:bg-slate-100 text-slate-700 border border-transparent'
                    }`}
                    title="First Column: Display special formatting for the first column of the table"
                  >
                    <TableOptionIcon type="firstCol" checked={tableStyleOptions.firstColumn} />
                    <span className="whitespace-nowrap">First Column</span>
                  </button>

                  {/* Left Column: Total Row */}
                  <button
                    type="button"
                    onClick={() => {
                      const updated = { totalRow: !tableStyleOptions.totalRow };
                      setTableStyleOptions(updated);
                      onUpdateTableStyleOptions?.(updated);
                    }}
                    className={`flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] transition select-none cursor-pointer ${
                      tableStyleOptions.totalRow
                        ? 'bg-[#D2D0CE] text-slate-900 font-semibold border border-[#A19F9D] shadow-2xs'
                        : 'hover:bg-slate-100 text-slate-700 border border-transparent'
                    }`}
                    title="Total Row: Display special formatting for the last row of the table"
                  >
                    <TableOptionIcon type="total" checked={tableStyleOptions.totalRow} />
                    <span className="whitespace-nowrap">Total Row</span>
                  </button>

                  {/* Right Column: Last Column */}
                  <button
                    type="button"
                    onClick={() => {
                      const updated = { lastColumn: !tableStyleOptions.lastColumn };
                      setTableStyleOptions(updated);
                      onUpdateTableStyleOptions?.(updated);
                    }}
                    className={`flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] transition select-none cursor-pointer ${
                      tableStyleOptions.lastColumn
                        ? 'bg-[#D2D0CE] text-slate-900 font-semibold border border-[#A19F9D] shadow-2xs'
                        : 'hover:bg-slate-100 text-slate-700 border border-transparent'
                    }`}
                    title="Last Column: Display special formatting for the last column of the table"
                  >
                    <TableOptionIcon type="lastCol" checked={tableStyleOptions.lastColumn} />
                    <span className="whitespace-nowrap">Last Column</span>
                  </button>

                  {/* Left Column: Banded Rows */}
                  <button
                    type="button"
                    onClick={() => {
                      const updated = { bandedRows: !tableStyleOptions.bandedRows };
                      setTableStyleOptions(updated);
                      onUpdateTableStyleOptions?.(updated);
                    }}
                    className={`flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] transition select-none cursor-pointer ${
                      tableStyleOptions.bandedRows
                        ? 'bg-[#D2D0CE] text-slate-900 font-semibold border border-[#A19F9D] shadow-2xs'
                        : 'hover:bg-slate-100 text-slate-700 border border-transparent'
                    }`}
                    title="Banded Rows: Display odd and even rows differently for easier reading"
                  >
                    <TableOptionIcon type="bandedRows" checked={tableStyleOptions.bandedRows} />
                    <span className="whitespace-nowrap">Banded Rows</span>
                  </button>

                  {/* Right Column: Banded Columns */}
                  <button
                    type="button"
                    onClick={() => {
                      const updated = { bandedColumns: !tableStyleOptions.bandedColumns };
                      setTableStyleOptions(updated);
                      onUpdateTableStyleOptions?.(updated);
                    }}
                    className={`flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] transition select-none cursor-pointer ${
                      tableStyleOptions.bandedColumns
                        ? 'bg-[#D2D0CE] text-slate-900 font-semibold border border-[#A19F9D] shadow-2xs'
                        : 'hover:bg-slate-100 text-slate-700 border border-transparent'
                    }`}
                    title="Banded Columns: Display odd and even columns differently for easier reading"
                  >
                    <TableOptionIcon type="bandedCols" checked={tableStyleOptions.bandedColumns} />
                    <span className="whitespace-nowrap">Banded Columns</span>
                  </button>
                </div>
                <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
                  Table Style Options
                </span>
              </div>

              {/* GROUP 2: TABLE STYLES GALLERY & CHANGE COLORS (Matches Screenshot Exactly) */}
              <div className="flex flex-col justify-between h-full border-r border-[#E1DFDD] pr-2.5 shrink-0 relative">
                <div className="flex items-center gap-1.5 pt-0.5">
                  {/* Framed white gallery box with 5 thumbnails + dropdown arrow */}
                  <div className="flex items-center bg-white p-0.5 rounded border border-slate-300 shadow-2xs h-[56px] relative">
                    {/* Thumbnail 1: Plain Grid */}
                    <button
                      onClick={() => {
                        setSelectedTableStyle('plain_grid');
                        onFormatTable?.('plain_grid');
                      }}
                      className={`w-[48px] h-[46px] p-0.5 rounded border transition cursor-pointer flex items-center justify-center hover:bg-slate-50 ${
                        selectedTableStyle === 'plain_grid'
                          ? 'ring-2 ring-[#185ABD] border-[#185ABD]'
                          : 'border-transparent hover:border-slate-300'
                      }`}
                      title="Table Grid (Plain Grid)"
                    >
                      <PlainGridThumb />
                    </button>

                    {/* Thumbnail 2: Light Shading */}
                    <button
                      onClick={() => {
                        setSelectedTableStyle('light_shading');
                        onFormatTable?.('light_shading');
                      }}
                      className={`w-[48px] h-[46px] p-0.5 rounded border transition cursor-pointer flex items-center justify-center hover:bg-slate-50 ${
                        selectedTableStyle === 'light_shading'
                          ? 'ring-2 ring-[#185ABD] border-[#185ABD]'
                          : 'border-transparent hover:border-slate-300'
                      }`}
                      title="Light Shading"
                    >
                      <LightShadingThumb />
                    </button>

                    {/* Thumbnail 3: Light Grid */}
                    <button
                      onClick={() => {
                        setSelectedTableStyle('light_grid');
                        onFormatTable?.('light_grid');
                      }}
                      className={`w-[48px] h-[46px] p-0.5 rounded border transition cursor-pointer flex items-center justify-center hover:bg-slate-50 ${
                        selectedTableStyle === 'light_grid'
                          ? 'ring-2 ring-[#185ABD] border-[#185ABD]'
                          : 'border-transparent hover:border-slate-300'
                      }`}
                      title="Light Grid"
                    >
                      <LightGridThumb />
                    </button>

                    {/* Thumbnail 4: Horizontal Rules (List Table) */}
                    <button
                      onClick={() => {
                        setSelectedTableStyle('list_table');
                        onFormatTable?.('list_table');
                      }}
                      className={`w-[48px] h-[46px] p-0.5 rounded border transition cursor-pointer flex items-center justify-center hover:bg-slate-50 ${
                        selectedTableStyle === 'list_table'
                          ? 'ring-2 ring-[#185ABD] border-[#185ABD]'
                          : 'border-transparent hover:border-slate-300'
                      }`}
                      title="Horizontal Rules (List Table)"
                    >
                      <HorizontalRulesThumb />
                    </button>

                    {/* Thumbnail 5: Header and First Column Rules */}
                    <button
                      onClick={() => {
                        setSelectedTableStyle('first_col_header');
                        onFormatTable?.('first_col_header');
                      }}
                      className={`w-[48px] h-[46px] p-0.5 rounded border transition cursor-pointer flex items-center justify-center hover:bg-slate-50 ${
                        selectedTableStyle === 'first_col_header'
                          ? 'ring-2 ring-[#185ABD] border-[#185ABD]'
                          : 'border-transparent hover:border-slate-300'
                      }`}
                      title="First Column & Header Accent"
                    >
                      <HeaderFirstColThumb />
                    </button>

                    {/* Gallery Down Arrow Button */}
                    <div className="h-full border-l border-slate-200 ml-0.5 pl-0.5 flex items-center">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleMenu('tableStylesMore');
                        }}
                        className={`h-full px-1 rounded hover:bg-slate-100 flex items-center justify-center text-slate-500 hover:text-slate-800 transition ${
                          showTableStylesMoreMenu ? 'bg-slate-200 text-slate-900' : ''
                        }`}
                        title="More Table Styles Gallery"
                      >
                        <ChevronDown className="w-3 h-3" />
                      </button>
                    </div>

                    {/* Extended Table Styles Gallery Dropdown */}
                    {showTableStylesMoreMenu && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute top-14 left-0 bg-white border border-slate-300 rounded shadow-2xl p-2.5 z-50 w-80 text-slate-800 text-xs animate-in fade-in duration-100"
                      >
                        <span className="text-[10px] font-semibold text-slate-400 block mb-2 uppercase tracking-wider">
                          Built-in Table Styles:
                        </span>
                        <div className="grid grid-cols-3 gap-2">
                          {[
                            { id: 'plain_grid', label: 'Plain Grid', preview: <PlainGridThumb /> },
                            { id: 'light_shading', label: 'Light Shading', preview: <LightShadingThumb /> },
                            { id: 'light_grid', label: 'Light Grid', preview: <LightGridThumb /> },
                            { id: 'list_table', label: 'List Table', preview: <HorizontalRulesThumb /> },
                            { id: 'first_col_header', label: 'First Col Accent', preview: <HeaderFirstColThumb /> },
                            {
                              id: 'accent_header',
                              label: 'Accent Header',
                              preview: (
                                <div className="w-full h-full flex flex-col border border-slate-300 rounded-xs overflow-hidden">
                                  <div className="h-3 w-full" style={{ backgroundColor: tableThemeColor }} />
                                  <div className="flex-1 bg-white border-t border-slate-200" />
                                </div>
                              ),
                            },
                            {
                              id: 'accent_banded',
                              label: 'Accent Banded',
                              preview: (
                                <div className="w-full h-full flex flex-col border border-slate-300 rounded-xs overflow-hidden">
                                  <div className="h-2.5 w-full" style={{ backgroundColor: tableThemeColor }} />
                                  <div className="h-2 w-full bg-white border-t border-slate-200" />
                                  <div className="h-2 w-full bg-blue-50 border-t border-slate-200" />
                                </div>
                              ),
                            },
                            {
                              id: 'dark_slate',
                              label: 'Dark Slate',
                              preview: (
                                <div className="w-full h-full flex flex-col border border-slate-300 rounded-xs overflow-hidden">
                                  <div className="h-3 w-full bg-slate-800" />
                                  <div className="flex-1 bg-slate-100 border-t border-slate-300" />
                                </div>
                              ),
                            },
                            {
                              id: 'borderless',
                              label: 'Borderless',
                              preview: (
                                <div className="w-full h-full border border-dashed border-slate-300 rounded-xs flex items-center justify-center text-[10px] text-slate-400">
                                  Clean
                                </div>
                              ),
                            },
                          ].map((item) => (
                            <button
                              key={item.id}
                              onClick={() => {
                                setSelectedTableStyle(item.id);
                                onFormatTable?.(item.id);
                                closeAllMenus();
                              }}
                              className={`p-1 rounded border text-left flex flex-col gap-1 items-center hover:bg-slate-50 transition cursor-pointer ${
                                selectedTableStyle === item.id ? 'border-[#185ABD] ring-1 ring-[#185ABD]' : 'border-slate-200'
                              }`}
                            >
                              <div className="w-full h-7 flex items-center justify-center">{item.preview}</div>
                              <span className="text-[10px] text-slate-600 truncate w-full text-center">{item.label}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Change Colors Dropdown (Vertical Button Matching Screenshot) */}
                  <div className="relative">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleMenu('tableColors');
                      }}
                      className={`flex flex-col items-center justify-center min-w-[50px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border transition cursor-pointer group text-slate-700 ${
                        showTableColorsMenu ? 'bg-slate-100 border-slate-300 ring-1 ring-blue-300' : 'border-transparent'
                      }`}
                      title="Change Colors: Change the color palette used for table styles"
                    >
                      <ArtistPaletteIcon />
                      <span className="text-[10px] leading-tight text-center mt-0.5 font-sans flex items-center justify-center gap-0.5">
                        <span>Change<br />Colors</span>
                        <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                      </span>
                    </button>

                    {showTableColorsMenu && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute top-14 left-0 bg-white border border-slate-300 rounded shadow-2xl p-2 z-50 w-56 text-slate-800 text-xs animate-in fade-in duration-100"
                      >
                        <span className="text-[10px] font-semibold text-slate-400 block mb-1.5 uppercase tracking-wider">
                          Table Theme Palettes:
                        </span>
                        <div className="space-y-1">
                          {[
                            { name: 'Office Blue (Default)', color: '#185ABD' },
                            { name: 'Executive Slate', color: '#334155' },
                            { name: 'Forest Emerald', color: '#059669' },
                            { name: 'Warm Amber', color: '#D97706' },
                            { name: 'Crimson Rose', color: '#E11D48' },
                            { name: 'Modern Purple', color: '#7C3AED' },
                            { name: 'Electric Teal', color: '#0D9488' },
                          ].map((pal) => (
                            <button
                              key={pal.color}
                              onClick={() => {
                                setTableThemeColor(pal.color);
                                onSetTableThemeColor?.(pal.color);
                                closeAllMenus();
                              }}
                              className={`w-full text-left px-2 py-1.5 hover:bg-slate-100 rounded flex items-center justify-between transition ${
                                tableThemeColor === pal.color ? 'bg-blue-50 font-semibold' : ''
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                <span
                                  className="w-4 h-4 rounded-full border border-slate-300 shadow-2xs"
                                  style={{ backgroundColor: pal.color }}
                                />
                                <span className="text-xs">{pal.name}</span>
                              </div>
                              {tableThemeColor === pal.color && <Check className="w-3.5 h-3.5 text-[#185ABD]" />}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
                  Table Styles
                </span>
              </div>

              {/* GROUP 3: CELL SHADING (Matches Screenshot Exactly) */}
              <div className="flex flex-col justify-between h-full border-r border-[#E1DFDD] pr-2.5 shrink-0 relative">
                <div className="relative pt-0.5">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleMenu('tableShading');
                    }}
                    className={`flex flex-col items-center justify-center min-w-[50px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border transition cursor-pointer group text-slate-700 ${
                      showTableShadingMenu ? 'bg-slate-100 border-slate-300 ring-1 ring-blue-300' : 'border-transparent'
                    }`}
                    title="Shading: Color the background behind selected cells"
                  >
                    <CellShadingIcon color={tableThemeColor} />
                    <span className="text-[10px] leading-tight text-center mt-0.5 font-sans flex items-center justify-center gap-0.5">
                      <span>Cell<br />Shading</span>
                      <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                    </span>
                  </button>

                  {showTableShadingMenu && (
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="absolute top-14 left-0 bg-white border border-slate-300 rounded shadow-2xl p-2 z-50 w-56 text-slate-800 text-xs animate-in fade-in duration-100"
                    >
                      <span className="text-[10px] font-semibold text-slate-400 block mb-1.5 uppercase tracking-wider">
                        Theme Colors:
                      </span>
                      <div className="grid grid-cols-6 gap-1 mb-2">
                        {[
                          '#FFFFFF', '#F1F5F9', '#E2E8F0', '#CBD5E1', '#94A3B8', '#64748B',
                          '#DBEAFE', '#BFDBFE', '#93C5FD', '#60A5FA', '#3B82F6', '#1D4ED8',
                          '#DCFCE7', '#BBF7D0', '#86EFAC', '#4ADE80', '#22C55E', '#15803D',
                          '#FEF3C7', '#FDE68A', '#FCD34D', '#F59E0B', '#D97706', '#B45309',
                          '#FFE4E6', '#FECDD3', '#FDA4AF', '#FB7185', '#F43F5E', '#BE123C',
                          '#F3E8FF', '#E9D5FF', '#D8B4FE', '#C084FC', '#A855F7', '#7E22CE',
                        ].map((c) => (
                          <button
                            key={c}
                            onClick={() => {
                              onSetTableCellShading?.(c);
                              closeAllMenus();
                            }}
                            style={{ backgroundColor: c }}
                            className="w-6 h-6 rounded border border-slate-200 hover:scale-115 transition hover:shadow-xs cursor-pointer"
                            title={c}
                          />
                        ))}
                      </div>

                      <div className="pt-1.5 border-t border-slate-100">
                        <button
                          onClick={() => {
                            onSetTableCellShading?.('transparent');
                            closeAllMenus();
                          }}
                          className="w-full text-left px-2 py-1 text-slate-700 hover:bg-slate-100 rounded text-xs flex items-center gap-2"
                        >
                          <span className="w-4 h-4 rounded border border-slate-300 bg-white flex items-center justify-center text-rose-500 font-bold text-[10px]">✕</span>
                          <span>No Color (Transparent)</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
                <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
                  Shading
                </span>
              </div>

              {/* GROUP 4: ROWS & COLUMNS (Compact, polished Office layout) */}
              <div className="flex flex-col justify-between h-full border-r border-[#E1DFDD] pr-2.5 shrink-0 relative">
                <div className="flex items-center gap-1.5 pt-0.5">
                  {/* Delete split dropdown */}
                  <div className="relative">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleMenu('tableDelete');
                      }}
                      className={`flex flex-col items-center justify-center min-w-[46px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border transition cursor-pointer group text-slate-700 ${
                        showTableDeleteMenu ? 'bg-slate-100 border-slate-300 ring-1 ring-blue-300' : 'border-transparent'
                      }`}
                      title="Delete rows, columns, or the entire table"
                    >
                      <DeleteTableMenuIcon />
                      <span className="text-[10px] leading-tight text-center mt-0.5 font-sans flex items-center justify-center gap-0.5">
                        <span>Delete</span>
                        <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                      </span>
                    </button>

                    {showTableDeleteMenu && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute top-14 left-0 bg-white border border-slate-300 rounded shadow-2xl p-1 z-50 w-44 text-slate-800 text-xs animate-in fade-in duration-100"
                      >
                        <button
                          onClick={() => {
                            onDeleteTableColumn?.();
                            closeAllMenus();
                          }}
                          className="w-full text-left px-2.5 py-1.5 hover:bg-slate-100 rounded flex items-center gap-2"
                        >
                          <span className="text-slate-500 font-mono text-[11px] font-bold">|||</span>
                          <span>Delete Columns</span>
                        </button>
                        <button
                          onClick={() => {
                            onDeleteTableRow?.();
                            closeAllMenus();
                          }}
                          className="w-full text-left px-2.5 py-1.5 hover:bg-slate-100 rounded flex items-center gap-2"
                        >
                          <span className="text-slate-500 font-mono text-[11px] font-bold">≡</span>
                          <span>Delete Rows</span>
                        </button>
                        <div className="border-t border-slate-100 my-1" />
                        <button
                          onClick={() => {
                            onDeleteTable?.();
                            closeAllMenus();
                          }}
                          className="w-full text-left px-2.5 py-1.5 hover:bg-rose-50 text-rose-700 font-semibold rounded flex items-center gap-2"
                        >
                          <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                          <span>Delete Table</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Compact 2x2 grid of Insert buttons */}
                  <div className="grid grid-cols-2 gap-1">
                    <button
                      onClick={() => onInsertTableRow?.('above')}
                      className="flex items-center gap-1 px-1.5 py-1 bg-white hover:bg-slate-100 border border-slate-200 hover:border-slate-300 rounded text-slate-700 text-[10px] font-medium shadow-2xs transition"
                      title="Insert Row Above"
                    >
                      <InsertRowAboveIcon />
                      <span>Above</span>
                    </button>
                    <button
                      onClick={() => onInsertTableRow?.('below')}
                      className="flex items-center gap-1 px-1.5 py-1 bg-white hover:bg-slate-100 border border-slate-200 hover:border-slate-300 rounded text-slate-700 text-[10px] font-medium shadow-2xs transition"
                      title="Insert Row Below"
                    >
                      <InsertRowBelowIcon />
                      <span>Below</span>
                    </button>
                    <button
                      onClick={() => onInsertTableColumn?.('left')}
                      className="flex items-center gap-1 px-1.5 py-1 bg-white hover:bg-slate-100 border border-slate-200 hover:border-slate-300 rounded text-slate-700 text-[10px] font-medium shadow-2xs transition"
                      title="Insert Column Left"
                    >
                      <InsertColLeftIcon />
                      <span>Left</span>
                    </button>
                    <button
                      onClick={() => onInsertTableColumn?.('right')}
                      className="flex items-center gap-1 px-1.5 py-1 bg-white hover:bg-slate-100 border border-slate-200 hover:border-slate-300 rounded text-slate-700 text-[10px] font-medium shadow-2xs transition"
                      title="Insert Column Right"
                    >
                      <InsertColRightIcon />
                      <span>Right</span>
                    </button>
                  </div>
                </div>
                <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
                  Rows & Columns
                </span>
              </div>

              {/* GROUP 5: BORDERS & ALIGNMENT (Compact) */}
              <div className="flex flex-col justify-between h-full border-r border-[#E1DFDD] pr-2.5 shrink-0 relative">
                <div className="flex items-center gap-2 pt-0.5">
                  {/* Borders Dropdown */}
                  <div className="relative">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleMenu('tableBorders');
                      }}
                      className={`flex flex-col items-center justify-center min-w-[46px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border transition cursor-pointer group text-slate-700 ${
                        showTableBordersMenu ? 'bg-slate-100 border-slate-300 ring-1 ring-blue-300' : 'border-transparent'
                      }`}
                      title="Table Borders: Apply borders to cells or entire table"
                    >
                      <Square className="w-5 h-5 text-slate-700" />
                      <span className="text-[10px] font-sans flex items-center justify-center gap-0.5 mt-1 leading-tight text-center">
                        <span>Borders</span>
                        <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                      </span>
                    </button>

                    {showTableBordersMenu && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute top-14 left-0 bg-white border border-slate-300 rounded shadow-2xl p-1.5 z-50 w-44 text-slate-800 text-xs animate-in fade-in duration-100"
                      >
                        <button
                          onClick={() => {
                            onSetTableBorders?.('all');
                            closeAllMenus();
                          }}
                          className="w-full text-left px-2 py-1.5 hover:bg-slate-100 rounded"
                        >
                          All Borders
                        </button>
                        <button
                          onClick={() => {
                            onSetTableBorders?.('none');
                            closeAllMenus();
                          }}
                          className="w-full text-left px-2 py-1.5 hover:bg-slate-100 rounded"
                        >
                          No Borders
                        </button>
                        <button
                          onClick={() => {
                            onSetTableBorders?.('outside');
                            closeAllMenus();
                          }}
                          className="w-full text-left px-2 py-1.5 hover:bg-slate-100 rounded"
                        >
                          Outside Borders
                        </button>
                        <button
                          onClick={() => {
                            onSetTableBorders?.('top_bottom');
                            closeAllMenus();
                          }}
                          className="w-full text-left px-2 py-1.5 hover:bg-slate-100 rounded"
                        >
                          Top and Bottom Borders
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Cell Alignment buttons */}
                  <div className="flex flex-col gap-1 border-l border-slate-200 pl-2">
                    <span className="text-[9px] text-slate-400 uppercase font-semibold text-center">Align</span>
                    <div className="flex items-center gap-0.5 bg-slate-100 p-0.5 rounded border border-slate-200">
                      <button
                        onClick={() => onSetTableCellAlignment?.('left')}
                        className="p-1 hover:bg-white rounded text-slate-700 hover:shadow-2xs transition"
                        title="Align Cell Left"
                      >
                        <AlignLeft className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onSetTableCellAlignment?.('center')}
                        className="p-1 hover:bg-white rounded text-slate-700 hover:shadow-2xs transition"
                        title="Align Cell Center"
                      >
                        <AlignCenter className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onSetTableCellAlignment?.('right')}
                        className="p-1 hover:bg-white rounded text-slate-700 hover:shadow-2xs transition"
                        title="Align Cell Right"
                      >
                        <AlignRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
                <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
                  Borders
                </span>
              </div>
            </div>
          )}

          {/* ================= SMARTART DESIGN TAB (MATCHING IMAGE 2) ================= */}
          {activeTab === 'smartart_design' && (
            <div className="flex items-center gap-2 h-full">
              {/* GROUP 1: CREATE GRAPHIC */}
              <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] pr-2.5 shrink-0">
                <div className="flex items-center gap-2 h-[68px]">
                  {/* Add Shape Large Button with Green Plus */}
                  <button
                    onClick={() => onAddSmartArtShape?.()}
                    className="flex flex-col items-center justify-center min-w-[54px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border border-transparent transition cursor-pointer group text-slate-700"
                    title="Add Shape to SmartArt Graphic"
                  >
                    <div className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-xs group-hover:scale-105 transition">
                      <span className="text-base font-bold leading-none">+</span>
                    </div>
                    <span className="text-[10.5px] leading-tight text-center mt-1 font-sans group-hover:text-[#185ABD]">
                      Add Shape
                    </span>
                  </button>

                  {/* Promote, Demote, Text Pane Stack */}
                  <div className="flex flex-col justify-between h-[58px] py-0.5 border-l border-slate-200 pl-2">
                    <button
                      onClick={() => onAddSmartArtShape?.()}
                      className="flex items-center gap-1.5 px-2 py-0.5 hover:bg-slate-200/80 rounded text-[11px] font-sans text-slate-700 transition cursor-pointer"
                      title="Promote selected item level"
                    >
                      <span className="font-mono text-xs font-bold text-blue-600">&lt;≡</span>
                      <span>Promote</span>
                    </button>
                    <button
                      onClick={() => onAddSmartArtShape?.()}
                      className="flex items-center gap-1.5 px-2 py-0.5 hover:bg-slate-200/80 rounded text-[11px] font-sans text-slate-700 transition cursor-pointer"
                      title="Demote selected item level"
                    >
                      <span className="font-mono text-xs font-bold text-blue-600">&gt;≡</span>
                      <span>Demote</span>
                    </button>
                    <button
                      onClick={() => {
                        closeAllMenus();
                        toggleSmartArtTextPane();
                      }}
                      className={`flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-sans transition cursor-pointer ${
                        isSmartArtTextPaneOpen
                          ? 'bg-blue-100 border border-[#185ABD] text-[#185ABD] font-semibold'
                          : 'hover:bg-slate-200/80 text-slate-700'
                      }`}
                      title="Toggle Text Pane"
                    >
                      <List className="w-3.5 h-3.5 text-slate-600" />
                      <span>Text Pane</span>
                    </button>
                  </div>
                </div>
                <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
                  Create Graphic
                </span>
              </div>

              {/* GROUP 2: LAYOUTS (8 DISTINCT THUMBNAIL CARDS MATCHING SCREENSHOT) */}
              <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] px-2.5 shrink-0">
                <div className="flex items-center gap-1.5">
                  <div className="grid grid-rows-2 grid-flow-col gap-1.5 h-[68px] items-center">
                    {[
                      { id: 'basic_list', label: 'Basic List', icon: '▤' },
                      { id: 'basic_process', label: 'Basic Process', icon: '➔' },
                      { id: 'basic_cycle', label: 'Basic Cycle', icon: '↺' },
                      { id: 'hierarchy', label: 'Hierarchy', icon: '┬' },
                      { id: 'basic_pyramid', label: 'Basic Pyramid', icon: '▲' },
                      { id: 'basic_radial', label: 'Basic Radial', icon: '✱' },
                      { id: 'basic_matrix', label: 'Basic Matrix', icon: '⊞' },
                      { id: 'basic_venn', label: 'Basic Venn', icon: '◯' },
                    ].map((lo) => {
                      const isSelected = smartArtLayout === lo.id;
                      return (
                        <button
                          key={lo.id}
                          onClick={() => {
                            onUpdateSmartArtLayout?.(lo.id);
                          }}
                          className={`px-2 py-1 h-[28px] rounded border text-[10px] font-sans flex items-center gap-1.5 transition cursor-pointer ${
                            isSelected
                              ? 'bg-blue-100 border-[#185ABD] text-[#185ABD] font-bold shadow-2xs ring-1 ring-blue-300'
                              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100 hover:border-slate-300'
                          }`}
                          title={lo.label}
                        >
                          <span className="font-mono text-slate-500 font-semibold">{lo.icon}</span>
                          <span className="truncate max-w-[80px]">{lo.label}</span>
                        </button>
                      );
                    })}
                  </div>
                  <button
                    onClick={() => setSmartArtGalleryOpen(true)}
                    className="h-[58px] px-2 flex flex-col items-center justify-center rounded border border-dashed border-slate-300 hover:border-[#185ABD] hover:bg-blue-50/50 text-[10px] text-slate-600 hover:text-[#185ABD] transition cursor-pointer"
                    title="Open Full SmartArt Layout Gallery (Different Smart Arts)"
                  >
                    <span className="text-base font-bold leading-none mb-0.5">▦</span>
                    <span>More</span>
                  </button>
                </div>
                <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
                  Layouts
                </span>
              </div>

              {/* GROUP 3: SMARTART STYLES (CHANGE COLORS) */}
              <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] px-2.5 shrink-0 relative">
                <div className="relative">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleMenu('smartArtColors');
                    }}
                    className={`flex flex-col items-center justify-center min-w-[60px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border transition cursor-pointer group text-slate-700 ${
                      showSmartArtColorsMenu ? 'bg-slate-100 border-slate-300 ring-1 ring-blue-300' : 'border-transparent'
                    }`}
                    title="Change SmartArt Graphic Color Theme"
                  >
                    <div className="flex items-center -space-x-1 mb-0.5">
                      <div className="w-3.5 h-3.5 rounded-full bg-blue-500 border border-white" />
                      <div className="w-3.5 h-3.5 rounded-full bg-amber-500 border border-white" />
                      <div className="w-3.5 h-3.5 rounded-full bg-emerald-500 border border-white" />
                    </div>
                    <span className="text-[10.5px] leading-tight text-center mt-0.5 font-sans flex items-center justify-center gap-0.5 group-hover:text-[#185ABD]">
                      <span>Change Colors</span>
                      <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                    </span>
                  </button>

                  {/* Change Colors Dropdown */}
                  {showSmartArtColorsMenu && (
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="absolute top-14 left-0 bg-white border border-slate-300 rounded shadow-2xl p-2 z-50 w-64 text-slate-800 text-xs animate-in fade-in duration-100"
                    >
                      <span className="text-[10px] font-semibold text-slate-400 px-1.5 py-1 block uppercase tracking-wider">
                        Color Palettes
                      </span>
                      {[
                        { id: 'colorful', label: 'Colorful Accent', colors: ['#4472C4', '#ED7D31', '#A5A5A5', '#FFC000', '#5B9BD5'] },
                        { id: 'accent_blue', label: 'Primary Blues', colors: ['#185ABD', '#2B78E4', '#5599F5', '#80B5FA', '#ABCEFC'] },
                        { id: 'emerald', label: 'Forest & Emerald', colors: ['#107C41', '#1FA65A', '#38C172', '#6EE7B7', '#A7F3D0'] },
                        { id: 'sunset', label: 'Sunset Warm', colors: ['#EA580C', '#F97316', '#FB923C', '#FBBF24', '#FCD34D'] },
                      ].map((th) => {
                        const isCurrent = (smartArtColorTheme || 'colorful') === th.id;
                        return (
                          <button
                            key={th.id}
                            onClick={() => {
                              onUpdateSmartArtColorTheme?.(th.id);
                              closeAllMenus();
                            }}
                            className={`w-full text-left p-1.5 hover:bg-slate-100 rounded flex items-center justify-between cursor-pointer transition mb-1 ${
                              isCurrent ? 'bg-blue-50 ring-1 ring-blue-300' : ''
                            }`}
                          >
                            <div>
                              <span className="font-medium text-xs block mb-1">{th.label}</span>
                              <div className="flex items-center gap-1">
                                {th.colors.map((c, i) => (
                                  <div
                                    key={i}
                                    className="w-5 h-3 rounded-xs border border-black/10"
                                    style={{ backgroundColor: c }}
                                  />
                                ))}
                              </div>
                            </div>
                            {isCurrent && <Check className="w-4 h-4 text-[#185ABD]" />}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
                <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
                  SmartArt Styles
                </span>
              </div>

              {/* GROUP 4: RESET */}
              <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] px-2.5 shrink-0">
                <button
                  onClick={() => onResetSmartArt?.()}
                  className="flex flex-col items-center justify-center min-w-[54px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border border-transparent transition cursor-pointer group text-slate-700"
                  title="Reset SmartArt Graphic to Default Styling"
                >
                  <RotateCcw className="w-5 h-5 text-slate-600 group-hover:text-[#185ABD] transition" />
                  <span className="text-[10.5px] leading-tight text-center mt-1 font-sans group-hover:text-[#185ABD]">
                    Reset Graphic
                  </span>
                </button>
                <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
                  Reset
                </span>
              </div>
            </div>
          )}

          {/* ================= CHART DESIGN TAB (MATCHING IMAGE 3) ================= */}
          {activeTab === 'chart_design' && (
            <div className="flex items-center gap-2 h-full">
              {/* GROUP 1: CHART LAYOUTS (Chart Title ▾, Legend ▾, Data Labels ▾) */}
              <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] pr-2.5 shrink-0">
                <div className="flex flex-col justify-between h-[68px] py-0.5">
                  {/* Chart Title Dropdown */}
                  <div className="relative">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleMenu('chartTitle');
                      }}
                      className={`flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-sans text-slate-700 hover:bg-slate-200/80 transition cursor-pointer ${
                        showChartTitleMenu ? 'bg-slate-200 font-semibold' : ''
                      }`}
                      title="Chart Title Options"
                    >
                      <Type className="w-3.5 h-3.5 text-blue-600" />
                      <span>Chart Title</span>
                      <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                    </button>

                    {showChartTitleMenu && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute top-7 left-0 bg-white border border-slate-300 rounded shadow-2xl p-1.5 z-50 w-44 text-slate-800 text-xs animate-in fade-in duration-100"
                      >
                        <button
                          onClick={() => {
                            onUpdateChartTitle?.('');
                            closeAllMenus();
                          }}
                          className={`w-full text-left px-2 py-1 hover:bg-slate-100 rounded ${
                            !chartTitle ? 'bg-blue-50 text-[#185ABD] font-semibold' : ''
                          }`}
                        >
                          None
                        </button>
                        <button
                          onClick={() => {
                            onUpdateChartTitle?.('Sales Performance');
                            closeAllMenus();
                          }}
                          className={`w-full text-left px-2 py-1 hover:bg-slate-100 rounded ${
                            chartTitle === 'Sales Performance' ? 'bg-blue-50 text-[#185ABD] font-semibold' : ''
                          }`}
                        >
                          Above Chart
                        </button>
                        <button
                          onClick={() => {
                            onUpdateChartTitle?.('Executive Overview');
                            closeAllMenus();
                          }}
                          className={`w-full text-left px-2 py-1 hover:bg-slate-100 rounded ${
                            chartTitle === 'Executive Overview' ? 'bg-blue-50 text-[#185ABD] font-semibold' : ''
                          }`}
                        >
                          Centered Overlay
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Legend Dropdown */}
                  <div className="relative">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleMenu('chartLegend');
                      }}
                      className={`flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-sans text-slate-700 hover:bg-slate-200/80 transition cursor-pointer ${
                        showChartLegendMenu ? 'bg-slate-200 font-semibold' : ''
                      }`}
                      title="Chart Legend Placement"
                    >
                      <List className="w-3.5 h-3.5 text-amber-600" />
                      <span>Legend</span>
                      <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                    </button>

                    {showChartLegendMenu && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute top-7 left-0 bg-white border border-slate-300 rounded shadow-2xl p-1.5 z-50 w-40 text-slate-800 text-xs animate-in fade-in duration-100"
                      >
                        {[
                          { id: 'none', label: 'None' },
                          { id: 'right', label: 'Right' },
                          { id: 'top', label: 'Top' },
                          { id: 'left', label: 'Left' },
                          { id: 'bottom', label: 'Bottom' },
                        ].map((lg) => (
                          <button
                            key={lg.id}
                            onClick={() => {
                              onUpdateChartLegend?.(lg.id);
                              closeAllMenus();
                            }}
                            className={`w-full text-left px-2 py-1 hover:bg-slate-100 rounded ${
                              (chartLegendPosition === lg.id && chartShowLegend) || (!chartShowLegend && lg.id === 'none')
                                ? 'bg-blue-50 text-[#185ABD] font-semibold'
                                : ''
                            }`}
                          >
                            {lg.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Data Labels Dropdown */}
                  <div className="relative">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleMenu('chartDataLabels');
                      }}
                      className={`flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-sans text-slate-700 hover:bg-slate-200/80 transition cursor-pointer ${
                        showChartDataLabelsMenu ? 'bg-slate-200 font-semibold' : ''
                      }`}
                      title="Display Data Labels on Bars/Points"
                    >
                      <Tag className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Data Labels</span>
                      <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                    </button>

                    {showChartDataLabelsMenu && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute top-7 left-0 bg-white border border-slate-300 rounded shadow-2xl p-1.5 z-50 w-40 text-slate-800 text-xs animate-in fade-in duration-100"
                      >
                        <button
                          onClick={() => {
                            onUpdateChartDataLabels?.(false);
                            closeAllMenus();
                          }}
                          className={`w-full text-left px-2 py-1 hover:bg-slate-100 rounded ${
                            !chartShowDataLabels ? 'bg-blue-50 text-[#185ABD] font-semibold' : ''
                          }`}
                        >
                          None
                        </button>
                        <button
                          onClick={() => {
                            onUpdateChartDataLabels?.(true);
                            closeAllMenus();
                          }}
                          className={`w-full text-left px-2 py-1 hover:bg-slate-100 rounded ${
                            chartShowDataLabels ? 'bg-blue-50 text-[#185ABD] font-semibold' : ''
                          }`}
                        >
                          Show Values
                        </button>
                      </div>
                    )}
                  </div>
                </div>
                <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
                  Chart Layouts
                </span>
              </div>

              {/* GROUP 2: DATA (EDIT DATA) */}
              <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] px-2.5 shrink-0">
                <button
                  onClick={() => {
                    closeAllMenus();
                    if (onOpenChartDataEditor) onOpenChartDataEditor();
                    else setChartDataEditorOpen(true);
                  }}
                  className="flex flex-col items-center justify-center min-w-[54px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border border-transparent transition cursor-pointer group text-slate-700"
                  title="Edit Chart Categories and Values in Spreadsheet Grid"
                >
                  <div className="w-6 h-6 rounded bg-emerald-700 text-white flex items-center justify-center shadow-xs">
                    <TableIcon className="w-4 h-4 text-white" />
                  </div>
                  <span className="text-[10.5px] leading-tight text-center mt-1 font-sans group-hover:text-[#185ABD]">
                    Edit Data
                  </span>
                </button>
                <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
                  Data
                </span>
              </div>

              {/* GROUP 3: TYPE (CHANGE CHART TYPE) */}
              <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] px-2.5 shrink-0 relative">
                <div className="relative">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleMenu('chartType');
                    }}
                    className={`flex flex-col items-center justify-center min-w-[58px] h-[58px] p-1 rounded hover:bg-slate-100 hover:border-slate-300 border transition cursor-pointer group text-slate-700 ${
                      showChartTypeMenu ? 'bg-slate-100 border-slate-300 ring-1 ring-blue-300' : 'border-transparent'
                    }`}
                    title="Change Chart Type (Column, Bar, Line, Pie, Doughnut, Area)"
                  >
                    <div className="flex items-end gap-0.5 h-6">
                      <div className="w-1.5 h-3 bg-blue-500 rounded-t-xs" />
                      <div className="w-1.5 h-5 bg-amber-500 rounded-t-xs" />
                      <div className="w-1.5 h-4 bg-emerald-500 rounded-t-xs" />
                    </div>
                    <span className="text-[10.5px] leading-tight text-center mt-0.5 font-sans flex items-center justify-center gap-0.5 group-hover:text-[#185ABD]">
                      <span>Change Type</span>
                      <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                    </span>
                  </button>

                  {/* Chart Type Dropdown */}
                  {showChartTypeMenu && (
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="absolute top-14 left-0 bg-white border border-slate-300 rounded shadow-2xl p-2 z-50 w-56 text-slate-800 text-xs animate-in fade-in duration-100"
                    >
                      <span className="text-[10px] font-semibold text-slate-400 px-1 py-0.5 block uppercase tracking-wider">
                        Chart Types
                      </span>
                      {[
                        { id: 'column', label: 'Clustered Column', icon: '📊' },
                        { id: 'bar', label: 'Clustered Bar', icon: '📶' },
                        { id: 'line', label: 'Line with Markers', icon: '📈' },
                        { id: 'pie', label: 'Pie Chart', icon: '🥧' },
                        { id: 'doughnut', label: 'Doughnut Chart', icon: '🍩' },
                        { id: 'area', label: 'Area Chart', icon: '📉' },
                      ].map((ct) => {
                        const isCurrent = (chartType || 'column') === ct.id;
                        return (
                          <button
                            key={ct.id}
                            onClick={() => {
                              onUpdateChartType?.(ct.id);
                              closeAllMenus();
                            }}
                            className={`w-full text-left px-2 py-1.5 hover:bg-slate-100 rounded flex items-center justify-between cursor-pointer transition ${
                              isCurrent ? 'bg-blue-50 text-[#185ABD] font-semibold' : ''
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <span>{ct.icon}</span>
                              <span>{ct.label}</span>
                            </div>
                            {isCurrent && <Check className="w-4 h-4 text-[#185ABD]" />}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
                <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
                  Type
                </span>
              </div>

              {/* GROUP 4: SIZE (H & W INPUTS MATCHING IMAGE 3) */}
              <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] px-2.5 shrink-0">
                <div className="flex flex-col justify-center gap-1.5 h-[68px]">
                  <div className="flex items-center gap-1 text-[11px] font-sans">
                    <span className="font-semibold text-slate-600 w-4">H:</span>
                    <input
                      type="number"
                      step="10"
                      min="100"
                      max="800"
                      value={chartHeightPt || 212.6}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value) || 212.6;
                        onUpdateChartDimensions?.(chartWidthPt, val);
                      }}
                      className="w-16 px-1.5 py-0.5 border border-slate-300 rounded text-[11px] font-mono text-right bg-white outline-none focus:border-[#185ABD]"
                    />
                    <span className="text-slate-400 text-[10px]">pt</span>
                  </div>

                  <div className="flex items-center gap-1 text-[11px] font-sans">
                    <span className="font-semibold text-slate-600 w-4">W:</span>
                    <input
                      type="number"
                      step="10"
                      min="150"
                      max="1000"
                      value={chartWidthPt || 425.2}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value) || 425.2;
                        onUpdateChartDimensions?.(val, chartHeightPt);
                      }}
                      className="w-16 px-1.5 py-0.5 border border-slate-300 rounded text-[11px] font-mono text-right bg-white outline-none focus:border-[#185ABD]"
                    />
                    <span className="text-slate-400 text-[10px]">pt</span>
                  </div>
                </div>
                <span className="text-[10px] text-slate-400 font-normal mt-auto text-center pb-0.5">
                  Size
                </span>
              </div>
            </div>
          )}

          {/* ARROW AT RIGHT DOWN CORNER OF RIBBON TO EXPAND AND COLLAPSE IT */}
          <div className="ml-auto self-end pb-1 pr-1">
            <button
              onClick={toggleRibbonCollapsed}
              className="p-1 hover:bg-slate-200 rounded text-slate-500 hover:text-slate-800 transition flex items-center justify-center bg-white/80 border border-slate-200 shadow-2xs"
              title="Collapse Ribbon (Ctrl+F1)"
            >
              <ChevronUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* When ribbon is collapsed, show minimal expand arrow bar at bottom right */}
      {isRibbonCollapsed && (
        <div className="absolute right-2 top-1.5 z-50">
          <button
            onClick={toggleRibbonCollapsed}
            className="p-1 hover:bg-slate-200 rounded text-slate-500 hover:text-slate-800 transition flex items-center gap-1 bg-white border border-slate-200 shadow-xs text-[11px]"
            title="Expand Ribbon (Ctrl+F1)"
          >
            <ChevronDown className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Insert Tab Interactive Modals */}
      <DrawingModal
        isOpen={isDrawingModalOpen}
        onClose={() => setIsDrawingModalOpen(false)}
        onInsert={(html) => (onInsertHtml ? onInsertHtml(html) : onExecuteCommand('insertHTML', html))}
      />
      <OnlineVideoModal
        isOpen={isOnlineVideoModalOpen}
        onClose={() => setIsOnlineVideoModalOpen(false)}
        onInsert={(html) => (onInsertHtml ? onInsertHtml(html) : onExecuteCommand('insertHTML', html))}
      />
      <StockImagesModal
        isOpen={isStockImagesModalOpen}
        onClose={() => setIsStockImagesModalOpen(false)}
        onInsert={(html) => (onInsertHtml ? onInsertHtml(html) : onExecuteCommand('insertHTML', html))}
      />
      <BookmarksModal
        isOpen={isBookmarksModalOpen}
        onClose={() => setIsBookmarksModalOpen(false)}
        onInsertBookmark={(name) => {
          const html = `<span id="bookmark-${name}" data-bookmark-name="${name}" class="doc-bookmark" style="background: #EFF6FF; color: #185ABD; border: 1px solid #BFDBFE; padding: 1px 6px; border-radius: 4px; font-size: 11px; font-family: monospace; display: inline-flex; align-items: center; gap: 2px;">🔖 ${name}</span>&nbsp;`;
          if (onInsertHtml) onInsertHtml(html);
          else onExecuteCommand('insertHTML', html);
        }}
      />
      <CommentModal
        isOpen={isCommentModalOpen}
        onClose={() => setIsCommentModalOpen(false)}
        selectedText={typeof window !== 'undefined' ? window.getSelection()?.toString() || '' : ''}
        onInsertComment={(commentText, author) => {
          const sel = typeof window !== 'undefined' ? window.getSelection()?.toString() || '' : '';
          const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
          const html = `<span class="doc-comment-highlight" style="background-color: #FEF08A; border-bottom: 2px solid #EAB308; padding: 1px 3px; border-radius: 2px;" data-comment="${commentText}" data-author="${author}" data-date="${now}" title="Comment by ${author} (${now}): ${commentText}">${sel || 'Note'}<sup style="color: #CA8A04; font-weight: bold; margin-left: 2px;">💬</sup></span>&nbsp;`;
          if (onInsertHtml) onInsertHtml(html);
          else onExecuteCommand('insertHTML', html);
        }}
      />
      <HeaderFooterModal
        isOpen={isHeaderFooterModalOpen}
        onClose={() => setIsHeaderFooterModalOpen(false)}
      />
      <EquationModal
        isOpen={isEquationModalOpen}
        onClose={() => setIsEquationModalOpen(false)}
        onInsert={(html) => (onInsertHtml ? onInsertHtml(html) : onExecuteCommand('insertHTML', html))}
      />
      <SymbolModal
        isOpen={isSymbolModalOpen}
        onClose={() => setIsSymbolModalOpen(false)}
        onInsertSymbol={(sym) => {
          if (onInsertHtml) onInsertHtml(sym);
          else onExecuteCommand('insertText', sym);
        }}
      />
    </div>
  );
};
