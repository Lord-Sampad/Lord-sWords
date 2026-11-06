import React from 'react';
import { Printer } from 'lucide-react';
import { useDocumentStore } from '../../../store/documentStore';

interface PrintSectionProps {
  printCopies: number;
  setPrintCopies: (copies: number) => void;
  selectedPrinter: string;
  setSelectedPrinter: (printer: string) => void;
  printPageRange: string;
  setPrintPageRange: (range: string) => void;
  onPrint: () => void;
}

export const PrintSection: React.FC<PrintSectionProps> = ({
  printCopies,
  setPrintCopies,
  selectedPrinter,
  setSelectedPrinter,
  printPageRange,
  setPrintPageRange,
  onPrint,
}) => {
  const {
    metadata,
    content,
    setOrientation,
    setPageSize,
  } = useDocumentStore();

  return (
    <div className="max-w-5xl space-y-6">
      <h1 className="text-2xl font-bold text-slate-900 border-b pb-3">Print</h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Settings (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          {/* Big Print Button */}
          <div className="flex items-center gap-4 p-4 bg-slate-50 border border-slate-200 rounded-xl">
            <button
              onClick={onPrint}
              className="flex flex-col items-center justify-center w-20 h-20 bg-[#185ABD] hover:bg-[#104A9B] text-white rounded-lg shadow-md transition cursor-pointer group"
              title="Print Document"
            >
              <Printer className="w-7 h-7 mb-1 group-hover:scale-110 transition" />
              <span className="text-xs font-bold">Print</span>
            </button>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 block">Copies</label>
              <div className="flex items-center border border-slate-300 rounded bg-white w-24">
                <button
                  onClick={() => setPrintCopies(Math.max(1, printCopies - 1))}
                  className="px-2 py-1 hover:bg-slate-100 text-slate-600 font-bold text-xs"
                >
                  -
                </button>
                <input
                  type="number"
                  min="1"
                  max="99"
                  value={printCopies}
                  onChange={(e) => setPrintCopies(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-full text-center outline-none text-xs font-semibold text-slate-800"
                />
                <button
                  onClick={() => setPrintCopies(printCopies + 1)}
                  className="px-2 py-1 hover:bg-slate-100 text-slate-600 font-bold text-xs"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          {/* Printer Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Printer</label>
            <select
              value={selectedPrinter}
              onChange={(e) => setSelectedPrinter(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded px-3 py-2 text-xs text-slate-800 outline-none focus:border-[#185ABD]"
            >
              <option value="Microsoft Print to PDF">Microsoft Print to PDF</option>
              <option value="System Default Printer">System Default Printer</option>
              <option value="OneNote Desktop">OneNote Desktop</option>
            </select>
          </div>

          {/* Print Settings */}
          <div className="space-y-3 pt-2 border-t border-slate-200">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Settings</h3>

            {/* Page Range */}
            <div>
              <label className="text-[11px] font-medium text-slate-600 block mb-1">Pages</label>
              <select
                value={printPageRange}
                onChange={(e) => setPrintPageRange(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-xs text-slate-800"
              >
                <option value="all">Print All Pages</option>
                <option value="current">Print Current Page</option>
                <option value="custom">Custom Range...</option>
              </select>
            </div>

            {/* Orientation */}
            <div>
              <label className="text-[11px] font-medium text-slate-600 block mb-1">Orientation</label>
              <div className="flex gap-2">
                <button
                  onClick={() => setOrientation('portrait')}
                  className={`flex-1 py-1.5 px-2 rounded text-xs border text-center transition cursor-pointer ${
                    metadata.orientation === 'portrait'
                      ? 'bg-blue-50 border-[#185ABD] text-[#185ABD] font-semibold'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  Portrait Orientation
                </button>
                <button
                  onClick={() => setOrientation('landscape')}
                  className={`flex-1 py-1.5 px-2 rounded text-xs border text-center transition cursor-pointer ${
                    metadata.orientation === 'landscape'
                      ? 'bg-blue-50 border-[#185ABD] text-[#185ABD] font-semibold'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  Landscape Orientation
                </button>
              </div>
            </div>

            {/* Paper Size */}
            <div>
              <label className="text-[11px] font-medium text-slate-600 block mb-1">Paper Size</label>
              <div className="flex gap-2">
                <button
                  onClick={() => setPageSize('letter')}
                  className={`flex-1 py-1.5 px-2 rounded text-xs border text-center transition cursor-pointer ${
                    metadata.pageSize === 'letter'
                      ? 'bg-blue-50 border-[#185ABD] text-[#185ABD] font-semibold'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  Letter (8.5" × 11")
                </button>
                <button
                  onClick={() => setPageSize('a4')}
                  className={`flex-1 py-1.5 px-2 rounded text-xs border text-center transition cursor-pointer ${
                    metadata.pageSize === 'a4'
                      ? 'bg-blue-50 border-[#185ABD] text-[#185ABD] font-semibold'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  A4 (8.27" × 11.69")
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Live Sheet Print Preview (7 cols) */}
        <div className="lg:col-span-7 bg-slate-100 p-6 rounded-xl border border-slate-200 flex flex-col items-center justify-center min-h-[460px]">
          <span className="text-[11px] font-semibold text-slate-400 mb-2 uppercase tracking-wider">
            Print Preview (1 of 1)
          </span>
          <div
            className="bg-white shadow-xl border border-slate-300 p-8 rounded-xs text-slate-800 transition-all overflow-hidden relative"
            style={{
              width: metadata.orientation === 'landscape' ? '380px' : '280px',
              height: metadata.orientation === 'landscape' ? '240px' : '360px',
            }}
          >
            <div className="text-[10px] font-bold text-slate-900 border-b pb-1 mb-2 truncate">
              {metadata.title || 'Untitled Document'}
            </div>
            <div
              className="text-[7px] leading-tight text-slate-600 line-clamp-[16] overflow-hidden"
              dangerouslySetInnerHTML={{ __html: content }}
            />
            <div className="absolute bottom-2 right-4 text-[7px] text-slate-400">Page 1</div>
          </div>
        </div>
      </div>
    </div>
  );
};
