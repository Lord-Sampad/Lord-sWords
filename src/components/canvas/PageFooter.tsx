import React from 'react';
import { DocumentMetadata } from '../../types/document';
import { formatPageNumber } from '../../store/documentStore';

export interface PageFooterProps {
  pageIndex: number;
  pageNum: number;
  totalPagesCount: number;
  metadata: DocumentMetadata;
  onOpenPageNumberModal: () => void;
}

export const PageFooter: React.FC<PageFooterProps> = React.memo(({
  pageIndex,
  pageNum,
  totalPagesCount,
  metadata,
  onOpenPageNumberModal,
}) => {
  const isFirstPage = pageIndex === 0;
  const isSuppressedOnFirst = metadata.differentFirstPage && isFirstPage;
  const hasExplicitFooter = Boolean(metadata.footerText && metadata.footerText.trim().length > 0);
  const hasPageNumber = metadata.pageNumberFormat && metadata.pageNumberFormat !== 'none';
  const shouldRenderFooter = !isSuppressedOnFirst && (metadata.showFooter || hasExplicitFooter || hasPageNumber);

  if (!shouldRenderFooter) return null;

  const stylePreset = metadata.footerStyle || 'classic';
  let borderClass = 'border-t border-slate-200/70 pt-1';
  if (stylePreset === 'accent_bar') borderClass = 'border-t-2 border-brand-primary pt-1';
  else if (stylePreset === 'banded') borderClass = 'bg-slate-100/80 px-2.5 py-1 rounded';
  else if (stylePreset === 'minimal') borderClass = 'pt-1';

  const bottomDistPx = metadata.footerDistanceFromBottom ? metadata.footerDistanceFromBottom * 96 : 16;

  return (
    <div
      style={{ bottom: `${bottomDistPx}px` }}
      className={`absolute left-8 right-8 flex items-center justify-between text-[11px] text-slate-400 select-none ${borderClass} no-print`}
    >
      <span className="text-slate-500 font-medium">
        {metadata.footerText || ''}
      </span>
      {hasPageNumber && (
        <button
          onClick={onOpenPageNumberModal}
          className={`font-mono text-slate-500 hover:text-brand-primary hover:bg-slate-100 px-1.5 py-0.5 rounded transition ${
            metadata.pageNumberPosition === 'left'
              ? 'order-first'
              : metadata.pageNumberPosition === 'center'
              ? 'mx-auto'
              : 'ml-auto'
          }`}
          title="Click to change page numbering format"
        >
          {formatPageNumber(metadata.pageNumberFormat, pageNum, totalPagesCount)}
        </button>
      )}
    </div>
  );
});

PageFooter.displayName = 'PageFooter';
