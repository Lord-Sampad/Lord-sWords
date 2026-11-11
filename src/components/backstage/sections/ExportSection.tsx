import React, { useState } from 'react';
import {
  FileText,
  FileDown,
  Printer,
  Check,
  Download,
  Loader2,
  FileCode,
  FileType,
  Layers,
  Sparkles,
  Info,
} from 'lucide-react';
import { useDocumentStore } from '../../../store/documentStore';
import { TauriDocxService } from '../../../services/tauriDocxService';
import {
  exportToDocx,
  exportToPdf,
  exportToOdt,
  exportToRtf,
  exportToTxt,
  exportToHtml,
  exportToMarkdown,
} from '../../../lib/exportEngine';
import { printDocument } from '../../../services/printService';

interface ExportSectionProps {
  onCloseBackstage: () => void;
  onShowToast?: (msg: string) => void;
}

type ExportTab = 'pdf' | 'change_type';
type FileTypeOption = 'docx' | 'odt' | 'rtf' | 'txt' | 'html' | 'md';

interface FileTypeInfo {
  id: FileTypeOption;
  name: string;
  ext: string;
  category: 'document' | 'other';
  badge: string;
  badgeBg: string;
  badgeText: string;
  desc: string;
  compatibility: string;
}

const FILE_TYPES: FileTypeInfo[] = [
  {
    id: 'docx',
    name: 'Word Document',
    ext: '.docx',
    category: 'document',
    badge: 'DOCX',
    badgeBg: 'bg-blue-500/10 dark:bg-blue-500/20',
    badgeText: 'text-blue-600 dark:text-blue-400',
    desc: 'Standard OpenXML file format compatible with Microsoft Word 2016-365, Google Docs, and LibreOffice.',
    compatibility: 'Full formatting, images, typography, and tables supported.',
  },
  {
    id: 'odt',
    name: 'OpenDocument Text',
    ext: '.odt',
    category: 'document',
    badge: 'ODT',
    badgeBg: 'bg-emerald-500/10 dark:bg-emerald-500/20',
    badgeText: 'text-emerald-600 dark:text-emerald-400',
    desc: 'OASIS OpenDocument format fully compatible with Apache OpenOffice Writer, LibreOffice Writer, and open source suites.',
    compatibility: 'Complete OASIS v1.2 package (manifest, styles, content, meta).',
  },
  {
    id: 'rtf',
    name: 'Rich Text Format',
    ext: '.rtf',
    category: 'document',
    badge: 'RTF',
    badgeBg: 'bg-amber-500/10 dark:bg-amber-500/20',
    badgeText: 'text-amber-600 dark:text-amber-400',
    desc: 'Cross-platform rich text document supported natively by Windows WordPad, macOS TextEdit, and all word processors.',
    compatibility: 'Text styles, colors, alignments, bullets, and tables preserved.',
  },
  {
    id: 'txt',
    name: 'Plain Text',
    ext: '.txt',
    category: 'other',
    badge: 'TXT',
    badgeBg: 'bg-slate-500/10 dark:bg-slate-500/20',
    badgeText: 'text-slate-600 dark:text-slate-400',
    desc: 'Unformatted plain text document with clean line breaks, readable in any text editor or coding environment.',
    compatibility: 'Universal compatibility across all operating systems and devices.',
  },
  {
    id: 'html',
    name: 'Single File Web Page',
    ext: '.html',
    category: 'other',
    badge: 'HTML',
    badgeBg: 'bg-orange-500/10 dark:bg-orange-500/20',
    badgeText: 'text-orange-600 dark:text-orange-400',
    desc: 'Standalone HTML document with embedded Word-like typography and CSS stylesheets, viewable in all modern web browsers.',
    compatibility: 'Responsive web layout with print styling embedded.',
  },
  {
    id: 'md',
    name: 'Markdown Document',
    ext: '.md',
    category: 'other',
    badge: 'MD',
    badgeBg: 'bg-purple-500/10 dark:bg-purple-500/20',
    badgeText: 'text-purple-600 dark:text-purple-400',
    desc: 'GitHub Flavored Markdown format featuring structured headers, lists, code blocks, and markdown tables.',
    compatibility: 'Ideal for GitHub READMEs, developer documentation, and note apps.',
  },
];

