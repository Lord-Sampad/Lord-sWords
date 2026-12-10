import React from 'react';
import {
  Braces,
  Plus,
  Edit3,
  LayoutGrid,
  GitBranch,
  FileSpreadsheet,
  Table,
  PanelRightOpen,
  Eye,
  Download,
  FileArchive,
  BookmarkPlus,
  Send,
  Settings2,
  ScanSearch,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useCurlyTemplatesStore } from '../../store/curlyTemplatesStore';
import { useDocumentStore } from '../../store/documentStore';
import { usePluginStore } from '../../store/pluginStore';
import {
  exportBatchFilledDocuments,
  exportSingleFilledDocument,
  getActiveDocumentHtml,
  getCurlyPluginSettings,
} from './CurlyExportHelper';

export const CurlyTemplatesTab: React.FC = () => {
  const {
    isFloatingPaletteOpen,
    setFloatingPaletteOpen,
    isTaskPaneOpen,
    setTaskPaneOpen,
    isPreviewFilled,
    setPreviewFilled,
    stepPreview,
    setCreateTagOpen,
    setEditTagsOpen,
    setIfElseOpen,
    setDataImportOpen,
    setDataCreatorOpen,
    setSendDialogOpen,
    setExportDialogOpen,
    syncTagsFromContent,
    fillValues,
    datasetRows,
    activeRecordIndex,
    filenamePattern,
    saveTemplate,
  } = useCurlyTemplatesStore();

  const ribbonDensity = useDocumentStore((s) => s.ribbonDensity);
  const title = useDocumentStore((s) => s.metadata.title || 'Untitled Template');

  const btnPadding =
    ribbonDensity === 'compact'
      ? 'px-2 py-1 text-[11px]'
      : 'px-2.5 py-1.5 text-[11px]';

  const handleScanTags = () => {
    const html = getActiveDocumentHtml();
    const found = syncTagsFromContent(html);
    setTaskPaneOpen(true);
    useDocumentStore.getState().showMessageBox({
      title: 'Curly Templates',
      message:
        found.length > 0
          ? `Detected ${found.length} tag${found.length === 1 ? '' : 's'}: ${found.map((t) => `{{${t}}}`).join(', ')}`
          : 'No {{tag}} placeholders found in the current document yet.',
      type: 'info',
    });
  };

  const handleRibbonExportFilled = async () => {
    try {
      const settings = getCurlyPluginSettings();
      const res = await exportSingleFilledDocument(
        fillValues,
        settings.defaultExportFormat,
        activeRecordIndex
      );
      useDocumentStore.getState().showMessageBox({
        title: 'Filled Document Exported',
        message: `Saved filled file as "${res.filename}". Your original {tags} template remains unchanged.`,
        type: 'info',
      });
    } catch (err: any) {
      useDocumentStore.getState().showMessageBox({
        title: 'Export Error',
        message: err?.message || 'Could not export filled document.',
        type: 'error',
      });
    }
  };

  const handleRibbonBatchExport = async () => {
    if (datasetRows.length === 0) {
      setDataCreatorOpen(true);
      return;
    }
    try {
      const res = await exportBatchFilledDocuments(datasetRows);
      useDocumentStore.getState().showMessageBox({
        title: 'Batch Export Complete',
        message: `Exported ${res.count} filled files (${res.filenames.slice(0, 3).join(', ')}${res.count > 3 ? '...' : ''}) into "${res.zipName}".`,
        type: 'info',
      });
    } catch (err: any) {
      if (String(err?.message || '').toLowerCase().includes('cancelled')) return;
      useDocumentStore.getState().showMessageBox({
        title: 'Batch Export Error',
        message: err?.message || 'Could not export dataset files.',
        type: 'error',
      });
    }
  };

  const handleSaveAsTemplate = () => {
    const html = getActiveDocumentHtml();
    const tpl = saveTemplate({
      name: title,
      htmlContent: html,
      filenamePattern: filenamePattern || getCurlyPluginSettings().defaultFilenamePattern,
    });
    useDocumentStore.getState().showMessageBox({
      title: 'Template Saved',
      message: `Saved "${tpl.name}" (${tpl.tags.length} tags) to your Reusable Templates gallery (File > New).`,
      type: 'info',
    });
  };

  return (
    <div data-testid="curly-ribbon-tab-content" className="flex items-stretch h-[92px] py-1 px-1 text-ribbon-text select-none">
      {/* Group 1: Tags */}
      <div className="flex flex-col items-center justify-between border-r border-ribbon-border px-2 shrink-0">
        <div className="flex items-center gap-1 h-[68px]">
          <button
            type="button"
            data-testid="curly-btn-create-tag"
            onClick={() => setCreateTagOpen(true)}
            className={`flex flex-col items-center justify-center rounded hover:bg-ribbon-btn-hover transition cursor-pointer ${btnPadding}`}
            title="Create a new {tag} or wrap selected text"
          >
            <Plus className="w-5 h-5 text-violet-600 dark:text-violet-400 mb-0.5" />
            <span className="font-medium leading-tight">Create Tag</span>
          </button>

          <button
            type="button"
            data-testid="curly-btn-edit-tags"
            onClick={() => setEditTagsOpen(true)}
            className={`flex flex-col items-center justify-center rounded hover:bg-ribbon-btn-hover transition cursor-pointer ${btnPadding}`}
            title="Rename, edit, or delete {tags}"
          >
            <Edit3 className="w-5 h-5 text-indigo-600 dark:text-indigo-400 mb-0.5" />
            <span className="font-medium leading-tight">Edit Tags</span>
          </button>

          <button
            type="button"
            data-testid="curly-btn-floating-palette"
            onClick={() => setFloatingPaletteOpen(!isFloatingPaletteOpen)}
            className={`flex flex-col items-center justify-center rounded border transition cursor-pointer ${btnPadding} ${
              isFloatingPaletteOpen
                ? 'bg-violet-500/15 border-violet-500/40 text-violet-700 dark:text-violet-300 font-semibold'
                : 'border-transparent hover:bg-ribbon-btn-hover'
            }`}
            title="Open draggable floating dialog to drag-and-drop {tags} onto the document"
          >
            <LayoutGrid className="w-5 h-5 text-violet-500 dark:text-violet-400 mb-0.5" />
            <span className="font-medium leading-tight">Tag Palette</span>
          </button>

          <button
            type="button"
            data-testid="curly-btn-scan-tags"
            onClick={handleScanTags}
            className={`flex flex-col items-center justify-center rounded hover:bg-ribbon-btn-hover transition cursor-pointer ${btnPadding}`}
            title="Scan document for typed {tags}"
          >
            <ScanSearch className="w-5 h-5 text-slate-600 dark:text-slate-300 mb-0.5" />
            <span className="font-medium leading-tight">Scan Tags</span>
          </button>
        </div>
        <span className="text-[10px] text-ribbon-text-muted leading-none">Curly Tags</span>
      </div>

      {/* Group 2: Logic */}
      <div className="flex flex-col items-center justify-between border-r border-ribbon-border px-2 shrink-0">
        <div className="flex items-center gap-1 h-[68px]">
          <button
            type="button"
            data-testid="curly-btn-ifelse"
            onClick={() => setIfElseOpen(true)}
            className={`flex flex-col items-center justify-center rounded hover:bg-ribbon-btn-hover transition cursor-pointer ${btnPadding}`}
            title="Build and insert {#if ...}...{#else}...{/if} conditional logic"
          >
            <GitBranch className="w-5 h-5 text-violet-600 mb-0.5" />
            <span className="font-medium leading-tight">IF-ELSE</span>
          </button>
        </div>
        <span className="text-[10px] text-ribbon-text-muted leading-none">Logic</span>
      </div>

      {/* Group 3: Data */}
      <div className="flex flex-col items-center justify-between border-r border-ribbon-border px-2 shrink-0">
        <div className="flex items-center gap-1 h-[68px]">
          <button
            type="button"
            data-testid="curly-btn-data-import"
            onClick={() => setDataImportOpen(true)}
            className={`flex flex-col items-center justify-center rounded hover:bg-ribbon-btn-hover transition cursor-pointer ${btnPadding}`}
            title="Import Excel, CSV, or JSON records to fill tags"
          >
            <FileSpreadsheet className="w-5 h-5 text-emerald-600 mb-0.5" />
            <span className="font-medium leading-tight">Data Import</span>
          </button>

          <button
            type="button"
            data-testid="curly-btn-data-creator"
            onClick={() => setDataCreatorOpen(true)}
            className={`flex flex-col items-center justify-center rounded hover:bg-ribbon-btn-hover transition cursor-pointer ${btnPadding}`}
            title="Create or edit rows of tag values in a spreadsheet grid"
          >
            <Table className="w-5 h-5 text-teal-600 mb-0.5" />
            <span className="font-medium leading-tight">Data Creator</span>
          </button>
        </div>
        <span className="text-[10px] text-ribbon-text-muted leading-none">Data Source</span>
      </div>

      {/* Group 4: Fill & Preview */}
      <div className="flex flex-col items-center justify-between border-r border-ribbon-border px-2 shrink-0">
        <div className="flex items-center gap-1 h-[68px]">
          <button
            type="button"
            data-testid="curly-btn-task-pane"
            onClick={() => setTaskPaneOpen(!isTaskPaneOpen)}
            className={`flex flex-col items-center justify-center rounded border transition cursor-pointer ${btnPadding} ${
              isTaskPaneOpen
                ? 'bg-violet-500/15 border-violet-500/40 text-violet-700 dark:text-violet-300 font-semibold'
                : 'border-transparent hover:bg-ribbon-btn-hover'
            }`}
            title="Open the Fill Task Pane to enter values and filename {tags}"
          >
            <PanelRightOpen className="w-5 h-5 text-violet-600 dark:text-violet-400 mb-0.5" />
            <span className="font-medium leading-tight">Fill Pane</span>
          </button>

          <button
            type="button"
            data-testid="curly-btn-preview-filled"
            onClick={() => setPreviewFilled(!isPreviewFilled)}
            className={`flex flex-col items-center justify-center rounded border transition cursor-pointer ${btnPadding} ${
              isPreviewFilled
                ? 'bg-violet-600 dark:bg-violet-500 text-white border-violet-600 dark:border-violet-500 font-semibold'
                : 'border-transparent hover:bg-ribbon-btn-hover'
            }`}
            title="Preview document with filled data and evaluated IF-ELSE logic"
          >
            <Eye className={`w-5 h-5 mb-0.5 ${isPreviewFilled ? 'text-white' : 'text-indigo-500 dark:text-indigo-400'}`} />
            <span className="font-medium leading-tight">Preview Filled</span>
          </button>

          <div className="flex flex-col items-center justify-center gap-1 px-1">
            <div className="flex items-center gap-0.5">
              <button
                type="button"
                data-testid="curly-ribbon-prev-btn"
                disabled={!isPreviewFilled}
                onClick={() => stepPreview(-1)}
                className="p-1 rounded border border-ribbon-border bg-surface-primary hover:bg-ribbon-btn-hover disabled:opacity-40 cursor-pointer"
                title="Back to previous record or raw {{tags}}"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                data-testid="curly-ribbon-next-btn"
                disabled={
                  datasetRows.length > 0
                    ? isPreviewFilled && activeRecordIndex >= datasetRows.length - 1
                    : isPreviewFilled
                }
                onClick={() => stepPreview(1)}
                className="p-1 rounded border border-ribbon-border bg-surface-primary hover:bg-ribbon-btn-hover disabled:opacity-40 cursor-pointer"
                title="Forward to preview inputted data or next record"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <span className="text-[10px] text-ribbon-text-muted leading-none">
              {datasetRows.length > 0
                ? isPreviewFilled
                  ? `${activeRecordIndex + 1}/${datasetRows.length}`
                  : 'Raw'
                : isPreviewFilled
                ? 'Data'
                : 'Raw'}
            </span>
          </div>
        </div>
        <span className="text-[10px] text-ribbon-text-muted leading-none">Fill &amp; Preview</span>
      </div>

      {/* Group 5: Export Filled & Reusable Template */}
      <div className="flex flex-col items-center justify-between border-r border-ribbon-border px-2 shrink-0">
        <div className="flex items-center gap-1 h-[68px]">
          <button
            type="button"
            data-testid="curly-btn-save-filled"
            onClick={() => void handleRibbonExportFilled()}
            className={`flex flex-col items-center justify-center rounded hover:bg-ribbon-btn-hover transition cursor-pointer ${btnPadding}`}
            title="Export filled document with distinct {{tag}} filename (keeps original template untouched)"
          >
            <Download className="w-5 h-5 text-violet-600 dark:text-violet-400 mb-0.5" />
            <span className="font-medium leading-tight">Export Filled</span>
          </button>

          <button
            type="button"
            data-testid="curly-btn-export-options"
            onClick={() => setExportDialogOpen(true)}
            className={`flex flex-col items-center justify-center rounded hover:bg-ribbon-btn-hover transition cursor-pointer ${btnPadding}`}
            title="Export with custom {{tag}} filename pattern, format (.docx/.pdf/.odt/.html/.txt), or batch options"
          >
            <SlidersHorizontal className="w-5 h-5 text-indigo-500 dark:text-indigo-400 mb-0.5" />
            <span className="font-medium leading-tight">Export As...</span>
          </button>

          <button
            type="button"
            data-testid="curly-btn-batch-export"
            onClick={() => void handleRibbonBatchExport()}
            className={`flex flex-col items-center justify-center rounded hover:bg-ribbon-btn-hover transition cursor-pointer ${btnPadding}`}
            title="Export all records from Data Creator / Import with distinct {{tag}} filenames"
          >
            <FileArchive className="w-5 h-5 text-emerald-600 dark:text-emerald-400 mb-0.5" />
            <span className="font-medium leading-tight">
              Batch{datasetRows.length > 0 ? ` (${datasetRows.length})` : ''}
            </span>
          </button>

          <button
            type="button"
            data-testid="curly-btn-send"
            onClick={() => setSendDialogOpen(true)}
            className={`flex flex-col items-center justify-center rounded hover:bg-ribbon-btn-hover transition cursor-pointer ${btnPadding}`}
            title="Send filled document by email or copy filled output"
          >
            <Send className="w-5 h-5 text-sky-600 dark:text-sky-400 mb-0.5" />
            <span className="font-medium leading-tight">Send</span>
          </button>

          <button
            type="button"
            data-testid="curly-btn-save-template"
            onClick={handleSaveAsTemplate}
            className={`flex flex-col items-center justify-center rounded hover:bg-ribbon-btn-hover transition cursor-pointer ${btnPadding}`}
            title="Save this document with {tags} as a reusable template"
          >
            <BookmarkPlus className="w-5 h-5 text-violet-600 dark:text-violet-400 mb-0.5" />
            <span className="font-medium leading-tight">Save Template</span>
          </button>
        </div>
        <span className="text-[10px] text-ribbon-text-muted leading-none">Output &amp; Templates</span>
      </div>

      {/* Group 6: Plugin Settings & Store */}
      <div className="flex flex-col items-center justify-between px-2 shrink-0">
        <div className="flex items-center gap-1 h-[68px]">
          <button
            type="button"
            data-testid="curly-btn-settings"
            onClick={() => useDocumentStore.getState().openOptionsToTab('plugin_curly-templates')}
            className={`flex flex-col items-center justify-center rounded hover:bg-ribbon-btn-hover transition cursor-pointer ${btnPadding}`}
            title="Open Curly Templates settings in Signet Word Options"
          >
            <Settings2 className="w-5 h-5 text-slate-600 dark:text-slate-300 mb-0.5" />
            <span className="font-medium leading-tight">Options</span>
          </button>
          <button
            type="button"
            data-testid="curly-btn-plugin-store"
            onClick={() => usePluginStore.getState().setPluginManagerOpen(true)}
            className={`flex flex-col items-center justify-center rounded hover:bg-ribbon-btn-hover transition cursor-pointer ${btnPadding}`}
            title="Open Plugin Store to view, update, or download plugins"
          >
            <Braces className="w-5 h-5 text-violet-600 dark:text-violet-400 mb-0.5" />
            <span className="font-medium leading-tight">Store</span>
          </button>
        </div>
        <span className="text-[10px] text-violet-700 dark:text-violet-300 leading-none flex items-center gap-1 font-medium">
          <Braces className="w-2.5 h-2.5 text-violet-500 dark:text-violet-400" />
          <span>Plugin</span>
        </span>
      </div>
    </div>
  );
};
