import React, { useState, useEffect } from 'react';
import { X, FileText, Check, Columns as ColumnsIcon } from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';
import { PageOrientation, PageSize } from '../../types/document';
import { PageSetupMarginsTab } from './pagesetup/PageSetupMarginsTab';
import { PageSetupPaperTab } from './pagesetup/PageSetupPaperTab';
import { PageSetupLayoutTab } from './pagesetup/PageSetupLayoutTab';
import { PageSetupColumnsTab } from './pagesetup/PageSetupColumnsTab';
import { PageSetupPreview } from './pagesetup/PageSetupPreview';

export const PageSetupDialog: React.FC = () => {
  const {
    isPageSetupDialogOpen,
    pageSetupInitialTab,
    setPageSetupDialogOpen,
    metadata,
    setMargins,
    setOrientation,
    setPageSize,
    setColumns,
  } = useDocumentStore();

  const [activeTab, setActiveTab] = useState<'margins' | 'paper' | 'layout' | 'columns'>('margins');

  // Form states initialized from metadata
  const [top, setTop] = useState<number>(metadata.margins?.top ?? 1);
  const [bottom, setBottom] = useState<number>(metadata.margins?.bottom ?? 1);
  const [left, setLeft] = useState<number>(metadata.margins?.left ?? 1);
  const [right, setRight] = useState<number>(metadata.margins?.right ?? 1);
  const [orientationVal, setOrientationVal] = useState<PageOrientation>(
    metadata.orientation || 'portrait'
  );
  const [sizeVal, setSizeVal] = useState<PageSize>(metadata.pageSize || 'a4');
  const [differentFirstPage, setDifferentFirstPage] = useState(
    Boolean(metadata.differentFirstPage)
  );

  // Column states
  const [columnsVal, setColumnsVal] = useState<number>(metadata.columns ?? 1);
  const [columnGapVal, setColumnGapVal] = useState<string>(metadata.columnGap || '0.5in');
  const [columnLineBetweenVal, setColumnLineBetweenVal] = useState<boolean>(
    metadata.columnLineBetween !== false
  );
  const [columnPresetVal, setColumnPresetVal] = useState<'one' | 'two' | 'three' | 'left' | 'right'>(
    metadata.columnPreset || (metadata.columns === 2 ? 'two' : metadata.columns === 3 ? 'three' : 'one')
  );
  const [equalWidth, setEqualWidth] = useState<boolean>(true);

  // When opening, respect initialTab if provided
  useEffect(() => {
    if (isPageSetupDialogOpen) {
      if (pageSetupInitialTab) {
        setActiveTab(pageSetupInitialTab);
      }
      setTop(metadata.margins?.top ?? 1);
      setBottom(metadata.margins?.bottom ?? 1);
      setLeft(metadata.margins?.left ?? 1);
      setRight(metadata.margins?.right ?? 1);
      setOrientationVal(metadata.orientation || 'portrait');
      setSizeVal(metadata.pageSize || 'a4');
      setDifferentFirstPage(Boolean(metadata.differentFirstPage));
      setColumnsVal(metadata.columns ?? 1);
      setColumnGapVal(metadata.columnGap || '0.5in');
      setColumnLineBetweenVal(metadata.columnLineBetween !== false);
      setColumnPresetVal(
        metadata.columnPreset || (metadata.columns === 2 ? 'two' : metadata.columns === 3 ? 'three' : 'one')
      );
    }
  }, [isPageSetupDialogOpen, pageSetupInitialTab, metadata]);

  if (!isPageSetupDialogOpen) return null;

  const handlePresetSelect = (preset: 'one' | 'two' | 'three' | 'left' | 'right') => {
    setColumnPresetVal(preset);
    switch (preset) {
      case 'one':
        setColumnsVal(1);
        break;
      case 'two':
        setColumnsVal(2);
        break;
      case 'three':
        setColumnsVal(3);
        break;
      case 'left':
        setColumnsVal(2);
        setColumnGapVal('0.35in');
        setEqualWidth(false);
        break;
      case 'right':
        setColumnsVal(2);
        setColumnGapVal('0.35in');
        setEqualWidth(false);
        break;
    }
  };

  const handleApply = () => {
    setMargins({
      top: Math.max(0.1, Number(top) || 1),
      bottom: Math.max(0.1, Number(bottom) || 1),
      left: Math.max(0.1, Number(left) || 1),
      right: Math.max(0.1, Number(right) || 1),
    });
    setOrientation(orientationVal);
    setPageSize(sizeVal);
    setColumns(columnsVal, columnGapVal, columnLineBetweenVal, columnPresetVal);
    useDocumentStore.setState((s) => ({
      metadata: { ...s.metadata, differentFirstPage },
      hasUnsavedChanges: true,
    }));
    setPageSetupDialogOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 select-none anim-fade backdrop-blur-xs no-print">
      <div className="bg-dialog-bg text-dialog-text border border-dialog-border rounded shadow-2xl w-full max-w-lg overflow-hidden text-xs anim-modal-pop">
        {/* Titlebar */}
        <div className="bg-dialog-header-bg text-dialog-header-text border-b border-dialog-border px-4 py-2.5 flex items-center justify-between select-none">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-brand-primary shrink-0" />
            <span className="font-semibold text-xs tracking-wide">Page Setup</span>
          </div>
          <button
            onClick={() => setPageSetupDialogOpen(false)}
            className="w-7 h-7 flex items-center justify-center rounded text-dialog-text-muted hover:text-dialog-text hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Headers */}
        <div className="flex border-b border-dialog-border bg-dialog-panel-bg px-3 pt-2 gap-1">
          <button
            onClick={() => setActiveTab('margins')}
            className={`px-3 py-1.5 text-xs font-medium rounded-t transition border-t border-x cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'margins'
                ? 'bg-dialog-bg border-dialog-border text-brand-primary font-semibold -mb-px'
                : 'border-transparent text-dialog-text-muted hover:text-dialog-text'
            }`}
          >
            {activeTab === 'margins' && <Check className="w-3.5 h-3.5 text-brand-primary" />}
            <span>Margins</span>
          </button>
          <button
            onClick={() => setActiveTab('paper')}
            className={`px-3 py-1.5 text-xs font-medium rounded-t transition border-t border-x cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'paper'
                ? 'bg-dialog-bg border-dialog-border text-brand-primary font-semibold -mb-px'
                : 'border-transparent text-dialog-text-muted hover:text-dialog-text'
            }`}
          >
            {activeTab === 'paper' && <Check className="w-3.5 h-3.5 text-brand-primary" />}
            <span>Paper</span>
          </button>
          <button
            onClick={() => setActiveTab('layout')}
            className={`px-3 py-1.5 text-xs font-medium rounded-t transition border-t border-x cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'layout'
                ? 'bg-dialog-bg border-dialog-border text-brand-primary font-semibold -mb-px'
                : 'border-transparent text-dialog-text-muted hover:text-dialog-text'
            }`}
          >
            {activeTab === 'layout' && <Check className="w-3.5 h-3.5 text-brand-primary" />}
            <span>Layout</span>
          </button>
          <button
            onClick={() => setActiveTab('columns')}
            className={`px-3 py-1.5 text-xs font-medium rounded-t transition border-t border-x cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'columns'
                ? 'bg-dialog-bg border-dialog-border text-brand-primary font-semibold -mb-px'
                : 'border-transparent text-dialog-text-muted hover:text-dialog-text'
            }`}
          >
            {activeTab === 'columns' ? <Check className="w-3.5 h-3.5 text-brand-primary" /> : <ColumnsIcon className="w-3.5 h-3.5" />}
            <span>Columns</span>
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-4 space-y-4 max-h-[460px] overflow-y-auto bg-dialog-bg text-dialog-text">
          {activeTab === 'margins' && (
            <PageSetupMarginsTab
              top={top}
              setTop={setTop}
              bottom={bottom}
              setBottom={setBottom}
              left={left}
              setLeft={setLeft}
              right={right}
              setRight={setRight}
              orientationVal={orientationVal}
              setOrientationVal={setOrientationVal}
            />
          )}

          {activeTab === 'paper' && (
            <PageSetupPaperTab
              sizeVal={sizeVal}
              setSizeVal={setSizeVal}
            />
          )}

          {activeTab === 'layout' && (
            <PageSetupLayoutTab
              differentFirstPage={differentFirstPage}
              setDifferentFirstPage={setDifferentFirstPage}
              columnsVal={columnsVal}
              columnGapVal={columnGapVal}
              columnLineBetweenVal={columnLineBetweenVal}
              onGoToColumns={() => setActiveTab('columns')}
            />
          )}

          {activeTab === 'columns' && (
            <PageSetupColumnsTab
              columnsVal={columnsVal}
              setColumnsVal={setColumnsVal}
              columnGapVal={columnGapVal}
              setColumnGapVal={setColumnGapVal}
              columnLineBetweenVal={columnLineBetweenVal}
              setColumnLineBetweenVal={setColumnLineBetweenVal}
              columnPresetVal={columnPresetVal}
              setColumnPresetVal={setColumnPresetVal}
              equalWidth={equalWidth}
              setEqualWidth={setEqualWidth}
              onPresetSelect={handlePresetSelect}
            />
          )}

          {/* Mini Live Preview Box */}
          <PageSetupPreview
            top={top}
            bottom={bottom}
            left={left}
            right={right}
            orientationVal={orientationVal}
            sizeVal={sizeVal}
            columnsVal={columnsVal}
            columnGapVal={columnGapVal}
            columnPresetVal={columnPresetVal}
            columnLineBetweenVal={columnLineBetweenVal}
          />
        </div>

        {/* Footer Buttons */}
        <div className="bg-dialog-footer-bg px-4 py-2.5 border-t border-dialog-footer-border flex items-center justify-end gap-2">
          <button
            onClick={() => setPageSetupDialogOpen(false)}
            className="px-4 py-1.5 bg-dialog-btn-secondary-bg hover:bg-dialog-btn-secondary-hover border border-dialog-btn-secondary-border rounded text-dialog-btn-secondary-text text-xs transition cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={handleApply}
            className="px-5 py-1.5 bg-brand-primary hover:bg-brand-primary-hover text-white font-semibold rounded text-xs transition shadow-xs cursor-pointer flex items-center gap-1.5"
          >
            <Check className="w-3.5 h-3.5" />
            <span>OK</span>
          </button>
        </div>
      </div>
    </div>
  );
};
