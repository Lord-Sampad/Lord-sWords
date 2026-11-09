import React from 'react';
import { DocumentMetadata } from '../../types/document';

export interface PageHeaderProps {
  pageIndex: number;
  pageNum: number;
  totalPagesCount: number;
  metadata: DocumentMetadata;
}

export const PageHeader: React.FC<PageHeaderProps> = React.memo(({
  pageIndex,
  pageNum,
  totalPagesCount,
  metadata,
}) => {
  const isFirstPage = pageIndex === 0;
  const isSuppressedOnFirst = metadata.differentFirstPage && isFirstPage;
  const hasExplicitHeader = Boolean(metadata.headerText && metadata.headerText.trim().length > 0);
  const shouldRenderHeader = !isSuppressedOnFirst && (metadata.showHeader || hasExplicitHeader);

  if (!shouldRenderHeader) return null;

  const stylePreset = metadata.headerStyle || 'classic';
  let borderClass = 'border-b border-slate-200/70 pb-1';
  if (stylePreset === 'accent_bar') borderClass = 'border-b-2 border-brand-primary pb-1';
  else if (stylePreset === 'double_line') borderClass = 'border-b-2 border-double border-slate-300 pb-1';
  else if (stylePreset === 'banded') borderClass = 'bg-slate-100/80 px-2.5 py-1 rounded';
  else if (stylePreset === 'minimal') borderClass = 'pb-1';

  const topDistPx = metadata.headerDistanceFromTop ? metadata.headerDistanceFromTop * 96 : 16;

  return (
    <div
      style={{ top: `${topDistPx}px` }}
      className={`absolute left-8 right-8 flex items-center justify-between text-[11px] text-slate-400 select-none ${borderClass} no-print`}
    >
      <span className="italic font-medium text-slate-600">
        {metadata.headerText || metadata.title}
      </span>
      <span className="uppercase text-[9px] tracking-wider text-slate-400">
        Page {pageNum} of {totalPagesCount}
      </span>
    </div>
  );
});

PageHeader.displayName = 'PageHeader';
