import React, { useState, useEffect } from 'react';
import { X, FileText, Check, Columns as ColumnsIcon } from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';
import { PageOrientation, PageSize } from '../../types/document';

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

  const isLandscape = orientationVal === 'landscape';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 select-none animate-in fade-in duration-100 no-print">
      <div className="bg-[#FBFBFA] dark:bg-[#202020] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-[#383838] rounded shadow-2xl border border-slate-300 w-full max-w-lg overflow-hidden text-slate-800 text-xs">
        {/* Titlebar */}
        <div className="bg-[#185ABD] dark:bg-[#2B2B2B] text-white dark:border-b dark:border-[#383838] text-white px-4 py-2 flex items-center justify-between">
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
          {/* 1. MARGINS TAB */}
          {activeTab === 'margins' && (
            <div className="space-y-4">
              <div className="border border-slate-200 rounded p-3 relative">
                <span className="absolute -top-2.5 left-2 bg-white px-1 text-[11px] font-semibold text-slate-700">
                  Margins
                </span>
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-slate-600">Top:</label>
                    <div className="flex items-center border border-slate-300 dark:border-slate-700 rounded px-1.5 py-0.5 bg-white dark:bg-[#2A2A2A] text-slate-800 dark:text-slate-100 w-24">
                      <input
                        type="number"
                        step="0.1"
                        min="0.1"
                        max="5"
                        value={top}
                        onChange={(e) => setTop(parseFloat(e.target.value) || 0)}
                        className="w-full text-right outline-none text-xs"
                      />
                      <span className="text-slate-400 ml-1">"</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-slate-600">Bottom:</label>
                    <div className="flex items-center border border-slate-300 dark:border-slate-700 rounded px-1.5 py-0.5 bg-white dark:bg-[#2A2A2A] text-slate-800 dark:text-slate-100 w-24">
                      <input
                        type="number"
                        step="0.1"
                        min="0.1"
                        max="5"
                        value={bottom}
                        onChange={(e) => setBottom(parseFloat(e.target.value) || 0)}
                        className="w-full text-right outline-none text-xs"
                      />
                      <span className="text-slate-400 ml-1">"</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-slate-600">Left:</label>
                    <div className="flex items-center border border-slate-300 dark:border-slate-700 rounded px-1.5 py-0.5 bg-white dark:bg-[#2A2A2A] text-slate-800 dark:text-slate-100 w-24">
                      <input
                        type="number"
                        step="0.1"
                        min="0.1"
                        max="5"
                        value={left}
                        onChange={(e) => setLeft(parseFloat(e.target.value) || 0)}
                        className="w-full text-right outline-none text-xs"
                      />
                      <span className="text-slate-400 ml-1">"</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-slate-600">Right:</label>
                    <div className="flex items-center border border-slate-300 dark:border-slate-700 rounded px-1.5 py-0.5 bg-white dark:bg-[#2A2A2A] text-slate-800 dark:text-slate-100 w-24">
                      <input
                        type="number"
                        step="0.1"
                        min="0.1"
                        max="5"
                        value={right}
                        onChange={(e) => setRight(parseFloat(e.target.value) || 0)}
                        className="w-full text-right outline-none text-xs"
                      />
                      <span className="text-slate-400 ml-1">"</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Orientation Group */}
              <div className="border border-slate-200 rounded p-3 relative">
                <span className="absolute -top-2.5 left-2 bg-white px-1 text-[11px] font-semibold text-slate-700">
                  Orientation
                </span>
                <div className="flex items-center gap-4 pt-1">
                  <button
                    type="button"
                    onClick={() => setOrientationVal('portrait')}
                    className={`flex flex-col items-center gap-1.5 p-2.5 rounded border transition cursor-pointer flex-1 ${
                      orientationVal === 'portrait'
                        ? 'border-[#185ABD] bg-blue-50/50 text-[#185ABD] ring-1 ring-[#185ABD]'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="w-8 h-11 border-2 border-slate-400 rounded-xs bg-white shadow-xs flex flex-col p-1 gap-0.5">
                      <div className="w-full h-1 bg-slate-300 rounded-full" />
                      <div className="w-3/4 h-1 bg-slate-200 rounded-full" />
                      <div className="w-full h-1 bg-slate-200 rounded-full" />
                    </div>
                    <span className="text-xs font-medium">Portrait</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setOrientationVal('landscape')}
                    className={`flex flex-col items-center gap-1.5 p-2.5 rounded border transition cursor-pointer flex-1 ${
                      orientationVal === 'landscape'
                        ? 'border-[#185ABD] bg-blue-50/50 text-[#185ABD] ring-1 ring-[#185ABD]'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="w-11 h-8 border-2 border-slate-400 rounded-xs bg-white shadow-xs flex flex-col p-1 gap-0.5">
                      <div className="w-full h-1 bg-slate-300 rounded-full" />
                      <div className="w-3/4 h-1 bg-slate-200 rounded-full" />
                    </div>
                    <span className="text-xs font-medium">Landscape</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 2. PAPER TAB */}
          {activeTab === 'paper' && (
            <div className="space-y-4">
              <div className="border border-slate-200 rounded p-3 relative">
                <span className="absolute -top-2.5 left-2 bg-white px-1 text-[11px] font-semibold text-slate-700">
                  Paper Size
                </span>
                <div className="space-y-3 pt-1">
                  <div>
                    <label className="text-slate-600 block mb-1">Paper size:</label>
                    <select
                      value={sizeVal}
                      onChange={(e) => setSizeVal(e.target.value as PageSize)}
                      className="w-full border border-slate-300 rounded p-1.5 bg-white dark:bg-[#202020] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-[#383838] text-xs text-slate-700 outline-none focus:border-[#185ABD]"
                    >
                      <option value="letter">Letter (8.5" × 11")</option>
                      <option value="legal">Legal (8.5" × 14")</option>
                      <option value="executive">Executive (7.25" × 10.5")</option>
                      <option value="a4">A4 (8.27" × 11.69" / 210 × 297 mm)</option>
                      <option value="a5">A5 (5.83" × 8.27" / 148 × 210 mm)</option>
                      <option value="a3">A3 (11.69" × 16.54" / 297 × 420 mm)</option>
                      <option value="b5">B5 (7.17" × 10.12" / 182 × 257 mm)</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-600">Standard Width:</span>
                      <span className="font-semibold text-slate-800">
                        {sizeVal === 'letter' || sizeVal === 'legal' ? '8.5"' : sizeVal === 'a4' ? '8.27"' : sizeVal === 'a5' ? '5.83"' : '7.25"'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-600">Standard Height:</span>
                      <span className="font-semibold text-slate-800">
                        {sizeVal === 'letter' ? '11"' : sizeVal === 'legal' ? '14"' : sizeVal === 'a4' ? '11.69"' : sizeVal === 'a5' ? '8.27"' : '10.5"'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 3. LAYOUT TAB */}
          {activeTab === 'layout' && (
            <div className="space-y-4">
              <div className="border border-slate-200 rounded p-3 relative">
                <span className="absolute -top-2.5 left-2 bg-white px-1 text-[11px] font-semibold text-slate-700">
                  Section & Page
                </span>
                <div className="space-y-3 pt-1">
                  <div>
                    <label className="text-slate-600 block mb-1">Section start:</label>
                    <select className="w-full border border-slate-300 rounded p-1.5 bg-white dark:bg-[#202020] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-[#383838] text-xs text-slate-700 outline-none">
                      <option>New page</option>
                      <option>Continuous</option>
                      <option>Even page</option>
                      <option>Odd page</option>
                    </select>
                  </div>

                  <div className="pt-2 border-t border-slate-100">
                    <label className="flex items-center gap-2 cursor-pointer text-slate-700">
                      <input
                        type="checkbox"
                        checked={differentFirstPage}
                        onChange={(e) => setDifferentFirstPage(e.target.checked)}
                        className="rounded text-[#185ABD] focus:ring-0"
                      />
                      <span>Different first page header and footer</span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Quick Columns summary link under Layout */}
              <div className="border border-slate-200 rounded p-3 relative">
                <span className="absolute -top-2.5 left-2 bg-white px-1 text-[11px] font-semibold text-slate-700">
                  Document Columns
                </span>
                <div className="flex items-center justify-between pt-1">
                  <div>
                    <span className="font-semibold text-slate-800 block">
                      {columnsVal === 1 ? '1 Column (Standard)' : `${columnsVal} Columns`}
                    </span>
                    <span className="text-[10px] text-slate-500">
                      Gap: {columnGapVal} {columnLineBetweenVal ? '· Line Between' : ''}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('columns')}
                    className="px-2.5 py-1 bg-blue-50 text-[#185ABD] hover:bg-blue-100 font-semibold rounded text-xs transition cursor-pointer"
                  >
                    Configure Columns...
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 4. COLUMNS TAB (FULL MS WORD 365 SPECIFICATION) */}
          {activeTab === 'columns' && (
            <div className="space-y-4 animate-in fade-in duration-100">
              {/* Presets Gallery */}
              <div className="border border-slate-200 rounded p-3 relative">
                <span className="absolute -top-2.5 left-2 bg-white px-1 text-[11px] font-semibold text-slate-700">
                  Presets
                </span>
                <div className="grid grid-cols-5 gap-2 pt-1">
                  {/* One */}
                  <button
                    type="button"
                    onClick={() => handlePresetSelect('one')}
                    className={`flex flex-col items-center gap-1.5 p-2 rounded border transition cursor-pointer ${
                      columnPresetVal === 'one' && columnsVal === 1
                        ? 'border-[#185ABD] bg-blue-50/60 ring-1 ring-[#185ABD] text-[#185ABD]'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="w-8 h-10 border border-slate-400 bg-white p-1 flex flex-col justify-center gap-0.5 shadow-2xs">
                      <div className="w-full h-1 bg-slate-300" />
                      <div className="w-full h-1 bg-slate-200" />
                      <div className="w-full h-1 bg-slate-200" />
                      <div className="w-full h-1 bg-slate-200" />
                    </div>
                    <span className="text-[10.5px] font-medium">One</span>
                  </button>

                  {/* Two */}
                  <button
                    type="button"
                    onClick={() => handlePresetSelect('two')}
                    className={`flex flex-col items-center gap-1.5 p-2 rounded border transition cursor-pointer ${
                      columnPresetVal === 'two' && columnsVal === 2
                        ? 'border-[#185ABD] bg-blue-50/60 ring-1 ring-[#185ABD] text-[#185ABD]'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="w-8 h-10 border border-slate-400 bg-white p-1 flex justify-between gap-1 shadow-2xs">
                      <div className="flex-1 flex flex-col justify-center gap-0.5">
                        <div className="w-full h-1 bg-slate-300" />
                        <div className="w-full h-1 bg-slate-200" />
                        <div className="w-full h-1 bg-slate-200" />
                      </div>
                      <div className="flex-1 flex flex-col justify-center gap-0.5">
                        <div className="w-full h-1 bg-slate-300" />
                        <div className="w-full h-1 bg-slate-200" />
                        <div className="w-full h-1 bg-slate-200" />
                      </div>
                    </div>
                    <span className="text-[10.5px] font-medium">Two</span>
                  </button>

                  {/* Three */}
                  <button
                    type="button"
                    onClick={() => handlePresetSelect('three')}
                    className={`flex flex-col items-center gap-1.5 p-2 rounded border transition cursor-pointer ${
                      columnPresetVal === 'three' && columnsVal === 3
                        ? 'border-[#185ABD] bg-blue-50/60 ring-1 ring-[#185ABD] text-[#185ABD]'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="w-8 h-10 border border-slate-400 bg-white p-0.5 flex justify-between gap-0.5 shadow-2xs">
                      <div className="flex-1 flex flex-col justify-center gap-0.5">
                        <div className="w-full h-1 bg-slate-300" />
                        <div className="w-full h-1 bg-slate-200" />
                      </div>
                      <div className="flex-1 flex flex-col justify-center gap-0.5">
                        <div className="w-full h-1 bg-slate-300" />
                        <div className="w-full h-1 bg-slate-200" />
                      </div>
                      <div className="flex-1 flex flex-col justify-center gap-0.5">
                        <div className="w-full h-1 bg-slate-300" />
                        <div className="w-full h-1 bg-slate-200" />
                      </div>
                    </div>
                    <span className="text-[10.5px] font-medium">Three</span>
                  </button>

                  {/* Left */}
                  <button
                    type="button"
                    onClick={() => handlePresetSelect('left')}
                    className={`flex flex-col items-center gap-1.5 p-2 rounded border transition cursor-pointer ${
                      columnPresetVal === 'left'
                        ? 'border-[#185ABD] bg-blue-50/60 ring-1 ring-[#185ABD] text-[#185ABD]'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="w-8 h-10 border border-slate-400 bg-white p-1 flex justify-between gap-1 shadow-2xs">
                      <div className="w-2 flex flex-col justify-center gap-0.5">
                        <div className="w-full h-1 bg-slate-300" />
                        <div className="w-full h-1 bg-slate-200" />
                      </div>
                      <div className="flex-1 flex flex-col justify-center gap-0.5">
                        <div className="w-full h-1 bg-slate-300" />
                        <div className="w-full h-1 bg-slate-200" />
                      </div>
                    </div>
                    <span className="text-[10.5px] font-medium">Left</span>
                  </button>

                  {/* Right */}
                  <button
                    type="button"
                    onClick={() => handlePresetSelect('right')}
                    className={`flex flex-col items-center gap-1.5 p-2 rounded border transition cursor-pointer ${
                      columnPresetVal === 'right'
                        ? 'border-[#185ABD] bg-blue-50/60 ring-1 ring-[#185ABD] text-[#185ABD]'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="w-8 h-10 border border-slate-400 bg-white p-1 flex justify-between gap-1 shadow-2xs">
                      <div className="flex-1 flex flex-col justify-center gap-0.5">
                        <div className="w-full h-1 bg-slate-300" />
                        <div className="w-full h-1 bg-slate-200" />
                      </div>
                      <div className="w-2 flex flex-col justify-center gap-0.5">
                        <div className="w-full h-1 bg-slate-300" />
                        <div className="w-full h-1 bg-slate-200" />
                      </div>
                    </div>
                    <span className="text-[10.5px] font-medium">Right</span>
                  </button>
                </div>
              </div>

              {/* Number of columns & Line between */}
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center justify-between border border-slate-200 rounded p-2.5">
                  <label className="text-slate-700 font-medium">Number of columns:</label>
                  <div className="flex items-center border border-slate-300 dark:border-slate-700 rounded px-2 py-0.5 bg-white dark:bg-[#2A2A2A] text-slate-800 dark:text-slate-100 w-20 justify-between">
                    <span className="font-semibold text-slate-800">{columnsVal}</span>
                    <div className="flex flex-col -space-y-0.5">
                      <button
                        type="button"
                        onClick={() => {
                          const next = Math.min(4, columnsVal + 1);
                          setColumnsVal(next);
                          setColumnPresetVal(next === 1 ? 'one' : next === 2 ? 'two' : 'three');
                        }}
                        className="hover:text-blue-600 text-slate-400 p-0 text-[8px] leading-none"
                      >
                        ▲
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const next = Math.max(1, columnsVal - 1);
                          setColumnsVal(next);
                          setColumnPresetVal(next === 1 ? 'one' : next === 2 ? 'two' : 'three');
                        }}
                        className="hover:text-blue-600 text-slate-400 p-0 text-[8px] leading-none"
                      >
                        ▼
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex items-center border border-slate-200 rounded p-2.5">
                  <label className="flex items-center gap-2 cursor-pointer text-slate-700 select-none">
                    <input
                      type="checkbox"
                      checked={columnLineBetweenVal}
                      onChange={(e) => setColumnLineBetweenVal(e.target.checked)}
                      className="rounded text-[#185ABD] focus:ring-0"
                    />
                    <span className="font-medium">Line between columns</span>
                  </label>
                </div>
              </div>

              {/* Width and Spacing */}
              <div className="border border-slate-200 rounded p-3 relative space-y-2.5">
                <span className="absolute -top-2.5 left-2 bg-white px-1 text-[11px] font-semibold text-slate-700">
                  Width and Spacing
                </span>
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-slate-600">Column spacing (Gap):</label>
                    <select
                      value={columnGapVal}
                      onChange={(e) => setColumnGapVal(e.target.value)}
                      className="border border-slate-300 dark:border-slate-700 rounded px-2 py-1 bg-white dark:bg-[#2A2A2A] text-slate-800 dark:text-slate-100 text-xs outline-none focus:border-[#185ABD]"
                    >
                      <option value="0.25in">0.25 in (Narrow)</option>
                      <option value="0.35in">0.35 in</option>
                      <option value="0.5in">0.5 in (Standard)</option>
                      <option value="0.75in">0.75 in</option>
                      <option value="1.0in">1.0 in (Wide)</option>
                    </select>
                  </div>

                  <div className="flex items-center">
                    <label className="flex items-center gap-2 cursor-pointer text-slate-700 select-none">
                      <input
                        type="checkbox"
                        checked={equalWidth}
                        onChange={(e) => setEqualWidth(e.target.checked)}
                        className="rounded text-[#185ABD] focus:ring-0"
                      />
                      <span>Equal column width</span>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Mini Live Preview Box (Reflects Margins, Orientation, and Columns in real-time) */}
          <div className="border border-slate-200 rounded p-2.5 bg-slate-50 flex items-center justify-between dark:bg-[#252526] dark:border-slate-700">
            <div>
              <span className="font-semibold text-slate-700 block text-[11px]">Preview</span>
              <span className="text-slate-500 text-[10px]">
                {orientationVal.toUpperCase()} · {sizeVal.toUpperCase()} ·{' '}
                {columnsVal === 1 ? '1 Column' : `${columnsVal} Columns (${columnGapVal} gap)`}
              </span>
            </div>
            <div
              className={`border border-slate-300 bg-white shadow-xs transition-all relative ${
                isLandscape ? 'w-20 h-14' : 'w-14 h-20'
              }`}
            >
              {/* Margin border representation */}
              <div
                style={{
                  top: `${Math.min(10, top * 4)}px`,
                  bottom: `${Math.min(10, bottom * 4)}px`,
                  left: `${Math.min(10, left * 4)}px`,
                  right: `${Math.min(10, right * 4)}px`,
                }}
                className="absolute border border-dashed border-[#185ABD]/60 bg-blue-50/20 p-0.5 overflow-hidden flex gap-1 justify-between"
              >
                {/* 1 Column preview */}
                {columnsVal === 1 && (
                  <div className="w-full flex flex-col justify-center gap-0.5">
                    <div className="w-full h-0.5 bg-slate-300" />
                    <div className="w-3/4 h-0.5 bg-slate-200" />
                    <div className="w-4/5 h-0.5 bg-slate-200" />
                  </div>
                )}

                {/* 2 Columns preview */}
                {columnsVal === 2 && (
                  <>
                    <div className={`${columnPresetVal === 'left' ? 'w-1/3' : columnPresetVal === 'right' ? 'w-2/3' : 'flex-1'} flex flex-col justify-center gap-0.5`}>
                      <div className="w-full h-0.5 bg-slate-300" />
                      <div className="w-3/4 h-0.5 bg-slate-200" />
                      <div className="w-full h-0.5 bg-slate-200" />
                    </div>
                    {columnLineBetweenVal && <div className="w-[1px] bg-slate-300 h-full my-auto" />}
                    <div className={`${columnPresetVal === 'left' ? 'w-2/3' : columnPresetVal === 'right' ? 'w-1/3' : 'flex-1'} flex flex-col justify-center gap-0.5`}>
                      <div className="w-full h-0.5 bg-slate-300" />
                      <div className="w-3/4 h-0.5 bg-slate-200" />
                      <div className="w-4/5 h-0.5 bg-slate-200" />
                    </div>
                  </>
                )}

                {/* 3 Columns preview */}
                {columnsVal >= 3 && (
                  <>
                    <div className="flex-1 flex flex-col justify-center gap-0.5">
                      <div className="w-full h-0.5 bg-slate-300" />
                      <div className="w-full h-0.5 bg-slate-200" />
                    </div>
                    {columnLineBetweenVal && <div className="w-[1px] bg-slate-300 h-full my-auto" />}
                    <div className="flex-1 flex flex-col justify-center gap-0.5">
                      <div className="w-full h-0.5 bg-slate-300" />
                      <div className="w-full h-0.5 bg-slate-200" />
                    </div>
                    {columnLineBetweenVal && <div className="w-[1px] bg-slate-300 h-full my-auto" />}
                    <div className="flex-1 flex flex-col justify-center gap-0.5">
                      <div className="w-full h-0.5 bg-slate-300" />
                      <div className="w-full h-0.5 bg-slate-200" />
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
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
