import React from 'react';
import { X, Hash, Check, AlignLeft, AlignCenter, AlignRight, EyeOff } from 'lucide-react';
import { useDocumentStore, formatPageNumber } from '../../store/documentStore';
import { PageNumberFormat, PageNumberPosition } from '../../types/document';

export const PageNumberDialog: React.FC = () => {
  const {
    isPageNumberModalOpen,
    setPageNumberModalOpen,
    metadata,
    setPageNumberFormat,
    setPageNumberPosition,
  } = useDocumentStore();

  if (!isPageNumberModalOpen) return null;

  const formats: { id: PageNumberFormat; label: string; sample: string; desc: string }[] = [
    {
      id: 'page_x_of_y',
      label: 'Page X of Y',
      sample: 'Page 1 of 1',
      desc: 'Standard Microsoft Word formal footer with current and total pages.',
    },
    {
      id: 'page_x',
      label: 'Page X',
      sample: 'Page 1',
      desc: 'Clean single page indicator.',
    },
    {
      id: 'number_only',
      label: 'Number Only',
      sample: '1',
      desc: 'Minimalist numeral without prefix.',
    },
    {
      id: 'roman',
      label: 'Roman Numerals',
      sample: 'Page I of I',
      desc: 'Classical formal style for prefaces, legal, and academic works.',
    },
    {
      id: 'dashes',
      label: 'Enclosed Dashes',
      sample: '- 1 -',
      desc: 'Classic manuscript style with decorative hyphens.',
    },
    {
      id: 'none',
      label: 'None (Remove)',
      sample: 'Hidden',
      desc: 'Hide all page numbers from the document footer.',
    },
  ];

  const positions: { id: PageNumberPosition; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'left', label: 'Bottom Left', icon: AlignLeft },
    { id: 'center', label: 'Bottom Center', icon: AlignCenter },
    { id: 'right', label: 'Bottom Right', icon: AlignRight },
  ];

  const currentFormattedSample = formatPageNumber(metadata.pageNumberFormat, 1, 1);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 select-none animate-in fade-in duration-100 no-print">
      <div className="bg-dialog-bg text-dialog-text rounded-xl shadow-2xl border border-dialog-border w-full max-w-lg overflow-hidden">
        {/* Titlebar */}
        <div className="bg-dialog-header-bg text-dialog-header-text border-b border-dialog-border px-4 py-2.5 flex items-center justify-between select-none">
          <div className="flex items-center gap-2">
            <Hash className="w-4 h-4 text-brand-primary" />
            <span className="font-semibold text-xs tracking-wide">Page Numbering & Footer Settings</span>
          </div>
          <button
            onClick={() => setPageNumberModalOpen(false)}
            className="w-7 h-7 flex items-center justify-center rounded text-dialog-text-muted hover:text-dialog-text hover:bg-black/5 dark:hover:bg-white/10 transition cursor-pointer"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5 text-xs">
          {/* Live Preview Box */}
          <div>
            <span className="block text-[11px] font-semibold text-dialog-text-muted uppercase tracking-wider mb-2">
              Live Footer Preview
            </span>
            <div className="bg-canvas-bg border border-dialog-panel-border rounded-lg p-3 relative h-16 flex flex-col justify-end">
              <div className="border-t border-dialog-panel-border pt-1.5 flex items-center justify-between text-[11px] text-dialog-text-muted">
                <span className="text-[10px] text-dialog-text-muted italic">Lord's Word Document Footer</span>
                <div
                  className={`flex-1 flex ${
                    metadata.pageNumberPosition === 'left'
                      ? 'justify-start pl-2'
                      : metadata.pageNumberPosition === 'center'
                      ? 'justify-center'
                      : 'justify-end pr-2'
                  }`}
                >
                  {metadata.pageNumberFormat === 'none' ? (
                    <span className="text-dialog-text-muted text-[10px] italic flex items-center gap-1">
                      <EyeOff className="w-3 h-3" /> No page number
                    </span>
                  ) : (
                    <span className="font-mono font-medium text-surface-text bg-canvas-paper px-2 py-0.5 rounded border border-dialog-panel-border shadow-xs">
                      {currentFormattedSample}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Format Selection Grid */}
          <div>
            <span className="block text-[11px] font-semibold text-dialog-text-muted uppercase tracking-wider mb-2">
              Choose Page Number Format:
            </span>
            <div className="grid grid-cols-2 gap-2">
              {formats.map((fmt) => {
                const isSelected = metadata.pageNumberFormat === fmt.id;
                return (
                  <button
                    key={fmt.id}
                    onClick={() => setPageNumberFormat(fmt.id)}
                    className={`p-3 rounded-lg border text-left transition flex items-start justify-between cursor-pointer ${
                      isSelected
                        ? 'border-brand-primary bg-brand-primary/10 shadow-xs'
                        : 'border-dialog-panel-border bg-dialog-panel-bg hover:bg-surface-hover text-dialog-text'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className={`font-semibold text-xs ${isSelected ? 'text-brand-primary' : 'text-dialog-text'}`}>
                          {fmt.label}
                        </span>
                      </div>
                      <span className="text-[11px] font-mono text-dialog-text-muted block mt-0.5">{fmt.sample}</span>
                      <p className="text-[10px] text-dialog-text-muted mt-1 line-clamp-1">{fmt.desc}</p>
                    </div>
                    {isSelected && <Check className="w-4 h-4 text-brand-primary shrink-0 mt-0.5" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Alignment / Position Selector */}
          <div>
            <span className="block text-[11px] font-semibold text-dialog-text-muted uppercase tracking-wider mb-2">
              Position & Alignment:
            </span>
            <div className="grid grid-cols-3 gap-2">
              {positions.map((pos) => {
                const isSelected = metadata.pageNumberPosition === pos.id;
                const Icon = pos.icon;
                return (
                  <button
                    key={pos.id}
                    onClick={() => setPageNumberPosition(pos.id)}
                    disabled={metadata.pageNumberFormat === 'none'}
                    className={`py-2 px-3 rounded-lg border text-xs font-medium flex items-center justify-center gap-1.5 transition cursor-pointer ${
                      metadata.pageNumberFormat === 'none'
                        ? 'opacity-40 cursor-not-allowed bg-dialog-panel-bg border-dialog-panel-border'
                        : isSelected
                        ? 'border-brand-primary bg-brand-primary/10 text-brand-primary font-semibold'
                        : 'border-dialog-panel-border bg-dialog-panel-bg hover:bg-surface-hover text-dialog-text'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{pos.label}</span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-brand-primary shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-dialog-footer-bg px-6 py-3 border-t border-dialog-footer-border flex items-center justify-between">
          <span className="text-[11px] text-dialog-text-muted">Changes apply instantly to document & print/PDF.</span>
          <button
            onClick={() => setPageNumberModalOpen(false)}
            className="px-4 py-1.5 bg-brand-primary hover:bg-brand-hover text-white font-medium rounded-md text-xs transition cursor-pointer shadow-xs"
          >
            Apply & Close
          </button>
        </div>
      </div>
    </div>
  );
};
