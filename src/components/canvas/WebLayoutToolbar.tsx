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
    <div className="sticky top-0 z-30 w-full bg-surface-primary/95 backdrop-blur-md border-b border-surface-border px-4 py-2 flex items-center justify-between text-xs text-surface-text shadow-2xs select-none no-print">
      <div className="flex items-center gap-2">
        <div className="w-5 h-5 rounded bg-brand-primary/10 text-brand-primary flex items-center justify-center">
          <Globe className="w-3.5 h-3.5" />
        </div>
        <span className="font-semibold text-surface-text">Web Layout View</span>
        <span className="text-[11px] text-surface-text-muted hidden sm:inline">
          (Continuous responsive editing, no page breaks)
        </span>
      </div>

      {/* Viewport Width Selector */}
      <div className="flex items-center gap-1 bg-surface-secondary p-0.5 rounded-lg border border-surface-border">
        <button
          onClick={() => setWebViewport('desktop')}
          className={`px-2 py-1 rounded-md text-[11px] font-medium flex items-center gap-1.5 transition cursor-pointer ${
            webViewport === 'desktop'
              ? 'bg-surface-primary text-brand-primary shadow-2xs font-semibold'
              : 'text-surface-text-muted hover:text-surface-text'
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
              ? 'bg-surface-primary text-brand-primary shadow-2xs font-semibold'
              : 'text-surface-text-muted hover:text-surface-text'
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
              ? 'bg-surface-primary text-brand-primary shadow-2xs font-semibold'
              : 'text-surface-text-muted hover:text-surface-text'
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
              ? 'bg-surface-primary text-brand-primary shadow-2xs font-semibold'
              : 'text-surface-text-muted hover:text-surface-text'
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
        className="flex items-center gap-1.5 px-2.5 py-1 text-surface-text hover:text-brand-primary hover:bg-surface-hover rounded-md transition font-medium cursor-pointer border border-surface-border shadow-2xs"
        title="Switch back to standard Print Layout"
      >
        <FileText className="w-3.5 h-3.5 text-surface-text-muted" />
        <span>Print Layout</span>
      </button>
    </div>
  );
});

WebLayoutToolbar.displayName = 'WebLayoutToolbar';
