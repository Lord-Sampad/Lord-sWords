import React from 'react';
import {
  Globe,
  Monitor,
  Tablet,
  Smartphone,
  Maximize2,
  FileText,
} from 'lucide-react';

export interface WebLayoutToolbarProps {
  webViewport: 'desktop' | 'tablet' | 'mobile' | 'fluid';
  setWebViewport: (viewport: 'desktop' | 'tablet' | 'mobile' | 'fluid') => void;
  onReturnToPrintView: () => void;
}

export const WebLayoutToolbar: React.FC<WebLayoutToolbarProps> = React.memo(({
  webViewport,
  setWebViewport,
  onReturnToPrintView,
}) => {
  return (
    <div className="sticky top-0 z-30 w-full bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 py-2 flex items-center justify-between text-xs text-slate-700 shadow-2xs select-none">
      <div className="flex items-center gap-2">
        <div className="w-5 h-5 rounded bg-blue-50 text-[#185ABD] flex items-center justify-center">
          <Globe className="w-3.5 h-3.5" />
        </div>
        <span className="font-semibold text-slate-800">Web Layout View</span>
        <span className="text-[11px] text-slate-400 hidden sm:inline">
          (Continuous responsive editing, no page breaks)
        </span>
      </div>

      {/* Viewport Width Selector */}
      <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg border border-slate-200">
        <button
          onClick={() => setWebViewport('desktop')}
          className={`px-2 py-1 rounded-md text-[11px] font-medium flex items-center gap-1.5 transition cursor-pointer ${
            webViewport === 'desktop'
              ? 'bg-white text-[#185ABD] shadow-2xs font-semibold'
              : 'text-slate-600 hover:text-slate-900'
          }`}
          title="Desktop Viewport (~960px)"
        >
          <Monitor className="w-3.5 h-3.5" />
          <span className="hidden md:inline">Desktop</span>
        </button>
        <button
          onClick={() => setWebViewport('tablet')}
          className={`px-2 py-1 rounded-md text-[11px] font-medium flex items-center gap-1.5 transition cursor-pointer ${
            webViewport === 'tablet'
              ? 'bg-white text-[#185ABD] shadow-2xs font-semibold'
              : 'text-slate-600 hover:text-slate-900'
          }`}
          title="Tablet Viewport (~740px)"
        >
          <Tablet className="w-3.5 h-3.5" />
          <span className="hidden md:inline">Tablet</span>
        </button>
        <button
          onClick={() => setWebViewport('mobile')}
          className={`px-2 py-1 rounded-md text-[11px] font-medium flex items-center gap-1.5 transition cursor-pointer ${
            webViewport === 'mobile'
              ? 'bg-white text-[#185ABD] shadow-2xs font-semibold'
              : 'text-slate-600 hover:text-slate-900'
          }`}
          title="Mobile Viewport (~390px)"
        >
          <Smartphone className="w-3.5 h-3.5" />
          <span className="hidden md:inline">Mobile</span>
        </button>
        <button
          onClick={() => setWebViewport('fluid')}
          className={`px-2 py-1 rounded-md text-[11px] font-medium flex items-center gap-1.5 transition cursor-pointer ${
            webViewport === 'fluid'
              ? 'bg-white text-[#185ABD] shadow-2xs font-semibold'
              : 'text-slate-600 hover:text-slate-900'
          }`}
          title="Fluid Full-Width (100%)"
        >
          <Maximize2 className="w-3.5 h-3.5" />
          <span className="hidden md:inline">Fluid</span>
        </button>
      </div>

      {/* Quick Return to Print View */}
      <button
        onClick={onReturnToPrintView}
        className="flex items-center gap-1.5 px-2.5 py-1 text-slate-700 hover:text-[#185ABD] hover:bg-slate-100 rounded-md transition font-medium cursor-pointer border border-slate-200 shadow-2xs"
        title="Switch back to standard Print Layout"
      >
        <FileText className="w-3.5 h-3.5 text-slate-500" />
        <span>Print Layout</span>
      </button>
    </div>
  );
});

WebLayoutToolbar.displayName = 'WebLayoutToolbar';
