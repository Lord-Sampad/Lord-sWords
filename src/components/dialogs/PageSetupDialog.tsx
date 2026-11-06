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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 select-none animate-in fade-in duration-100 no-print">
      <div className="bg-[#FBFBFA] dark:bg-[#202020] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-[#383838] rounded shadow-2xl border border-slate-300 w-full max-w-lg overflow-hidden text-slate-800 text-xs">
        {/* Titlebar */}
        <div className="bg-[#185ABD] dark:bg-[#2B2B2B] text-white dark:border-b dark:border-[#383838] px-4 py-2 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-white" />
            <span className="font-semibold text-xs">Page Setup</span>
          </div>
          <button
            onClick={() => setPageSetupDialogOpen(false)}
            className="p-1 hover:bg-white/20 rounded text-white transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Headers */}
        <div className="flex border-b border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-[#252526] px-3 pt-2 gap-1">
          <button
            onClick={() => setActiveTab('margins')}
            className={`px-3 py-1.5 text-xs font-medium rounded-t transition border-t border-x cursor-pointer ${
              activeTab === 'margins'
                ? 'bg-white dark:bg-[#1E1E1E] border-slate-300 dark:border-slate-700 text-[#185ABD] dark:text-blue-400 font-semibold -mb-px'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            Margins
          </button>
          <button
            onClick={() => setActiveTab('paper')}
            className={`px-3 py-1.5 text-xs font-medium rounded-t transition border-t border-x cursor-pointer ${
              activeTab === 'paper'
                ? 'bg-white dark:bg-[#1E1E1E] border-slate-300 dark:border-slate-700 text-[#185ABD] dark:text-blue-400 font-semibold -mb-px'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            Paper
          </button>
          <button
            onClick={() => setActiveTab('layout')}
            className={`px-3 py-1.5 text-xs font-medium rounded-t transition border-t border-x cursor-pointer ${
              activeTab === 'layout'
                ? 'bg-white dark:bg-[#1E1E1E] border-slate-300 dark:border-slate-700 text-[#185ABD] dark:text-blue-400 font-semibold -mb-px'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            Layout
          </button>
          <button
            onClick={() => setActiveTab('columns')}
            className={`px-3 py-1.5 text-xs font-medium rounded-t transition border-t border-x cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'columns'
                ? 'bg-white dark:bg-[#1E1E1E] border-slate-300 dark:border-slate-700 text-[#185ABD] dark:text-blue-400 font-semibold -mb-px'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <ColumnsIcon className="w-3.5 h-3.5" />
            <span>Columns</span>
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-4 space-y-4 max-h-[460px] overflow-y-auto bg-white">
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
        <div className="bg-slate-100 dark:bg-[#252526] px-4 py-2.5 border-t border-slate-200 dark:border-slate-700 flex items-center justify-end gap-2">
          <button
            onClick={() => setPageSetupDialogOpen(false)}
            className="px-4 py-1.5 bg-white dark:bg-[#2A2A2A] border border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700 rounded text-slate-700 dark:text-slate-200 text-xs transition cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={handleApply}
            className="px-5 py-1.5 bg-[#185ABD] dark:bg-[#2B2B2B] text-white dark:border-b dark:border-[#383838] hover:bg-[#104A9B] text-white font-semibold rounded text-xs transition shadow-xs cursor-pointer flex items-center gap-1.5"
          >
            <Check className="w-3.5 h-3.5" />
            <span>OK</span>
          </button>
        </div>
      </div>
    </div>
  );
};
