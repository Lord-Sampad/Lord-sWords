import React, { useEffect, useState } from 'react';
import { ArrowLeft, BookOpen, Sun, Moon, Coffee, Maximize2, Minimize2 } from 'lucide-react';

interface ReadModeViewProps {
  content: string;
  onExitReadMode: () => void;
}

export const ReadModeView: React.FC<ReadModeViewProps> = ({
  content,
  onExitReadMode,
}) => {
  const [pageColor, setPageColor] = useState<'default' | 'sepia' | 'dark'>('default');
  const [columnLayout, setColumnLayout] = useState<'single' | 'two-column'>('single');

  // Handle Escape key to exit Read Mode
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onExitReadMode();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onExitReadMode]);

  const bgContainer =
    pageColor === 'dark'
      ? 'bg-[#181818]'
      : pageColor === 'sepia'
      ? 'bg-[#EFE7D5]'
      : 'bg-[#505050]';

  const sheetBg =
    pageColor === 'dark'
      ? 'bg-[#252526] text-[#E0E0E0] border-[#383838]'
      : pageColor === 'sepia'
      ? 'bg-[#FBF0D9] text-[#3D3028] border-[#DFD5BE]'
      : 'bg-white text-[#222222] border-slate-200';

  return (
    <div className={`flex-1 flex flex-col h-full overflow-hidden select-none transition-colors duration-200 ${bgContainer}`}>
      {/* 1. Word 365 Read Mode Top Command Bar */}
      <div className="h-10 bg-[#2B2B2B] text-white px-4 flex items-center justify-between text-xs shrink-0 shadow-md border-b border-black/30">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 font-semibold text-slate-200">
            <BookOpen className="w-4 h-4 text-sky-400" />
            <span>Read Mode</span>
          </div>

          <div className="h-4 w-[1px] bg-white/20" />

          {/* Page Color Switcher */}
          <div className="flex items-center gap-1">
            <button
              onClick={() => setPageColor('default')}
              className={`p-1 rounded transition cursor-pointer ${
                pageColor === 'default' ? 'bg-white/25 text-white' : 'text-white/70 hover:bg-white/10 hover:text-white'
              }`}
              title="Page Color: White (Default)"
            >
              <Sun className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setPageColor('sepia')}
              className={`p-1 rounded transition cursor-pointer ${
                pageColor === 'sepia' ? 'bg-white/25 text-amber-300' : 'text-white/70 hover:bg-white/10 hover:text-white'
              }`}
              title="Page Color: Sepia"
            >
              <Coffee className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setPageColor('dark')}
              className={`p-1 rounded transition cursor-pointer ${
                pageColor === 'dark' ? 'bg-white/25 text-sky-300' : 'text-white/70 hover:bg-white/10 hover:text-white'
              }`}
              title="Page Color: Inverse (Dark)"
            >
              <Moon className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="h-4 w-[1px] bg-white/20" />

          {/* Column Layout */}
          <div className="flex items-center gap-1">
            <button
              onClick={() => setColumnLayout('single')}
              className={`px-2 py-0.5 rounded text-[11px] transition cursor-pointer ${
                columnLayout === 'single' ? 'bg-white/25 text-white font-semibold' : 'text-white/70 hover:bg-white/10'
              }`}
            >
              Paper
            </button>
            <button
              onClick={() => setColumnLayout('two-column')}
              className={`px-2 py-0.5 rounded text-[11px] transition cursor-pointer ${
                columnLayout === 'two-column' ? 'bg-white/25 text-white font-semibold' : 'text-white/70 hover:bg-white/10'
              }`}
            >
              2 Columns
            </button>
          </div>
        </div>

        {/* Exit Button */}
        <button
          onClick={onExitReadMode}
          className="flex items-center gap-1.5 px-3 py-1 bg-white/15 hover:bg-white/25 text-white rounded text-xs font-medium cursor-pointer transition"
          title="Exit to Print Layout (Esc)"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Exit Read Mode (Esc)</span>
        </button>
      </div>

      {/* 2. Reading Stage */}
      <div className="flex-1 overflow-y-auto p-6 md:p-12 flex justify-center">
        <div
          className={`w-full max-w-4xl p-8 md:p-16 shadow-2xl rounded-sm border min-h-full transition-colors duration-200 ${sheetBg} ${
            columnLayout === 'two-column' ? 'columns-1 md:columns-2 gap-12' : ''
          }`}
        >
          <div
            className="prose max-w-none font-serif text-[15px] leading-relaxed select-text"
            dangerouslySetInnerHTML={{ __html: content || '<p>Document is currently blank.</p>' }}
          />
        </div>
      </div>
    </div>
  );
};
