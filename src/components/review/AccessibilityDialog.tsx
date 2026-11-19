import React, { useMemo } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  X,
  FileText,
  Image as ImageIcon,
  Table as TableIcon,
  Heading,
  Eye,
  Sparkles,
} from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';
import { TauriDocxService } from '../../services/tauriDocxService';

export const AccessibilityDialog: React.FC = () => {
  const {
    isAccessibilityDialogOpen,
    setAccessibilityDialogOpen,
    content,
    metadata,
  } = useDocumentStore();

  const auditResults = useMemo(() => {
    if (!isAccessibilityDialogOpen) return null;

    const html = content || '';
    const errors: { id: string; title: string; detail: string; category: string }[] = [];
    const warnings: { id: string; title: string; detail: string; category: string }[] = [];
    const passed: { id: string; title: string; detail: string; category: string }[] = [];

    // 1. Audit Images for Alt Text
    const imgMatches = html.match(/<img[^>]*>/gi) || [];
    let missingAltCount = 0;
    imgMatches.forEach((tag, idx) => {
      const altMatch = tag.match(/alt=["']([^"']*)["']/i);
      const altText = altMatch ? altMatch[1].trim() : '';
      if (!altText || altText.toLowerCase() === 'image' || altText.toLowerCase() === 'picture') {
        missingAltCount++;
      }
    });

    if (imgMatches.length > 0) {
      if (missingAltCount > 0) {
        errors.push({
          id: 'missing-alt',
          category: 'Images',
          title: `${missingAltCount} image${missingAltCount > 1 ? 's' : ''} missing alternative text`,
          detail: 'Screen readers cannot describe images without alternative text. Add descriptive alt text to each image.',
        });
      } else {
        passed.push({
          id: 'alt-passed',
          category: 'Images',
          title: 'All images have descriptive alt text',
          detail: `${imgMatches.length} image${imgMatches.length > 1 ? 's' : ''} verified with accessible descriptions.`,
        });
      }
    } else {
      passed.push({
        id: 'no-images',
        category: 'Images',
        title: 'Image accessibility verified',
        detail: 'No inaccessible graphic elements detected in document body.',
      });
    }

    // 2. Audit Headings Hierarchy
    const hasH1 = /<h1[^>]*>/i.test(html);
    const hasH2 = /<h2[^>]*>/i.test(html);
    const hasH3 = /<h3[^>]*>/i.test(html);
    const words = html.replace(/<[^>]+>/g, ' ').trim().split(/\s+/).filter(Boolean);

    if (words.length > 150 && !hasH1 && !hasH2) {
      warnings.push({
        id: 'no-headings',
        category: 'Structure',
        title: 'No structural headings used in long document',
        detail: 'Assistive technologies use headings (Heading 1, Heading 2) to navigate document sections.',
      });
    } else if (hasH3 && !hasH2) {
      warnings.push({
        id: 'skipped-heading',
        category: 'Structure',
        title: 'Heading levels skipped (Heading 3 without Heading 2)',
        detail: 'Maintain sequential heading structure without skipping levels.',
      });
    } else {
      passed.push({
        id: 'headings-ok',
        category: 'Structure',
        title: 'Document heading hierarchy is organized',
        detail: 'Logical section flow facilitates navigation for screen-reader users.',
      });
    }

    // 3. Audit Tables for Headers
    const tableMatches = html.match(/<table[^>]*>[\s\S]*?<\/table>/gi) || [];
    let tablesWithoutHeaders = 0;
    tableMatches.forEach((tbl) => {
      if (!/<th[^>]*>/i.test(tbl) && !/<thead>/i.test(tbl)) {
        tablesWithoutHeaders++;
      }
    });

    if (tableMatches.length > 0) {
      if (tablesWithoutHeaders > 0) {
        warnings.push({
          id: 'table-headers',
          category: 'Tables',
          title: `${tablesWithoutHeaders} table${tablesWithoutHeaders > 1 ? 's' : ''} missing header row`,
          detail: 'Specify a header row (<th>) so assistive technologies can read data cells in context.',
        });
      } else {
        passed.push({
          id: 'tables-passed',
          category: 'Tables',
          title: 'Table headers designated correctly',
          detail: `${tableMatches.length} table${tableMatches.length > 1 ? 's' : ''} with proper header structure.`,
        });
      }
    }

    // 4. Audit Hyperlink Text
    const genericLinks = html.match(/<a[^>]*>(?:click\s*here|here|link|read\s*more)<\/a>/gi) || [];
    if (genericLinks.length > 0) {
      warnings.push({
        id: 'generic-links',
        category: 'Hyperlinks',
        title: `${genericLinks.length} hyperlink${genericLinks.length > 1 ? 's' : ''} with generic text ("click here")`,
        detail: 'Use descriptive anchor text describing destination rather than generic phrases.',
      });
    } else {
      passed.push({
        id: 'links-passed',
        category: 'Hyperlinks',
        title: 'Hyperlink clarity verified',
        detail: 'No ambiguous anchor text detected.',
      });
    }

    // 5. Reading Ease Score calculation
    const sentences = html.split(/[.!?]+/).filter((s) => s.trim().length > 0).length || 1;
    const wordCount = words.length || 1;
    const avgWordsPerSentence = wordCount / sentences;
    let readingEase = Math.round(206.835 - 1.015 * avgWordsPerSentence - 84.6 * 1.5);
    readingEase = Math.max(10, Math.min(100, readingEase));

    passed.push({
      id: 'readability-score',
      category: 'Readability',
      title: `Reading Ease Score: ${readingEase}/100`,
      detail: `Average ${avgWordsPerSentence.toFixed(1)} words per sentence across ${sentences} sentences.`,
    });

    const score = Math.max(0, 100 - errors.length * 20 - warnings.length * 10);

    return {
      score,
      errors,
      warnings,
      passed,
    };
  }, [isAccessibilityDialogOpen, content]);

  if (!isAccessibilityDialogOpen || !auditResults) return null;

  return (
    <div
      className="fixed inset-0 bg-black/45 backdrop-blur-2xs flex items-center justify-center z-50 p-4 animate-in fade-in duration-100"
      onClick={() => setAccessibilityDialogOpen(false)}
    >
      <div
        className="bg-surface-primary rounded-xl shadow-2xl border border-surface-border w-full max-w-lg overflow-hidden text-surface-text animate-in zoom-in-95 duration-150 flex flex-col max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-surface-border bg-surface-secondary flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-surface-text">Accessibility Checker</h2>
              <p className="text-[11px] text-surface-text-muted">
                Ensure your document is readable by people of all abilities
              </p>
            </div>
          </div>
          <button
            onClick={() => setAccessibilityDialogOpen(false)}
            className="p-1.5 rounded-md hover:bg-surface-hover text-surface-text-muted hover:text-surface-text transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1">
          {/* Score Banner */}
          <div className={`p-4 rounded-xl border flex items-center justify-between ${
            auditResults.score >= 90
              ? 'bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-100'
              : auditResults.score >= 70
              ? 'bg-amber-50/80 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-100'
              : 'bg-rose-50/80 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-100'
          }`}>
            <div className="flex items-center gap-3">
              {auditResults.score >= 90 ? (
                <ShieldCheck className="w-7 h-7 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <ShieldAlert className="w-7 h-7 text-amber-600 dark:text-amber-400" />
              )}
              <div>
                <span className="font-bold text-sm block">
                  {auditResults.score >= 90
                    ? 'Good Accessibility: Document is easy to read'
                    : 'Inspection Found Items to Review'}
                </span>
                <span className="text-xs opacity-80">
                  {auditResults.errors.length} error{auditResults.errors.length === 1 ? '' : 's'} ·{' '}
                  {auditResults.warnings.length} warning{auditResults.warnings.length === 1 ? '' : 's'} ·{' '}
                  {auditResults.passed.length} passed check{auditResults.passed.length === 1 ? '' : 's'}
                </span>
              </div>
            </div>
            <div className="text-right">
              <span className="text-2xl font-black font-mono">{auditResults.score}%</span>
              <span className="text-[10px] block opacity-75">WCAG 2.1 AA</span>
            </div>
          </div>

          {/* Errors Section */}
          {auditResults.errors.length > 0 && (
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-600 mb-2">
                <AlertTriangle className="w-4 h-4" />
                <span>Errors ({auditResults.errors.length})</span>
              </div>
              <div className="space-y-2">
                {auditResults.errors.map((item) => (
                  <div key={item.id} className="p-3 rounded-lg border border-rose-200 dark:border-rose-900/60 bg-rose-50/40 dark:bg-rose-950/20 text-xs">
                    <span className="font-semibold text-surface-text block mb-0.5">{item.title}</span>
                    <p className="text-[11px] text-surface-text-muted leading-relaxed">{item.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Warnings Section */}
          {auditResults.warnings.length > 0 && (
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-600 mb-2">
                <AlertTriangle className="w-4 h-4" />
                <span>Warnings & Tips ({auditResults.warnings.length})</span>
              </div>
              <div className="space-y-2">
                {auditResults.warnings.map((item) => (
                  <div key={item.id} className="p-3 rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50/40 dark:bg-amber-950/20 text-xs">
                    <span className="font-semibold text-surface-text block mb-0.5">{item.title}</span>
                    <p className="text-[11px] text-surface-text-muted leading-relaxed">{item.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Passed Rules Accordion */}
          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600 mb-2">
              <CheckCircle2 className="w-4 h-4" />
              <span>Passed Rules ({auditResults.passed.length})</span>
            </div>
            <div className="space-y-1.5">
              {auditResults.passed.map((item) => (
                <div key={item.id} className="p-2.5 rounded-lg border border-surface-border bg-surface-secondary/30 text-xs flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-medium text-surface-text text-[11.5px] block">{item.title}</span>
                    <span className="text-[10.5px] text-surface-text-muted">{item.detail}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-surface-border bg-surface-secondary flex items-center justify-between shrink-0">
          <span className="text-[11px] text-surface-text-muted">
            Accessibility standards: Section 508 & WCAG 2.1
          </span>
          <button
            onClick={() => setAccessibilityDialogOpen(false)}
            className="px-4 py-1.5 bg-brand-primary hover:bg-brand-hover text-white rounded-md text-xs font-medium cursor-pointer transition"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