export const ExportSection: React.FC<ExportSectionProps> = ({ onCloseBackstage, onShowToast }) => {
  const { metadata, content } = useDocumentStore();

  const [activeTab, setActiveTab] = useState<ExportTab>('pdf');
  const [selectedFileType, setSelectedFileType] = useState<FileTypeOption>('docx');

  // PDF Export Settings
  const [pdfQuality, setPdfQuality] = useState<'standard' | 'minimum'>('standard');
  const [pdfPageRange, setPdfPageRange] = useState<'all' | 'current' | 'custom'>('all');
  const [pdfCustomRange, setPdfCustomRange] = useState('');
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [pdfProgress, setPdfProgress] = useState<{ current: number; total: number } | null>(null);

  // File Type Export State
  const [isExportingFileType, setIsExportingFileType] = useState(false);

  const totalPages = TauriDocxService.getEngine().pages?.length || 1;

  const showToast = (msg: string) => {
    if (onShowToast) {
      onShowToast(msg);
    }
  };

  // Handler for Create PDF/XPS
  const handleCreatePdf = async () => {
    if (isExportingPdf) return;
    setIsExportingPdf(true);
    setPdfProgress({ current: 0, total: totalPages });

    try {
      await exportToPdf(metadata.title, {
        quality: pdfQuality,
        pageRange: pdfPageRange,
        customRange: pdfCustomRange,
        currentPage: 1,
        onProgress: (current, total) => {
          setPdfProgress({ current, total });
        },
      });
      showToast(`Exported "${metadata.title || 'Document'}.pdf" successfully!`);
    } catch (err: any) {
      console.error('PDF export failed:', err);
      showToast(`PDF Export failed: ${err?.message || 'Unknown error'}`);
    } finally {
      setIsExportingPdf(false);
      setPdfProgress(null);
    }
  };

  // Handler for Change File Type Export
  const handleExecuteFileTypeExport = async (format: FileTypeOption) => {
    if (isExportingFileType) return;
    setIsExportingFileType(true);

    try {
      const docHtml = TauriDocxService.getEngine().toHtml() || content;
      const title = metadata.title || 'Document';

      switch (format) {
        case 'docx':
          await exportToDocx(title, docHtml, {
            margins: metadata.margins,
            orientation: metadata.orientation as any,
          });
          showToast(`Exported "${title}.docx" successfully!`);
          break;
        case 'odt':
          await exportToOdt(title, docHtml, {
            margins: metadata.margins,
            orientation: metadata.orientation as any,
          });
          showToast(`Exported "${title}.odt" successfully!`);
          break;
        case 'rtf':
          exportToRtf(title, docHtml);
          showToast(`Exported "${title}.rtf" successfully!`);
          break;
        case 'txt':
          exportToTxt(title, content);
          showToast(`Exported "${title}.txt" successfully!`);
          break;
        case 'html':
          exportToHtml(title, docHtml);
          showToast(`Exported "${title}.html" successfully!`);
          break;
        case 'md':
          exportToMarkdown(title, docHtml);
          showToast(`Exported "${title}.md" successfully!`);
          break;
      }
    } catch (err: any) {
      console.error('File type export failed:', err);
      showToast(`Export failed: ${err?.message || 'Unknown error'}`);
    } finally {
      setIsExportingFileType(false);
    }
  };

  const selectedTypeInfo = FILE_TYPES.find((f) => f.id === selectedFileType) || FILE_TYPES[0];

  return (
    <div className="max-w-5xl space-y-6">
      {/* Top Header */}
      <div className="border-b border-surface-border pb-3 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-surface-text">Export</h1>
          <p className="text-xs text-surface-text-muted mt-0.5">
            Export your document into high-fidelity PDF, OpenOffice/LibreOffice, Word, RTF, HTML, or Markdown.
          </p>
        </div>
      </div>

      {/* Main Two-Column Layout (MS Word Backstage Style) */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Left Sub-Navigation Column */}
        <div className="md:col-span-4 space-y-2">
          {/* Option 1: Create PDF/XPS */}
          <button
            onClick={() => setActiveTab('pdf')}
            className={`w-full text-left p-3.5 rounded-lg border transition-all cursor-pointer flex items-center gap-3.5 ${
              activeTab === 'pdf'
                ? 'bg-brand-primary/10 border-brand-primary text-brand-primary ring-2 ring-brand-primary/20 shadow-xs'
                : 'bg-backstage-card-bg border-backstage-border text-surface-text hover:bg-surface-hover hover:border-surface-border'
            }`}
          >
            <div className="w-10 h-10 rounded-lg bg-rose-500/10 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
              <FileDown className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-semibold text-xs text-surface-text">Create PDF/XPS Document</div>
              <div className="text-[11px] text-surface-text-muted truncate mt-0.5">
                Preserves fonts, formatting, and layout
              </div>
            </div>
          </button>

          {/* Option 2: Change File Type */}
          <button
            onClick={() => setActiveTab('change_type')}
            className={`w-full text-left p-3.5 rounded-lg border transition-all cursor-pointer flex items-center gap-3.5 ${
              activeTab === 'change_type'
                ? 'bg-brand-primary/10 border-brand-primary text-brand-primary ring-2 ring-brand-primary/20 shadow-xs'
                : 'bg-backstage-card-bg border-backstage-border text-surface-text hover:bg-surface-hover hover:border-surface-border'
            }`}
          >
            <div className="w-10 h-10 rounded-lg bg-blue-500/10 dark:bg-blue-500/20 text-brand-primary flex items-center justify-center shrink-0">
              <Layers className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-semibold text-xs text-surface-text">Change File Type</div>
              <div className="text-[11px] text-surface-text-muted truncate mt-0.5">
                Word, OpenOffice, RTF, TXT, HTML, MD
              </div>
            </div>
          </button>

          {/* Info Badge */}
          <div className="p-3 bg-surface-secondary/40 border border-surface-border rounded-lg text-[11px] text-surface-text-muted space-y-1">
            <div className="flex items-center gap-1.5 font-semibold text-surface-text">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>Offline Client-Side Engine</span>
            </div>
            <p>
              All files are generated instantly on your machine without transmitting any document data to remote servers.
            </p>
          </div>
        </div>

        {/* Right Stage Column */}
        <div className="md:col-span-8">
          {activeTab === 'pdf' && (
            <div className="bg-backstage-card-bg border border-backstage-border rounded-xl p-6 space-y-6 shadow-xs">
              {/* Header */}
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-rose-500/10 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                  <FileText className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-surface-text">Create a PDF/XPS Document</h2>
                  <ul className="mt-2 space-y-1.5 text-xs text-surface-text-muted">
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <span>Preserves layout, formatting, typography, graphics, and images.</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <span>Content cannot easily be altered or tampered with.</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <span>Free viewers are natively available across Windows, macOS, Android, and iOS.</span>
                    </li>
                  </ul>
                </div>
              </div>

              {/* Optimization Settings */}
              <div className="border-t border-surface-border pt-4 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-surface-text mb-2">Optimize for:</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label
                      className={`flex items-start gap-2.5 p-3 rounded-lg border cursor-pointer transition ${
                        pdfQuality === 'standard'
                          ? 'border-brand-primary bg-brand-primary/10'
                          : 'border-surface-border bg-surface-primary hover:bg-surface-hover'
                      }`}
                    >
                      <input
                        type="radio"
                        name="pdf_quality"
                        checked={pdfQuality === 'standard'}
                        onChange={() => setPdfQuality('standard')}
                        className="mt-0.5 accent-brand-primary"
                      />
                      <div>
                        <span className="text-xs font-semibold text-surface-text block">
                          Standard (publishing online and printing)
                        </span>
                        <span className="text-[11px] text-surface-text-muted">
                          High-resolution 300 DPI canvas rendering for sharp vectors and print perfection.
                        </span>
                      </div>
                    </label>

                    <label
                      className={`flex items-start gap-2.5 p-3 rounded-lg border cursor-pointer transition ${
                        pdfQuality === 'minimum'
                          ? 'border-brand-primary bg-brand-primary/10'
                          : 'border-surface-border bg-surface-primary hover:bg-surface-hover'
                      }`}
                    >
                      <input
                        type="radio"
                        name="pdf_quality"
                        checked={pdfQuality === 'minimum'}
                        onChange={() => setPdfQuality('minimum')}
                        className="mt-0.5 accent-brand-primary"
                      />
                      <div>
                        <span className="text-xs font-semibold text-surface-text block">
                          Minimum size (publishing online)
                        </span>
                        <span className="text-[11px] text-surface-text-muted">
                          Compressed images for web distribution, fast email delivery, and messaging.
                        </span>
                      </div>
                    </label>
                  </div>
                </div>

                {/* Page Range Selection */}
                <div>
                  <label className="block text-xs font-semibold text-surface-text mb-2">Page Range:</label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <label
                      className={`flex items-center gap-2 p-2.5 rounded-lg border cursor-pointer transition ${
                        pdfPageRange === 'all'
                          ? 'border-brand-primary bg-brand-primary/10'
                          : 'border-surface-border bg-surface-primary hover:bg-surface-hover'
                      }`}
                    >
                      <input
                        type="radio"
                        name="pdf_pagerange"
                        checked={pdfPageRange === 'all'}
                        onChange={() => setPdfPageRange('all')}
                        className="accent-brand-primary"
                      />
                      <span className="text-xs font-medium text-surface-text">
                        All pages ({totalPages} {totalPages === 1 ? 'page' : 'pages'})
                      </span>
                    </label>

                    <label
                      className={`flex items-center gap-2 p-2.5 rounded-lg border cursor-pointer transition ${
                        pdfPageRange === 'current'
                          ? 'border-brand-primary bg-brand-primary/10'
                          : 'border-surface-border bg-surface-primary hover:bg-surface-hover'
                      }`}
                    >
                      <input
                        type="radio"
                        name="pdf_pagerange"
                        checked={pdfPageRange === 'current'}
                        onChange={() => setPdfPageRange('current')}
                        className="accent-brand-primary"
                      />
                      <span className="text-xs font-medium text-surface-text">Current page</span>
                    </label>

                    <label
                      className={`flex items-center gap-2 p-2.5 rounded-lg border cursor-pointer transition ${
                        pdfPageRange === 'custom'
                          ? 'border-brand-primary bg-brand-primary/10'
                          : 'border-surface-border bg-surface-primary hover:bg-surface-hover'
                      }`}
                    >
                      <input
                        type="radio"
                        name="pdf_pagerange"
                        checked={pdfPageRange === 'custom'}
                        onChange={() => setPdfPageRange('custom')}
                        className="accent-brand-primary"
                      />
                      <span className="text-xs font-medium text-surface-text">Custom range</span>
                    </label>
                  </div>

                  {pdfPageRange === 'custom' && (
                    <div className="mt-2.5">
                      <input
                        type="text"
                        value={pdfCustomRange}
                        onChange={(e) => setPdfCustomRange(e.target.value)}
                        placeholder="e.g., 1-2, 4"
                        className="w-full bg-input-bg border border-input-border rounded px-3 py-1.5 text-xs text-input-text outline-none focus:border-brand-primary"
                      />
                      <span className="text-[10px] text-surface-text-muted mt-1 block">
                        Type page numbers and/or page ranges separated by commas counting from page 1.
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Progress Indicator */}
              {isExportingPdf && pdfProgress && (
                <div className="p-3 bg-brand-primary/10 border border-brand-primary/20 rounded-lg flex items-center gap-3">
                  <Loader2 className="w-4 h-4 text-brand-primary animate-spin" />
                  <span className="text-xs text-surface-text">
                    Rendering page {pdfProgress.current} of {pdfProgress.total}...
                  </span>
                </div>
              )}

              {/* Action Buttons */}
              <div className="border-t border-surface-border pt-4 flex flex-wrap items-center gap-3">
                <button
                  onClick={handleCreatePdf}
                  disabled={isExportingPdf}
                  className="bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white px-5 py-2.5 rounded-lg text-xs font-semibold transition flex items-center gap-2 cursor-pointer shadow-xs"
                >
                  {isExportingPdf ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <FileDown className="w-4 h-4" />
                  )}
                  <span>Create PDF/XPS</span>
                </button>

                <button
                  onClick={() => {
                    onCloseBackstage();
                    printDocument({ title: metadata.title });
                  }}
                  className="bg-dialog-btn-secondary-bg hover:bg-dialog-btn-secondary-hover text-dialog-btn-secondary-text border border-dialog-btn-secondary-border px-4 py-2.5 rounded-lg text-xs font-medium transition flex items-center gap-2 cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print Preview & Print</span>
                </button>
              </div>
            </div>
          )}

          {activeTab === 'change_type' && (
            <div className="space-y-5">
              {/* Category 1: Document File Types */}
              <div className="space-y-2">
                <h3 className="text-xs font-bold text-surface-text uppercase tracking-wider">
                  Document File Types
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {FILE_TYPES.filter((f) => f.category === 'document').map((f) => (
                    <div
                      key={f.id}
                      onClick={() => setSelectedFileType(f.id)}
                      className={`p-3.5 rounded-lg border transition-all cursor-pointer flex flex-col justify-between ${
                        selectedFileType === f.id
                          ? 'border-brand-primary bg-brand-primary/10 ring-2 ring-brand-primary/20 shadow-xs'
                          : 'border-backstage-border bg-backstage-card-bg hover:bg-surface-hover hover:border-surface-border'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${f.badgeBg} ${f.badgeText}`}
                          >
                            {f.badge}
                          </span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleExecuteFileTypeExport(f.id);
                            }}
                            title={`Download ${f.name}`}
                            className="p-1 rounded text-surface-text-muted hover:text-brand-primary hover:bg-surface-secondary transition cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <h4 className="font-semibold text-xs text-surface-text">{f.name}</h4>
                        <p className="text-[11px] text-surface-text-muted mt-1 line-clamp-2">{f.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Category 2: Other File Types */}
              <div className="space-y-2">
                <h3 className="text-xs font-bold text-surface-text uppercase tracking-wider">
                  Other File Types
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {FILE_TYPES.filter((f) => f.category === 'other').map((f) => (
                    <div
                      key={f.id}
                      onClick={() => setSelectedFileType(f.id)}
                      className={`p-3.5 rounded-lg border transition-all cursor-pointer flex flex-col justify-between ${
                        selectedFileType === f.id
                          ? 'border-brand-primary bg-brand-primary/10 ring-2 ring-brand-primary/20 shadow-xs'
                          : 'border-backstage-border bg-backstage-card-bg hover:bg-surface-hover hover:border-surface-border'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${f.badgeBg} ${f.badgeText}`}
                          >
                            {f.badge}
                          </span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleExecuteFileTypeExport(f.id);
                            }}
                            title={`Download ${f.name}`}
                            className="p-1 rounded text-surface-text-muted hover:text-brand-primary hover:bg-surface-secondary transition cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <h4 className="font-semibold text-xs text-surface-text">{f.name}</h4>
                        <p className="text-[11px] text-surface-text-muted mt-1 line-clamp-2">{f.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Selected File Type Detail Card & Action */}
              <div className="bg-backstage-card-bg border border-backstage-border rounded-xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${selectedTypeInfo.badgeBg} ${selectedTypeInfo.badgeText}`}
                    >
                      {selectedTypeInfo.ext}
                    </span>
                    <span className="font-bold text-xs text-surface-text">{selectedTypeInfo.name}</span>
                  </div>
                  <p className="text-xs text-surface-text-muted max-w-lg">{selectedTypeInfo.desc}</p>
                  <p className="text-[11px] text-surface-text-muted flex items-center gap-1.5 pt-0.5">
                    <Info className="w-3 h-3 text-brand-primary" />
                    <span>{selectedTypeInfo.compatibility}</span>
                  </p>
                </div>

                <button
                  onClick={() => handleExecuteFileTypeExport(selectedFileType)}
                  disabled={isExportingFileType}
                  className="bg-brand-primary hover:bg-brand-primary-hover disabled:opacity-50 text-white px-5 py-2.5 rounded-lg text-xs font-semibold transition flex items-center gap-2 shrink-0 cursor-pointer shadow-xs"
                >
                  {isExportingFileType ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Download className="w-4 h-4" />
                  )}
                  <span>Save As / Export</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
