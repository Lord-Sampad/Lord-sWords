import React from 'react';
import { BookOpen, FileText, Globe } from 'lucide-react';
import { useDocumentStore } from '../../../store/documentStore';

export const ViewTab: React.FC = React.memo(() => {
  const {
    viewMode,
    setViewMode,
    isRulerVisible,
    toggleRuler,
    isDarkCanvas,
    toggleDarkCanvas,
    metadata,
    setZoom,
  } = useDocumentStore();

  return (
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
  );
});
ViewTab.displayName = 'ViewTab';
