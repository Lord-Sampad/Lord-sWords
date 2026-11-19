import React, { useState, useMemo, useRef } from 'react';
import * as Diff from 'diff';
import {
  GitCompare,
  X,
  FileText,
  Upload,
  ArrowRight,
  Columns2,
  CheckCircle2,
  Plus,
  History,
  Copy,
  Check,
  Filter,
  Clock,
  RotateCcw,
} from 'lucide-react';
import { useDocumentStore, DocumentTab } from '../../store/documentStore';

export interface FormattedToken {
  text: string;
  isWhitespace?: boolean;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strike?: boolean;
  blockTag: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'p' | 'li' | 'blockquote';
  isBlockBreak?: boolean;
}

export interface FormattedDiffItem {
  type: 'equal' | 'insert' | 'delete';
  token: FormattedToken;
}

export interface FormattedDiffBlock {
  blockTag: string;
  items: FormattedDiffItem[];
}

/**
 * Parses an HTML string into structured word and block tokens while preserving
 * basic formatting (headings, paragraphs, bullet points, bold, italic, underline, strike).
 */
export function htmlToFormattedTokens(html: string): FormattedToken[] {
  if (!html || typeof html !== 'string') return [];
  
  // Use browser DOMParser
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  const tokens: FormattedToken[] = [];

  function traverse(
    node: Node,
    state: {
      bold: boolean;
      italic: boolean;
      underline: boolean;
      strike: boolean;
      blockTag: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'p' | 'li' | 'blockquote';
    }
  ) {
    if (node.nodeType === Node.TEXT_NODE) {
      const rawText = node.textContent || '';
      if (!rawText) return;

      // Match words and whitespace sequences
      const parts = rawText.match(/\S+|\s+/g) || [];
      for (const part of parts) {
        tokens.push({
          text: part,
          isWhitespace: /^\s+$/.test(part),
          bold: state.bold,
          italic: state.italic,
          underline: state.underline,
          strike: state.strike,
          blockTag: state.blockTag || 'p',
        });
      }
      return;
    }

    if (node.nodeType === Node.ELEMENT_NODE) {
      const el = node as HTMLElement;
      const tag = el.tagName.toLowerCase();

      // Detect inline styles
      const style = el.style;
      const isBold =
        state.bold ||
        tag === 'strong' ||
        tag === 'b' ||
        style.fontWeight === 'bold' ||
        parseInt(style.fontWeight || '0', 10) >= 600;

      const isItalic =
        state.italic ||
        tag === 'em' ||
        tag === 'i' ||
        style.fontStyle === 'italic';

      const isUnderline =
        state.underline ||
        tag === 'u' ||
        Boolean(style.textDecoration && style.textDecoration.includes('underline'));

      const isStrike =
        state.strike ||
        tag === 's' ||
        tag === 'strike' ||
        tag === 'del' ||
        Boolean(style.textDecoration && style.textDecoration.includes('line-through'));

      if (tag === 'br') {
        tokens.push({
          text: '\n',
          isBlockBreak: true,
          blockTag: state.blockTag || 'p',
        });
        return;
      }

      const isBlock = ['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'li', 'blockquote', 'div'].includes(tag);
      const nextBlockTag = (isBlock && tag !== 'div' ? tag : (isBlock && tag === 'div' ? 'p' : state.blockTag)) as any;

      for (let i = 0; i < el.childNodes.length; i++) {
        traverse(el.childNodes[i], {
          bold: isBold,
          italic: isItalic,
          underline: isUnderline,
          strike: isStrike,
          blockTag: nextBlockTag || 'p',
        });
      }

      // Add a block break marker if this was a block element and we haven't just placed one
      if (isBlock && tokens.length > 0 && !tokens[tokens.length - 1].isBlockBreak) {
        tokens.push({
          text: '\n',
          isBlockBreak: true,
          blockTag: nextBlockTag || 'p',
        });
      }
    }
  }

  traverse(doc.body, {
    bold: false,
    italic: false,
    underline: false,
    strike: false,
    blockTag: 'p',
  });

  return tokens;
}

/**
 * Custom token comparator for word-level and formatting-sensitive diffing.
 */
function tokenComparator(a: FormattedToken, b: FormattedToken): boolean {
  if (a.isBlockBreak || b.isBlockBreak) {
    return a.isBlockBreak === b.isBlockBreak && a.blockTag === b.blockTag;
  }
  // Whitespace sequences are treated equivalently
  if (a.isWhitespace && b.isWhitespace) {
    return true;
  }
  return (
    a.text === b.text &&
    !!a.bold === !!b.bold &&
    !!a.italic === !!b.italic &&
    !!a.underline === !!b.underline &&
    !!a.strike === !!b.strike
  );
}

/**
 * Groups a stream of FormattedDiffItems into formatted blocks (paragraphs, headings, lists).
 */
function groupDiffIntoBlocks(diffItems: FormattedDiffItem[]): FormattedDiffBlock[] {
  const blocks: FormattedDiffBlock[] = [];
  let currentBlock: FormattedDiffBlock = { blockTag: 'p', items: [] };

  for (const item of diffItems) {
    if (item.token.isBlockBreak) {
      if (currentBlock.items.length > 0) {
        blocks.push(currentBlock);
        currentBlock = { blockTag: item.token.blockTag || 'p', items: [] };
      }
    } else {
      currentBlock.items.push(item);
      if (item.token.blockTag) {
        currentBlock.blockTag = item.token.blockTag;
      }
    }
  }

  if (currentBlock.items.length > 0) {
    blocks.push(currentBlock);
  }

  return blocks;
}

export const CompareDialog: React.FC = () => {
  const {
    isCompareDialogOpen,
    setCompareDialogOpen,
    documentTabs = [],
    activeTabId,
    content,
    openNewDocumentTab,
    getLastSavedContent,
    lastAutoSavedAt,
    hasUnsavedChanges,
    metadata,
  } = useDocumentStore();

  const [docAId, setDocAId] = useState<string>('__LAST_SAVED__');
  const [docBId, setDocBId] = useState<string>('__CURRENT__');
  const [docBContent, setDocBContent] = useState<string>('');
  const [docBTitle, setDocBTitle] = useState<string>('Uploaded Version');
  const [viewMode, setViewMode] = useState<'blackline' | 'side-by-side'>('blackline');
  const [diffFilter, setDiffFilter] = useState<'all' | 'insert' | 'delete'>('all');
  const [isCopied, setIsCopied] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeTab = useMemo(
    () => documentTabs.find((t) => t.id === activeTabId),
    [documentTabs, activeTabId]
  );

  const activeTitle = activeTab?.title || metadata.title || 'Current Document';

  const formatSavedTime = (isoString?: string | null) => {
    if (!isoString) return 'Initial Loaded Version';
    try {
      const d = new Date(isoString);
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return 'Last Saved State';
    }
  };

  const savedTimeLabel = formatSavedTime(activeTab?.lastSavedAt || lastAutoSavedAt);

  // Derive raw HTML for Document A
  const htmlA = useMemo(() => {
    if (docAId === '__LAST_SAVED__') {
      const saved = getLastSavedContent(activeTabId);
      return saved || '';
    }
    if (docAId === '__CURRENT__') {
      return content || '';
    }
    const tabA = documentTabs.find((t) => t.id === docAId);
    return tabA ? tabA.content : (content || '');
  }, [docAId, documentTabs, content, activeTabId, getLastSavedContent]);

  // Derive raw HTML for Document B
  const htmlB = useMemo(() => {
    if (docBId === '__LAST_SAVED__') {
      const saved = getLastSavedContent(activeTabId);
      return saved || '';
    }
    if (docBId === '__CURRENT__') {
      return content || '';
    }
    if (docBId) {
      const tabB = documentTabs.find((t) => t.id === docBId);
      if (tabB) return tabB.content || '';
    }
    return docBContent || '';
  }, [docBId, docBContent, documentTabs, content, activeTabId, getLastSavedContent]);

  // Tokenize both documents preserving formatting
  const tokensA = useMemo(() => htmlToFormattedTokens(htmlA), [htmlA]);
  const tokensB = useMemo(() => htmlToFormattedTokens(htmlB), [htmlB]);

  // Compute token-level diff using Diff.diffArrays
  const diffItems = useMemo<FormattedDiffItem[] | null>(() => {
    if (tokensA.length === 0 && tokensB.length === 0) return null;
    const parts = Diff.diffArrays(tokensA, tokensB, { comparator: tokenComparator });
    const items: FormattedDiffItem[] = [];
    parts.forEach((part) => {
      const type: 'equal' | 'insert' | 'delete' = part.added
        ? 'insert'
        : part.removed
        ? 'delete'
        : 'equal';
      part.value.forEach((tok) => {
        items.push({ type, token: tok });
      });
    });
    return items;
  }, [tokensA, tokensB]);

  // Group diff items into blocks for rendering
  const diffBlocks = useMemo(() => {
    if (!diffItems) return [];
    return groupDiffIntoBlocks(diffItems);
  }, [diffItems]);

  // Statistics based on real word changes
  const stats = useMemo(() => {
    if (!diffItems || diffItems.length === 0) {
      return { insertedWords: 0, deletedWords: 0, unchangedWords: 0 };
    }
    let inserted = 0;
    let deleted = 0;
    let unchanged = 0;
    diffItems.forEach((d) => {
      if (d.token.isWhitespace || d.token.isBlockBreak) return;
      if (d.type === 'insert') inserted++;
      else if (d.type === 'delete') deleted++;
      else unchanged++;
    });
    return { insertedWords: inserted, deletedWords: deleted, unchangedWords: unchanged };
  }, [diffItems]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const { importDocumentFile } = await import('../../lib/importEngine');
      const res = await importDocumentFile(file);
      if (res && res.htmlContent) {
        setDocBId('');
        setDocBContent(res.htmlContent);
        setDocBTitle(res.title || file.name);
      }
    } catch (err: any) {
      useDocumentStore.getState().showMessageBox({
        title: 'Compare File',
        message: `Could not open "${file.name}": ${err?.message || err}`,
        type: 'error',
      });
    } finally {
      e.target.value = '';
    }
  };

  const handleSetCompareWithLastSaved = () => {
    setDocAId('__LAST_SAVED__');
    setDocBId('__CURRENT__');
  };

  // Open comparison in new tab preserving full headings, bold, italic, and change markup
  const handleImportAsNewTab = () => {
    if (!diffBlocks || diffBlocks.length === 0) return;
    let html = '';
    diffBlocks.forEach((block) => {
      const tag = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'li', 'blockquote'].includes(block.blockTag)
        ? block.blockTag
        : 'p';

      let innerHtml = '';
      block.items.forEach((item) => {
        const text = item.token.text
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;');

        let style = '';
        if (item.token.bold) style += 'font-weight: bold; ';
        if (item.token.italic) style += 'font-style: italic; ';
        if (item.token.underline && item.type === 'equal') style += 'text-decoration: underline; ';

        if (item.type === 'insert') {
          innerHtml += `<span style="background-color: #D1FAE5; color: #065F46; text-decoration: underline; ${style}">${text}</span>`;
        } else if (item.type === 'delete') {
          innerHtml += `<span style="background-color: #FEE2E2; color: #991B1B; text-decoration: line-through; ${style}">${text}</span>`;
        } else {
          if (style) {
            innerHtml += `<span style="${style}">${text}</span>`;
          } else {
            innerHtml += text;
          }
        }
      });

      if (tag === 'li') {
        html += `<ul><li>${innerHtml}</li></ul>`;
      } else {
        html += `<${tag}>${innerHtml}</${tag}>`;
      }
    });

    const labelB =
      docBId === '__CURRENT__'
        ? `${activeTitle} (Current)`
        : docBId === '__LAST_SAVED__'
        ? 'Last Saved'
        : docBTitle;

    openNewDocumentTab({
      title: `Compare: ${labelB}`,
      content: html,
    });
    setCompareDialogOpen(false);
  };

  const handleCopySummary = () => {
    const summary = `Document Comparison Summary:\nOriginal: ${
      docAId === '__LAST_SAVED__' ? 'Last Saved Version' : docAId === '__CURRENT__' ? activeTitle : docAId
    }\nRevised: ${
      docBId === '__CURRENT__' ? `${activeTitle} (Current Working Copy)` : docBId === '__LAST_SAVED__' ? 'Last Saved Version' : docBTitle
    }\n\nStatistics:\n+ ${stats.insertedWords} words inserted\n- ${stats.deletedWords} words deleted\n= ${stats.unchangedWords} words identical`;
    navigator.clipboard.writeText(summary);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  if (!isCompareDialogOpen) return null;

  const isComparingWithSaved = docAId === '__LAST_SAVED__' && docBId === '__CURRENT__';

  // Helper to render a block with its semantic tag and styling
  const renderBlock = (
    block: FormattedDiffBlock,
    keyPrefix: string,
    mode: 'blackline' | 'original' | 'revised'
  ) => {
    const Tag = (['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'li', 'blockquote'].includes(block.blockTag)
      ? block.blockTag
      : 'p') as any;

    const tagClasses: Record<string, string> = {
      h1: 'text-2xl font-bold my-3 text-surface-text tracking-tight',
      h2: 'text-xl font-bold my-2.5 text-surface-text',
      h3: 'text-lg font-semibold my-2 text-surface-text',
      h4: 'text-base font-semibold my-1.5 text-surface-text',
      li: 'list-disc ml-5 my-1 text-surface-text',
      blockquote: 'border-l-4 border-slate-300 dark:border-slate-600 pl-3 italic my-2 text-surface-text-muted',
      p: 'my-1.5 min-h-[1.25em] leading-relaxed text-surface-text',
    };

    const className = tagClasses[block.blockTag] || tagClasses.p;

    return (
      <Tag key={keyPrefix} className={className}>
        {block.items.map((item, idx) => {
          if (mode === 'original' && item.type === 'insert') return null;
          if (mode === 'revised' && item.type === 'delete') return null;
          if (mode === 'blackline') {
            if (diffFilter === 'insert' && item.type === 'delete') return null;
            if (diffFilter === 'delete' && item.type === 'insert') return null;
          }

          const styleClasses = [
            item.token.bold ? 'font-bold' : '',
            item.token.italic ? 'italic' : '',
            item.token.underline && item.type === 'equal' ? 'underline' : '',
            item.token.strike && item.type === 'equal' ? 'line-through' : '',
          ].filter(Boolean).join(' ');

          if (item.type === 'equal') {
            return (
              <span key={idx} className={styleClasses}>
                {item.token.text}
              </span>
            );
          }

          if (item.type === 'insert') {
            return (
              <span
                key={idx}
                className={`bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-200 underline decoration-emerald-500 font-medium px-0.5 rounded ${styleClasses}`}
                title="Inserted in revised version"
              >
                {item.token.text}
              </span>
            );
          }

          if (item.type === 'delete') {
            return (
              <span
                key={idx}
                className={`bg-rose-100 dark:bg-rose-950/70 text-rose-800 dark:text-rose-200 line-through decoration-rose-500 opacity-80 px-0.5 rounded mr-0.5 ${styleClasses}`}
                title="Deleted from original version"
              >
                {item.token.text}
              </span>
            );
          }

          return null;
        })}
      </Tag>
    );
  };

  return (
    <div
      className="fixed inset-0 bg-black/45 backdrop-blur-2xs flex items-center justify-center z-50 p-4 animate-in fade-in duration-100"
      onClick={() => setCompareDialogOpen(false)}
    >
      <div
        className="bg-surface-primary rounded-xl shadow-2xl border border-surface-border w-full max-w-4xl h-[88vh] overflow-hidden text-surface-text animate-in zoom-in-95 duration-150 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-3 border-b border-surface-border bg-surface-secondary flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-950/60 text-brand-primary flex items-center justify-center">
              <GitCompare className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-surface-text">Compare Documents</h2>
              <p className="text-[11px] text-surface-text-muted">
                Compare two versions of a document to review formatting, revisions, or edits against the last saved version
              </p>
            </div>
          </div>
          <button
            onClick={() => setCompareDialogOpen(false)}
            className="p-1.5 rounded-md hover:bg-surface-hover text-surface-text-muted hover:text-surface-text transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Quick Action Banner: Compare with Last Saved State */}
        <div className="px-5 py-2.5 bg-blue-50/70 dark:bg-blue-950/30 border-b border-blue-200/60 dark:border-blue-900/40 flex items-center justify-between text-xs shrink-0">
          <div className="flex items-center gap-2 text-slate-800 dark:text-blue-100">
            <History className="w-4 h-4 text-[#185ABD] dark:text-blue-400 shrink-0" />
            <div>
              <span className="font-semibold text-[11px]">Compare to Last Saved State:</span>{' '}
              <span className="text-[11px] text-slate-600 dark:text-blue-200">
                {hasUnsavedChanges
                  ? `Active document has unsaved edits since ${savedTimeLabel}.`
                  : `Document is currently up-to-date (saved at ${savedTimeLabel}).`}
              </span>
            </div>
          </div>
          <button
            onClick={handleSetCompareWithLastSaved}
            className={`px-3 py-1 rounded-md text-[11px] font-semibold flex items-center gap-1.5 transition cursor-pointer shadow-2xs ${
              isComparingWithSaved
                ? 'bg-[#185ABD] text-white shadow-sm'
                : 'bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-[#185ABD] hover:bg-blue-50'
            }`}
            title="Compare active unsaved edits with the last saved version on disk"
          >
            <Clock className="w-3.5 h-3.5" />
            <span>{isComparingWithSaved ? 'Comparing with Last Saved' : 'Compare with Last Saved Version'}</span>
          </button>
        </div>

        {/* Document Selectors Bar */}
        <div className="px-5 py-3 border-b border-surface-border bg-surface-secondary/40 flex flex-wrap items-center justify-between gap-3 shrink-0 text-xs">
          {/* Doc A */}
          <div className="flex items-center gap-2 flex-1 min-w-[240px]">
            <span className="font-semibold text-surface-text-muted text-[11px] shrink-0 uppercase tracking-wider">
              Original:
            </span>
            <select
              value={docAId}
              onChange={(e) => setDocAId(e.target.value)}
              className="flex-1 bg-surface-primary border border-surface-border rounded-md px-2.5 py-1 text-xs outline-none focus:border-brand-primary"
            >
              <option value="__LAST_SAVED__">
                📁 Last Saved Version ({savedTimeLabel})
              </option>
              <option value="__CURRENT__">
                📄 Current Document ({activeTitle} - Live)
              </option>
              {documentTabs.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title} {t.id === activeTabId ? '(Active Tab)' : ''}
                </option>
              ))}
            </select>
          </div>

          <ArrowRight className="w-4 h-4 text-surface-text-muted shrink-0 hidden sm:block" />

          {/* Doc B */}
          <div className="flex items-center gap-2 flex-1 min-w-[260px]">
            <span className="font-semibold text-surface-text-muted text-[11px] shrink-0 uppercase tracking-wider">
              Revised:
            </span>
            <select
              value={docBId}
              onChange={(e) => {
                setDocBId(e.target.value);
                const tab = documentTabs.find((t) => t.id === e.target.value);
                if (tab) {
                  setDocBTitle(tab.title);
                  setDocBContent(tab.content);
                }
              }}
              className="flex-1 bg-surface-primary border border-surface-border rounded-md px-2.5 py-1 text-xs outline-none focus:border-brand-primary"
            >
              <option value="__CURRENT__">
                📄 Current Document ({activeTitle} - Live)
              </option>
              <option value="__LAST_SAVED__">
                📁 Last Saved Version ({savedTimeLabel})
              </option>
              {documentTabs.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title} {t.id === activeTabId ? '(Active Tab)' : ''}
                </option>
              ))}
              <option value="">Upload Document File...</option>
            </select>

            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-2.5 py-1 bg-surface-primary border border-surface-border hover:bg-surface-hover rounded-md text-[11px] flex items-center gap-1 shrink-0 cursor-pointer transition"
              title="Upload file to compare"
            >
              <Upload className="w-3 h-3 text-brand-primary" />
              <span>Browse...</span>
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept=".docx,.doc,.txt,.html,.md"
              className="hidden"
            />
          </div>

          {/* View mode toggle */}
          <div className="flex items-center border border-surface-border rounded-md p-0.5 bg-surface-primary shrink-0">
            <button
              onClick={() => setViewMode('blackline')}
              className={`px-2.5 py-0.5 rounded text-[11px] font-medium transition cursor-pointer ${
                viewMode === 'blackline'
                  ? 'bg-brand-primary text-white shadow-2xs'
                  : 'text-surface-text-muted hover:text-surface-text'
              }`}
            >
              Legal Blackline
            </button>
            <button
              onClick={() => setViewMode('side-by-side')}
              className={`px-2.5 py-0.5 rounded text-[11px] font-medium transition cursor-pointer ${
                viewMode === 'side-by-side'
                  ? 'bg-brand-primary text-white shadow-2xs'
                  : 'text-surface-text-muted hover:text-surface-text'
              }`}
            >
              Side-by-Side
            </button>
          </div>
        </div>

        {/* Stats Pill Bar & Filters */}
        <div className="px-5 py-2 bg-surface-secondary/20 border-b border-surface-border flex flex-wrap items-center justify-between gap-4 text-xs shrink-0">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>+{stats.insertedWords} words inserted</span>
            </div>
            <div className="flex items-center gap-1.5 text-rose-700 dark:text-rose-400 font-medium">
              <span className="w-2 h-2 rounded-full bg-rose-500" />
              <span>-{stats.deletedWords} words deleted</span>
            </div>
            <div className="text-surface-text-muted text-[11px]">
              {stats.unchangedWords} words identical
            </div>
          </div>

          {viewMode === 'blackline' && (
            <div className="flex items-center gap-1 text-[11px]">
              <span className="text-surface-text-muted mr-1">Filter:</span>
              <button
                onClick={() => setDiffFilter('all')}
                className={`px-2 py-0.5 rounded font-medium transition cursor-pointer ${
                  diffFilter === 'all'
                    ? 'bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white'
                    : 'text-surface-text-muted hover:text-surface-text'
                }`}
              >
                All Changes
              </button>
              <button
                onClick={() => setDiffFilter('insert')}
                className={`px-2 py-0.5 rounded font-medium transition cursor-pointer ${
                  diffFilter === 'insert'
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200'
                    : 'text-surface-text-muted hover:text-surface-text'
                }`}
              >
                Insertions (+)
              </button>
              <button
                onClick={() => setDiffFilter('delete')}
                className={`px-2 py-0.5 rounded font-medium transition cursor-pointer ${
                  diffFilter === 'delete'
                    ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-200'
                    : 'text-surface-text-muted hover:text-surface-text'
                }`}
              >
                Deletions (-)
              </button>
            </div>
          )}
        </div>

        {/* Comparison Body */}
        <div className="flex-1 overflow-y-auto p-5 text-sm leading-relaxed font-sans">
          {!diffItems || (stats.insertedWords === 0 && stats.deletedWords === 0) ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 text-surface-text-muted">
              <CheckCircle2 className="w-10 h-10 text-emerald-500 mb-2 opacity-80" />
              <h3 className="font-semibold text-surface-text text-sm">Versions are 100% Identical</h3>
              <p className="text-xs text-surface-text-muted mt-1 max-w-sm">
                No differences found between the original version and the revised version.
              </p>
            </div>
          ) : viewMode === 'blackline' ? (
            /* Unified Legal Blackline View with Formatting */
            <div className="bg-surface-primary p-6 rounded-lg border border-surface-border shadow-xs text-surface-text max-w-3xl mx-auto leading-relaxed">
              {diffBlocks.map((block, bIdx) => renderBlock(block, `blackline-b-${bIdx}`, 'blackline'))}
            </div>
          ) : (
            /* Enhanced Side-by-Side View with Formatting */
            <div className="grid grid-cols-2 gap-4 h-full">
              {/* Original Left Pane */}
              <div className="p-4 rounded-lg border border-surface-border bg-surface-primary overflow-y-auto flex flex-col">
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-surface-border">
                  <span className="text-xs font-bold text-surface-text-muted uppercase tracking-wider">
                    {docAId === '__LAST_SAVED__'
                      ? 'Original: Last Saved Version'
                      : docAId === '__CURRENT__'
                      ? `Original: ${activeTitle}`
                      : `Original: ${docAId}`}
                  </span>
                  <span className="text-[10px] text-rose-600 font-medium">
                    {stats.deletedWords} deletions
                  </span>
                </div>
                <div className="text-xs leading-relaxed text-surface-text flex-1">
                  {diffBlocks.map((block, bIdx) => renderBlock(block, `orig-b-${bIdx}`, 'original'))}
                </div>
              </div>

              {/* Revised Right Pane */}
              <div className="p-4 rounded-lg border border-surface-border bg-surface-primary overflow-y-auto flex flex-col">
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-surface-border">
                  <span className="text-xs font-bold text-surface-text-muted uppercase tracking-wider">
                    {docBId === '__CURRENT__'
                      ? `Revised: ${activeTitle} (Current)`
                      : docBId === '__LAST_SAVED__'
                      ? 'Revised: Last Saved Version'
                      : `Revised: ${docBTitle}`}
                  </span>
                  <span className="text-[10px] text-emerald-600 font-medium">
                    {stats.insertedWords} insertions
                  </span>
                </div>
                <div className="text-xs leading-relaxed text-surface-text flex-1">
                  {diffBlocks.map((block, bIdx) => renderBlock(block, `rev-b-${bIdx}`, 'revised'))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-surface-border bg-surface-secondary flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <button
              onClick={handleImportAsNewTab}
              disabled={!diffItems || (stats.insertedWords === 0 && stats.deletedWords === 0)}
              className="px-3.5 py-1.5 bg-brand-primary hover:bg-brand-hover disabled:opacity-40 text-white rounded-md text-xs font-medium cursor-pointer transition flex items-center gap-1.5"
              title="Open comparison document in a new tab"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Open Comparison in New Tab</span>
            </button>

            <button
              onClick={handleCopySummary}
              disabled={!diffItems}
              className="px-3 py-1.5 bg-surface-primary border border-surface-border hover:bg-surface-hover text-surface-text rounded-md text-xs font-medium cursor-pointer transition flex items-center gap-1.5"
              title="Copy comparison summary to clipboard"
            >
              {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-surface-text-muted" />}
              <span>{isCopied ? 'Summary Copied!' : 'Copy Summary'}</span>
            </button>
          </div>

          <button
            onClick={() => setCompareDialogOpen(false)}
            className="px-4 py-1.5 border border-surface-border hover:bg-surface-hover text-surface-text rounded-md text-xs font-medium cursor-pointer transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
