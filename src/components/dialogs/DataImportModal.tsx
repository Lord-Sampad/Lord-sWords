import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  X,
  FileSpreadsheet,
  Table as TableIcon,
  BarChart3,
  Mail,
  UploadCloud,
  Check,
  ChevronRight,
  RefreshCw,
  Sliders,
  Sparkles,
  PieChart,
  TrendingUp,
  BarChart2,
  Database,
  ArrowRight,
  Layers,
  FileText,
} from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';
import {
  ParsedSpreadsheet,
  parseSpreadsheetFile,
  generateTableHtmlFromData,
  generateChartDataFromSpreadsheet,
  TABLE_STYLE_PRESETS,
  STANDARD_MAIL_MERGE_FIELDS,
  autoSuggestFieldMapping,
  mapSpreadsheetToRecipients,
} from '../../lib/spreadsheetImporter';
import { generateChartHtml } from '../../lib/graphicsGenerators';

export interface DataImportModalProps {
  onInsertHtml?: (html: string) => void;
  onApplyChartData?: (categories: string[], series: any[]) => void;
  onInsertCustomChart?: (type: string, title: string, data: any) => void;
}

export const DataImportModal: React.FC<DataImportModalProps> = ({
  onInsertHtml,
  onApplyChartData,
  onInsertCustomChart,
}) => {
  const isDataImportModalOpen = useDocumentStore((state) => state.isDataImportModalOpen);
  const dataImportInitialMode = useDocumentStore((state) => state.dataImportInitialMode || 'table');
  const setDataImportModalOpen = useDocumentStore((state) => state.setDataImportModalOpen);
  const setRecipients = useDocumentStore((state) => state.setRecipients);
  const setMailMergeType = useDocumentStore((state) => state.setMailMergeType);
  const setCurrentRecipientIndex = useDocumentStore((state) => state.setCurrentRecipientIndex);
  const setActiveTab = useDocumentStore((state) => state.setActiveTab);
  const isDialogFromWizard = useDocumentStore((state) => state.isDialogFromWizard);
  const closeWizardChildDialogAndReopenWizard = useDocumentStore((state) => state.closeWizardChildDialogAndReopenWizard);

  const handleClose = () => {
    if (isDialogFromWizard) {
      closeWizardChildDialogAndReopenWizard();
    } else {
      setDataImportModalOpen(false);
    }
  };

  const [activeStep, setActiveStep] = useState<'upload' | 'configure'>('upload');
  const [outputMode, setOutputMode] = useState<'table' | 'chart' | 'mailmerge'>('table');
  const [parsedData, setParsedData] = useState<ParsedSpreadsheet | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [hasHeaderRow, setHasHeaderRow] = useState(true);
  const [activeSheet, setActiveSheet] = useState<string>('');
  const [rawFile, setRawFile] = useState<File | null>(null);

  // Table Config State
  const [tableStyle, setTableStyle] = useState<
    'office_blue' | 'light_grid' | 'modern_minimal' | 'dark_header' | 'zebra'
  >('office_blue');
  const [tableCaption, setTableCaption] = useState('');
  const [includeHeaders, setIncludeHeaders] = useState(true);
  const [zebraStripes, setZebraStripes] = useState(true);
  const [selectedColIndices, setSelectedColIndices] = useState<number[]>([]);
  const [maxRowsToInsert, setMaxRowsToInsert] = useState<number>(100);

  // Chart Config State
  const [chartType, setChartType] = useState<
    'column' | 'bar' | 'line' | 'pie' | 'doughnut' | 'area'
  >('column');
  const [chartTitle, setChartTitle] = useState('Data Chart');
  const [categoryColIdx, setCategoryColIdx] = useState<number>(0);
  const [seriesColIndices, setSeriesColIndices] = useState<number[]>([]);
  const [legendPos, setLegendPos] = useState<'right' | 'top' | 'bottom' | 'none'>('right');
  const [showDataLabels, setShowDataLabels] = useState(false);

  // Mail Merge Config State
  const [mailType, setMailType] = useState<'letters' | 'email' | 'envelopes' | 'labels'>('letters');
  const [fieldMapping, setFieldMapping] = useState<Record<string, string>>({});

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Reset or initialize when modal opens
  useEffect(() => {
    if (isDataImportModalOpen) {
      setOutputMode(dataImportInitialMode);
      if (!parsedData) {
        setActiveStep('upload');
      } else {
        setActiveStep('configure');
      }
    }
  }, [isDataImportModalOpen, dataImportInitialMode]);

  // When parsed data changes, initialize default column selections
  useEffect(() => {
    if (parsedData) {
      setSelectedColIndices(parsedData.headers.map((_, i) => i));

      // Category column default: first string column
      const firstStrCol = parsedData.columnTypes.findIndex((t) => t === 'string');
      const catIdx = firstStrCol !== -1 ? firstStrCol : 0;
      setCategoryColIdx(catIdx);

      // Series columns default: all numeric columns
      const numCols = parsedData.columnTypes
        .map((t, idx) => (t === 'number' && idx !== catIdx ? idx : -1))
        .filter((idx) => idx !== -1);

      setSeriesColIndices(
        numCols.length > 0 ? numCols : [parsedData.headers.length > 1 ? 1 : 0]
      );

      // Auto-match mail merge fields
      const suggested = autoSuggestFieldMapping(parsedData.headers);
      setFieldMapping(suggested);

      // Set default chart title based on file
      const cleanBaseName = parsedData.fileName.replace(/\.[^/.]+$/, '');
      setChartTitle(`${cleanBaseName} Summary`);
    }
  }, [parsedData]);

  // Process File
  const handleProcessFile = async (file: File, sheetName?: string, headerToggle = hasHeaderRow) => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      setRawFile(file);
      const res = await parseSpreadsheetFile(file, sheetName, headerToggle);
      setParsedData(res);
      setActiveSheet(res.currentSheet);
      setActiveStep('configure');
    } catch (err: any) {
      console.error('Error importing spreadsheet:', err);
      setErrorMsg(err.message || 'Failed to read spreadsheet file.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleProcessFile(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleProcessFile(file);
    }
  };

  // Re-parse with different sheet or header toggle
  const handleSheetChange = (newSheet: string) => {
    if (rawFile) {
      handleProcessFile(rawFile, newSheet, hasHeaderRow);
    }
  };

  const handleToggleHeaderRow = (newVal: boolean) => {
    setHasHeaderRow(newVal);
    if (rawFile) {
      handleProcessFile(rawFile, activeSheet, newVal);
    }
  };

  // Load Built-in Demo Spreadsheet Data
  const handleLoadSampleData = () => {
    const sampleHeaders = ['Region', 'Product', 'Units_Sold', 'Revenue', 'Profit', 'Customer_Name', 'Email', 'City'];
    const sampleRows = [
      ['North', 'Surface Laptop', 45, 49500, 14850, 'Alice Walker', 'alice@techcorp.com', 'Seattle'],
      ['South', 'Surface Pro', 62, 55800, 16740, 'Bob Martinez', 'bob.m@austinenergy.org', 'Austin'],
      ['East', 'Surface Studio', 28, 84000, 25200, 'Catherine Davis', 'catherine@nycfin.com', 'New York'],
      ['West', 'Surface Book', 54, 81000, 24300, 'David Kim', 'david@baycloud.io', 'San Francisco'],
      ['Central', 'Surface Go', 95, 38000, 11400, 'Elena Rostova', 'elena@midwesthealth.net', 'Chicago'],
      ['North', 'Surface Hub', 12, 108000, 32400, 'Franklin Ross', 'franklin@nordicretail.com', 'Minneapolis'],
      ['South', 'Surface Laptop', 50, 55000, 16500, 'Gabriela Santos', 'gsantos@miamilogistics.com', 'Miami'],
      ['East', 'Surface Pro', 75, 67500, 20250, 'Henry Chen', 'hchen@bostonbiotech.org', 'Boston'],
    ];

    setParsedData({
      fileName: 'Sample_Corporate_Sales_2026.xlsx',
      sheetNames: ['Q4_Regional_Sales', 'Products_Catalog'],
      currentSheet: 'Q4_Regional_Sales',
      headers: sampleHeaders,
      rawRows: sampleRows,
      columnTypes: ['string', 'string', 'number', 'number', 'number', 'string', 'string', 'string'],
      rowCount: sampleRows.length,
      columnCount: sampleHeaders.length,
    });
    setActiveSheet('Q4_Regional_Sales');
    setActiveStep('configure');
  };

  // Action: Insert Table
  const handleInsertTable = () => {
    if (!parsedData) return;
    const tableHtml = generateTableHtmlFromData(parsedData.headers, parsedData.rawRows, {
      selectedColIndices,
      stylePreset: tableStyle,
      includeHeaderRow: includeHeaders,
      zebraStripes,
      caption: tableCaption,
      maxRows: maxRowsToInsert,
    });

    if (onInsertHtml) {
      onInsertHtml(tableHtml);
    }
    setDataImportModalOpen(false);
  };

  // Action: Insert / Apply Chart
  const handleInsertChart = () => {
    if (!parsedData) return;
    const chartData = generateChartDataFromSpreadsheet(
      parsedData.headers,
      parsedData.rawRows,
      categoryColIdx,
      seriesColIndices
    );

    const currentActiveTab = useDocumentStore.getState().activeTab;
    if (currentActiveTab === 'chart_design' && onApplyChartData) {
      onApplyChartData(chartData.categories, chartData.series);
      useDocumentStore.getState().setChartData(chartData);
      useDocumentStore.getState().setChartType(chartType);
      useDocumentStore.getState().setChartTitle(chartTitle);
    } else {
      const chartHtml = generateChartHtml(
        chartType,
        chartTitle,
        legendPos !== 'none',
        legendPos,
        showDataLabels,
        425.2,
        220,
        chartData
      );

      if (onInsertHtml) {
        onInsertHtml(chartHtml);
      }
    }
    setDataImportModalOpen(false);
  };

  // Action: Start Mail Merge
  const handleStartMailMerge = () => {
    if (!parsedData) return;
    const recipients = mapSpreadsheetToRecipients(
      parsedData.headers,
      parsedData.rawRows,
      fieldMapping
    );

    setRecipients(recipients);
    setMailMergeType(mailType);
    setCurrentRecipientIndex(0);
    setActiveTab('mailings');
    handleClose();
  };

  // Live Chart Preview SVG (Safe hook called unconditionally on every render)
  const chartPreviewSvg = useMemo(() => {
    if (!isDataImportModalOpen || !parsedData || seriesColIndices.length === 0) return null;
    try {
      const data = generateChartDataFromSpreadsheet(
        parsedData.headers,
        parsedData.rawRows,
        categoryColIdx,
        seriesColIndices,
        8
      );
      return generateChartHtml(
        chartType,
        chartTitle,
        legendPos !== 'none',
        legendPos,
        showDataLabels,
        380,
        180,
        data
      );
    } catch {
      return null;
    }
  }, [isDataImportModalOpen, parsedData, chartType, chartTitle, categoryColIdx, seriesColIndices, legendPos, showDataLabels]);

  // Modal open guard placed AFTER all hooks to adhere to Rules of Hooks
  if (!isDataImportModalOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs select-none animate-in fade-in duration-100 p-4"
      onClick={handleClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white dark:bg-[#1E1E1E] text-slate-800 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg shadow-2xl w-[860px] max-w-[96vw] max-h-[92vh] flex flex-col overflow-hidden text-xs"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-dialog-border bg-dialog-header-bg text-dialog-header-text shrink-0 select-none">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="w-4 h-4 text-brand-primary shrink-0" />
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-semibold text-xs tracking-wide leading-tight">Import Spreadsheet Data</h2>
                {isDialogFromWizard && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/60 dark:text-blue-200 border border-blue-200 dark:border-blue-800">
                    Mail Merge Wizard
                  </span>
                )}
              </div>
              <p className="text-[10.5px] text-dialog-text-muted leading-tight">
                Import from Excel (.xlsx, .xls), CSV, TSV, or OpenDocument (.ods)
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="w-7 h-7 flex items-center justify-center rounded text-dialog-text-muted hover:text-dialog-text hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Tabs (Table | Chart | Mail Merge) */}
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#252526] px-4 py-1.5 shrink-0">
          <div className="flex items-center gap-1">
            <button
              onClick={() => setOutputMode('table')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-medium transition cursor-pointer ${
                outputMode === 'table'
                  ? 'bg-white dark:bg-[#1E1E1E] text-[#107C41] shadow-xs border border-slate-200 dark:border-slate-700 font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-800'
              }`}
            >
              <TableIcon className="w-3.5 h-3.5 text-[#107C41]" />
              <span>Insert Table</span>
            </button>

            <button
              onClick={() => setOutputMode('chart')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-medium transition cursor-pointer ${
                outputMode === 'chart'
                  ? 'bg-white dark:bg-[#1E1E1E] text-[#107C41] shadow-xs border border-slate-200 dark:border-slate-700 font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-800'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5 text-[#107C41]" />
              <span>Create Chart</span>
            </button>

            <button
              onClick={() => setOutputMode('mailmerge')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-medium transition cursor-pointer ${
                outputMode === 'mailmerge'
                  ? 'bg-white dark:bg-[#1E1E1E] text-[#107C41] shadow-xs border border-slate-200 dark:border-slate-700 font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-800'
              }`}
            >
              <Mail className="w-3.5 h-3.5 text-[#107C41]" />
              <span>Mail Merge Source</span>
            </button>
          </div>

          {parsedData && (
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-slate-500 font-mono">
                {parsedData.fileName} ({parsedData.rowCount} rows, {parsedData.columnCount} cols)
              </span>
              <button
                onClick={() => {
                  setParsedData(null);
                  setActiveStep('upload');
                }}
                className="text-[11px] text-blue-600 dark:text-blue-400 hover:underline cursor-pointer flex items-center gap-1"
              >
                <RefreshCw className="w-3 h-3" /> Change File
              </button>
            </div>
          )}
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {errorMsg && (
            <div className="p-2.5 rounded bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800 text-xs flex items-center justify-between">
              <span>{errorMsg}</span>
              <button onClick={() => setErrorMsg(null)} className="cursor-pointer font-bold">
                ✕
              </button>
            </div>
          )}

          {/* STEP 1: Upload / Dropzone */}
          {activeStep === 'upload' && (
            <div className="space-y-4 py-4">
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls,.csv,.tsv,.ods,.xlsm,.txt"
                className="hidden"
                onChange={handleFileInputChange}
              />

              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-emerald-400 dark:border-emerald-600 hover:border-emerald-600 dark:hover:border-emerald-400 bg-emerald-50/40 dark:bg-emerald-950/20 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 rounded-xl p-8 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-3"
              >
                <div className="w-14 h-14 rounded-full bg-[#107C41]/10 text-[#107C41] flex items-center justify-center">
                  <UploadCloud className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="font-semibold text-base text-slate-800 dark:text-slate-100">
                    Click to browse or drag and drop your spreadsheet
                  </h3>
                  <p className="text-slate-500 text-xs mt-1">
                    Supports Microsoft Excel (<span className="font-mono font-medium">.xlsx, .xls</span>), CSV, TSV, and OpenDocument (<span className="font-mono font-medium">.ods</span>)
                  </p>
                </div>
                <button
                  type="button"
                  className="px-4 py-1.5 rounded-md bg-[#107C41] hover:bg-[#0c6333] text-white font-medium text-xs shadow-xs transition cursor-pointer"
                >
                  Browse Computer
                </button>
              </div>

              {/* Sample Data Quick Loader */}
              <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-800">
                <span className="text-slate-500 text-xs">
                  Don't have a spreadsheet file on hand right now?
                </span>
                <button
                  onClick={handleLoadSampleData}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded border border-emerald-300 dark:border-emerald-700 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 text-[#107C41] font-medium text-xs transition cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Load Sample Sales & Customers Data</span>
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: Configure & Preview */}
          {activeStep === 'configure' && parsedData && (
            <div className="space-y-4">
              {/* Sheet & Header Controls Bar */}
              <div className="flex items-center justify-between bg-slate-50 dark:bg-[#252526] p-2.5 rounded-md border border-slate-200 dark:border-slate-800 flex-wrap gap-2">
                <div className="flex items-center gap-3">
                  {/* Sheet Selector */}
                  {parsedData.sheetNames.length > 1 && (
                    <div className="flex items-center gap-1.5">
                      <span className="text-slate-500 font-medium">Sheet:</span>
                      <select
                        value={activeSheet}
                        onChange={(e) => handleSheetChange(e.target.value)}
                        className="bg-white dark:bg-[#1E1E1E] border border-slate-300 dark:border-slate-700 rounded px-2 py-1 text-xs outline-none"
                      >
                        {parsedData.sheetNames.map((name) => (
                          <option key={name} value={name}>
                            {name}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* Header Row Checkbox */}
                  <label className="flex items-center gap-1.5 cursor-pointer text-slate-700 dark:text-slate-300">
                    <input
                      type="checkbox"
                      checked={hasHeaderRow}
                      onChange={(e) => handleToggleHeaderRow(e.target.checked)}
                      className="rounded text-[#107C41] focus:ring-[#107C41]"
                    />
                    <span>First row contains headers</span>
                  </label>
                </div>

                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 font-mono text-[10.5px]">
                    {parsedData.rowCount} data rows
                  </span>
                  <span className="px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 font-mono text-[10.5px]">
                    {parsedData.columnCount} columns
                  </span>
                </div>
              </div>

              {/* MODE SPECIFIC CONTROLS */}
              {/* 1. TABLE MODE CONTROLS */}
              {outputMode === 'table' && (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {/* Style Preset */}
                    <div>
                      <label className="block text-slate-600 dark:text-slate-400 font-medium mb-1">
                        Table Style Preset
                      </label>
                      <select
                        value={tableStyle}
                        onChange={(e) => setTableStyle(e.target.value as any)}
                        className="w-full bg-white dark:bg-[#1E1E1E] border border-slate-300 dark:border-slate-700 rounded p-1.5 text-xs outline-none"
                      >
                        {TABLE_STYLE_PRESETS.map((preset) => (
                          <option key={preset.id} value={preset.id}>
                            {preset.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Table Title / Caption */}
                    <div>
                      <label className="block text-slate-600 dark:text-slate-400 font-medium mb-1">
                        Table Caption (Optional)
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Table 1: Regional Sales Summary"
                        value={tableCaption}
                        onChange={(e) => setTableCaption(e.target.value)}
                        className="w-full bg-white dark:bg-[#1E1E1E] border border-slate-300 dark:border-slate-700 rounded p-1.5 text-xs outline-none"
                      />
                    </div>

                    {/* Row Limit */}
                    <div>
                      <label className="block text-slate-600 dark:text-slate-400 font-medium mb-1">
                        Rows to Insert
                      </label>
                      <select
                        value={maxRowsToInsert}
                        onChange={(e) => setMaxRowsToInsert(Number(e.target.value))}
                        className="w-full bg-white dark:bg-[#1E1E1E] border border-slate-300 dark:border-slate-700 rounded p-1.5 text-xs outline-none"
                      >
                        <option value={20}>First 20 rows</option>
                        <option value={50}>First 50 rows</option>
                        <option value={100}>First 100 rows</option>
                        <option value={500}>First 500 rows</option>
                        <option value={parsedData.rowCount}>All rows ({parsedData.rowCount})</option>
                      </select>
                    </div>
                  </div>

                  {/* Options Checkboxes */}
                  <div className="flex items-center gap-4 text-slate-700 dark:text-slate-300">
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={includeHeaders}
                        onChange={(e) => setIncludeHeaders(e.target.checked)}
                        className="rounded text-[#107C41]"
                      />
                      <span>Include Table Header Row</span>
                    </label>

                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={zebraStripes}
                        onChange={(e) => setZebraStripes(e.target.checked)}
                        className="rounded text-[#107C41]"
                      />
                      <span>Banded Rows (Zebra Striping)</span>
                    </label>
                  </div>
                </div>
              )}

              {/* 2. CHART MODE CONTROLS */}
              {outputMode === 'chart' && (
                <div className="space-y-3">
                  {/* Chart Types Bar */}
                  <div>
                    <label className="block text-slate-600 dark:text-slate-400 font-medium mb-1">
                      Choose Chart Type
                    </label>
                    <div className="grid grid-cols-6 gap-1.5">
                      {[
                        { id: 'column', label: 'Column', icon: BarChart3 },
                        { id: 'bar', label: 'Bar', icon: BarChart2 },
                        { id: 'line', label: 'Line', icon: TrendingUp },
                        { id: 'pie', label: 'Pie', icon: PieChart },
                        { id: 'doughnut', label: 'Doughnut', icon: PieChart },
                        { id: 'area', label: 'Area', icon: TrendingUp },
                      ].map((item) => {
                        const Icon = item.icon;
                        const isSelected = chartType === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setChartType(item.id as any)}
                            className={`flex flex-col items-center justify-center p-2 rounded-lg border transition cursor-pointer ${
                              isSelected
                                ? 'border-[#107C41] bg-emerald-50 dark:bg-emerald-950/40 text-[#107C41] font-semibold ring-1 ring-[#107C41]'
                                : 'border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400'
                            }`}
                          >
                            <Icon className="w-4 h-4 mb-1" />
                            <span className="text-[10px]">{item.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {/* Chart Title */}
                    <div>
                      <label className="block text-slate-600 dark:text-slate-400 font-medium mb-1">
                        Chart Title
                      </label>
                      <input
                        type="text"
                        value={chartTitle}
                        onChange={(e) => setChartTitle(e.target.value)}
                        className="w-full bg-white dark:bg-[#1E1E1E] border border-slate-300 dark:border-slate-700 rounded p-1.5 text-xs outline-none"
                      />
                    </div>

                    {/* Category Column */}
                    <div>
                      <label className="block text-slate-600 dark:text-slate-400 font-medium mb-1">
                        Category / X-Axis Column
                      </label>
                      <select
                        value={categoryColIdx}
                        onChange={(e) => setCategoryColIdx(Number(e.target.value))}
                        className="w-full bg-white dark:bg-[#1E1E1E] border border-slate-300 dark:border-slate-700 rounded p-1.5 text-xs outline-none"
                      >
                        {parsedData.headers.map((h, i) => (
                          <option key={i} value={i}>
                            {h} ({parsedData.columnTypes[i]})
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Legend Position */}
                    <div>
                      <label className="block text-slate-600 dark:text-slate-400 font-medium mb-1">
                        Legend Position
                      </label>
                      <select
                        value={legendPos}
                        onChange={(e) => setLegendPos(e.target.value as any)}
                        className="w-full bg-white dark:bg-[#1E1E1E] border border-slate-300 dark:border-slate-700 rounded p-1.5 text-xs outline-none"
                      >
                        <option value="right">Right</option>
                        <option value="top">Top</option>
                        <option value="bottom">Bottom</option>
                        <option value="none">None (Hidden)</option>
                      </select>
                    </div>
                  </div>

                  {/* Series Columns Multi-Select */}
                  <div>
                    <label className="block text-slate-600 dark:text-slate-400 font-medium mb-1">
                      Data Series / Values (Y-Axis)
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {parsedData.headers.map((h, colIdx) => {
                        if (colIdx === categoryColIdx) return null;
                        const isSelected = seriesColIndices.includes(colIdx);
                        return (
                          <button
                            key={colIdx}
                            type="button"
                            onClick={() => {
                              if (isSelected) {
                                if (seriesColIndices.length > 1) {
                                  setSeriesColIndices(seriesColIndices.filter((idx) => idx !== colIdx));
                                }
                              } else {
                                setSeriesColIndices([...seriesColIndices, colIdx]);
                              }
                            }}
                            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border transition cursor-pointer ${
                              isSelected
                                ? 'bg-emerald-100 dark:bg-emerald-950/60 border-emerald-400 text-[#107C41]'
                                : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                            }`}
                          >
                            <span
                              className={`w-2 h-2 rounded-full ${
                                isSelected ? 'bg-[#107C41]' : 'bg-slate-400'
                              }`}
                            />
                            <span>{h}</span>
                            {isSelected && <Check className="w-3 h-3 text-[#107C41]" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Live SVG Chart Preview */}
                  {chartPreviewSvg && (
                    <div className="p-3 bg-slate-50 dark:bg-[#18181B] rounded-lg border border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center">
                      <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold mb-2">
                        Live Chart Preview
                      </span>
                      <div
                        className="overflow-x-auto max-w-full flex justify-center [&>div]:m-0"
                        dangerouslySetInnerHTML={{ __html: chartPreviewSvg }}
                      />
                    </div>
                  )}
                </div>
              )}

              {/* 3. MAIL MERGE MODE CONTROLS */}
              {outputMode === 'mailmerge' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold text-slate-800 dark:text-slate-100">
                        Map Spreadsheet Columns to Mail Merge Fields
                      </h4>
                      <p className="text-slate-500 text-[11px]">
                        Match your spreadsheet columns with standard recipient fields. All unmapped columns remain available as custom fields.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setFieldMapping(autoSuggestFieldMapping(parsedData.headers))}
                      className="flex items-center gap-1 px-2.5 py-1 rounded bg-blue-50 dark:bg-blue-950/50 hover:bg-blue-100 text-[#185ABD] border border-blue-200 dark:border-blue-800 transition cursor-pointer font-medium text-xs"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Auto-Match Fields</span>
                    </button>
                  </div>

                  {/* Field Mapping Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-[220px] overflow-y-auto p-2 bg-slate-50 dark:bg-[#252526] rounded-md border border-slate-200 dark:border-slate-800">
                    {STANDARD_MAIL_MERGE_FIELDS.map((standard) => {
                      const currentMapped = fieldMapping[standard.key] || '';
                      return (
                        <div
                          key={standard.key}
                          className="flex items-center justify-between p-1.5 bg-white dark:bg-[#1E1E1E] rounded border border-slate-200 dark:border-slate-700"
                        >
                          <div className="flex flex-col">
                            <span className="font-medium text-slate-800 dark:text-slate-200 text-xs">
                              {standard.label}
                            </span>
                            <span className="text-[10px] text-slate-400 font-mono">
                              «{standard.key}»
                            </span>
                          </div>

                          <select
                            value={currentMapped}
                            onChange={(e) =>
                              setFieldMapping({ ...fieldMapping, [standard.key]: e.target.value })
                            }
                            className={`text-xs rounded border p-1 outline-none min-w-[130px] ${
                              currentMapped
                                ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/20 text-[#107C41] font-medium'
                                : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-[#1E1E1E] text-slate-500'
                            }`}
                          >
                            <option value="">(None)</option>
                            {parsedData.headers.map((h) => (
                              <option key={h} value={h}>
                                {h}
                              </option>
                            ))}
                          </select>
                        </div>
                      );
                    })}
                  </div>

                  {/* Recipient #1 Sample Preview Card */}
                  {parsedData.rawRows.length > 0 && (
                    <div className="p-2.5 bg-blue-50/50 dark:bg-blue-950/20 rounded border border-blue-200 dark:border-blue-900 text-xs text-slate-700 dark:text-slate-300">
                      <span className="font-semibold text-blue-900 dark:text-blue-300 block mb-1">
                        Preview Recipient 1 of {parsedData.rowCount}:
                      </span>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-[11px]">
                        <div>
                          <span className="text-slate-400 block text-[10px]">First Name:</span>
                          <span className="font-semibold">
                            {fieldMapping.firstName && parsedData.headers.indexOf(fieldMapping.firstName) !== -1
                              ? String(parsedData.rawRows[0][parsedData.headers.indexOf(fieldMapping.firstName)] || '')
                              : String(parsedData.rawRows[0][0] || '')}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px]">Email:</span>
                          <span>
                            {fieldMapping.email && parsedData.headers.indexOf(fieldMapping.email) !== -1
                              ? String(parsedData.rawRows[0][parsedData.headers.indexOf(fieldMapping.email)] || 'N/A')
                              : 'N/A'}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px]">Company:</span>
                          <span>
                            {fieldMapping.company && parsedData.headers.indexOf(fieldMapping.company) !== -1
                              ? String(parsedData.rawRows[0][parsedData.headers.indexOf(fieldMapping.company)] || 'N/A')
                              : 'N/A'}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px]">City:</span>
                          <span>
                            {fieldMapping.city && parsedData.headers.indexOf(fieldMapping.city) !== -1
                              ? String(parsedData.rawRows[0][parsedData.headers.indexOf(fieldMapping.city)] || 'N/A')
                              : 'N/A'}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* SPREADSHEET DATA PREVIEW GRID */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-slate-500 text-[11px]">
                  <span className="font-medium">
                    Data Grid Preview (showing up to 25 rows)
                  </span>
                  <span>
                    Select columns to include in table:
                  </span>
                </div>

                <div className="border border-slate-200 dark:border-slate-800 rounded-md overflow-x-auto max-h-[160px] overflow-y-auto">
                  <table className="w-full text-left border-collapse text-[11px]">
                    <thead className="sticky top-0 bg-slate-100 dark:bg-slate-800 z-10">
                      <tr>
                        <th className="p-1.5 border-b border-r border-slate-200 dark:border-slate-700 w-10 text-center text-slate-400">
                          #
                        </th>
                        {parsedData.headers.map((h, colIdx) => {
                          const isColSelected = selectedColIndices.includes(colIdx);
                          return (
                            <th
                              key={colIdx}
                              onClick={() => {
                                if (outputMode === 'table') {
                                  if (isColSelected) {
                                    if (selectedColIndices.length > 1) {
                                      setSelectedColIndices(
                                        selectedColIndices.filter((idx) => idx !== colIdx)
                                      );
                                    }
                                  } else {
                                    setSelectedColIndices([...selectedColIndices, colIdx].sort((a, b) => a - b));
                                  }
                                }
                              }}
                              className={`p-1.5 border-b border-r border-slate-200 dark:border-slate-700 font-semibold whitespace-nowrap cursor-pointer select-none transition ${
                                isColSelected
                                  ? 'text-slate-800 dark:text-slate-100'
                                  : 'text-slate-400 line-through bg-slate-50 dark:bg-slate-900/50'
                              }`}
                            >
                              <div className="flex items-center gap-1.5">
                                {outputMode === 'table' && (
                                  <input
                                    type="checkbox"
                                    checked={isColSelected}
                                    onChange={() => {}}
                                    className="rounded text-[#107C41]"
                                  />
                                )}
                                <span>{h}</span>
                                <span className="text-[9px] font-mono text-slate-400 font-normal">
                                  ({parsedData.columnTypes[colIdx]})
                                </span>
                              </div>
                            </th>
                          );
                        })}
                      </tr>
                    </thead>
                    <tbody>
                      {parsedData.rawRows.slice(0, 25).map((row, rIdx) => (
                        <tr
                          key={rIdx}
                          className="hover:bg-slate-50 dark:hover:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800"
                        >
                          <td className="p-1 border-r border-slate-200 dark:border-slate-700 text-center font-mono text-slate-400 text-[10px]">
                            {rIdx + 1}
                          </td>
                          {parsedData.headers.map((_, colIdx) => {
                            const val = row[colIdx];
                            const isColSelected = selectedColIndices.includes(colIdx);
                            return (
                              <td
                                key={colIdx}
                                className={`p-1.5 border-r border-slate-200 dark:border-slate-700 truncate max-w-[150px] ${
                                  !isColSelected && outputMode === 'table'
                                    ? 'opacity-35 text-slate-400'
                                    : ''
                                }`}
                              >
                                {val !== undefined && val !== null ? String(val) : ''}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer Actions */}
        <div className="flex items-center justify-between px-4 py-3 bg-slate-50 dark:bg-[#252526] border-t border-slate-200 dark:border-slate-800 shrink-0">
          <button
            onClick={handleClose}
            className="px-3.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition cursor-pointer font-medium"
          >
            Cancel
          </button>

          {parsedData && activeStep === 'configure' && (
            <div className="flex items-center gap-2">
              {outputMode === 'table' && (
                <button
                  onClick={handleInsertTable}
                  className="flex items-center gap-1.5 px-4 py-1.5 rounded bg-[#107C41] hover:bg-[#0c6333] text-white font-medium shadow-xs transition cursor-pointer"
                >
                  <TableIcon className="w-3.5 h-3.5" />
                  <span>Insert Table into Document</span>
                </button>
              )}

              {outputMode === 'chart' && (
                <button
                  onClick={handleInsertChart}
                  disabled={seriesColIndices.length === 0}
                  className="flex items-center gap-1.5 px-4 py-1.5 rounded bg-[#107C41] hover:bg-[#0c6333] disabled:opacity-50 text-white font-medium shadow-xs transition cursor-pointer"
                >
                  <BarChart3 className="w-3.5 h-3.5" />
                  <span>
                    {useDocumentStore.getState().activeTab === 'chart_design' && onApplyChartData
                      ? 'Apply Data to Active Chart'
                      : 'Insert Chart into Document'}
                  </span>
                </button>
              )}

              {outputMode === 'mailmerge' && (
                <button
                  onClick={handleStartMailMerge}
                  className="flex items-center gap-1.5 px-4 py-1.5 rounded bg-[#185ABD] hover:bg-[#104a9e] text-white font-medium shadow-xs transition cursor-pointer"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Start Mail Merge ({parsedData.rowCount} Recipients)</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
