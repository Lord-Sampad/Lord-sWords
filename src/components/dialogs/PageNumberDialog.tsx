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
      <div className="bg-white dark:bg-[#1E1E1E] text-slate-800 dark:text-slate-100 rounded-xl shadow-2xl border border-slate-300 dark:border-[#383838] w-full max-w-lg overflow-hidden text-slate-800">
        {/* Titlebar */}
        <div className="bg-[#185ABD] dark:bg-[#2B2B2B] text-white dark:border-b dark:border-[#383838] text-white px-5 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Hash className="w-4 h-4 text-white" />
            <span className="font-semibold text-xs">Page Numbering & Footer Settings</span>
          </div>
          <button
            onClick={() => setPageNumberModalOpen(false)}
            className="p-1 hover:bg-white/20 rounded-md text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5 text-xs">
          {/* Live Preview Box */}
          <div>
            <span className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-2">
              Live Footer Preview
            </span>
            <div className="bg-slate-100 border border-slate-300 rounded-lg p-3 relative h-16 flex flex-col justify-end">
              <div className="border-t border-slate-300 pt-1.5 flex items-center justify-between text-[11px] text-slate-500">
                <span className="text-[10px] text-slate-400 italic">DocuWord Document Footer</span>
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
                    <span className="text-slate-400 text-[10px] italic flex items-center gap-1">
                      <EyeOff className="w-3 h-3" /> No page number
                    </span>
                  ) : (
                    <span className="font-mono font-medium text-slate-800 bg-white px-2 py-0.5 rounded border border-slate-200 shadow-xs">
                      {currentFormattedSample}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Format Selection Grid */}
          <div>
            <span className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-2">
              Choose Page Number Format:
            </span>
            <div className="grid grid-cols-2 gap-2">
              {formats.map((fmt) => {
                const isSelected = metadata.pageNumberFormat === fmt.id;
                return (
                  <button
                    key={fmt.id}
                    onClick={() => setPageNumberFormat(fmt.id)}
                    className={`p-3 rounded-lg border text-left transition flex items-start justify-between ${
                      isSelected
                        ? 'border-[#185ABD] bg-blue-50/70 shadow-xs'
                        : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className={`font-semibold text-xs ${isSelected ? 'text-[#185ABD]' : 'text-slate-800'}`}>
                          {fmt.label}
                        </span>
                      </div>
                      <span className="text-[11px] font-mono text-slate-500 block mt-0.5">{fmt.sample}</span>
                      <p className="text-[10px] text-slate-400 mt-1 line-clamp-1">{fmt.desc}</p>
                    </div>
                    {isSelected && <Check className="w-4 h-4 text-[#185ABD] shrink-0 mt-0.5" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Alignment / Position Selector */}
          <div>
            <span className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-2">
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
                    className={`py-2 px-3 rounded-lg border text-xs font-medium flex items-center justify-center gap-1.5 transition ${
                      metadata.pageNumberFormat === 'none'
                        ? 'opacity-40 cursor-not-allowed bg-slate-50 border-slate-200'
                        : isSelected
                        ? 'border-[#185ABD] bg-blue-50 text-[#185ABD] font-semibold'
                        : 'border-slate-200 hover:border-slate-300 text-slate-700 bg-white'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{pos.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-50 px-6 py-3 border-t border-slate-200 flex items-center justify-between dark:bg-[#252526] dark:border-slate-700">
          <span className="text-[11px] text-slate-500">Changes apply instantly to document & print/PDF.</span>
          <button
            onClick={() => setPageNumberModalOpen(false)}
            className="px-4 py-1.5 bg-[#185ABD] dark:bg-[#2B2B2B] text-white dark:border-b dark:border-[#383838] hover:bg-[#104A9B] text-white font-medium rounded-md text-xs transition"
          >
            Apply & Close
          </button>
        </div>
      </div>
    </div>
  );
};
