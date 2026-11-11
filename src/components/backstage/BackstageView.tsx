import React, { useRef, useState, useEffect } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useDocumentStore, OfficeAppTheme } from '../../store/documentStore';
import { TauriDocxService } from '../../services/tauriDocxService';
import {
  exportToDocx,
  exportToPdf,
  exportToOdt,
  exportToRtf,
  exportToTxt,
  exportToHtml,
  exportToMarkdown,
} from '../../lib/exportEngine';
import { importDocumentFile } from '../../lib/importEngine';
import { BackstageSidebar } from './BackstageSidebar';
import { HomeSection } from './sections/HomeSection';
import { InfoSection } from './sections/InfoSection';
import { NewSection } from './sections/NewSection';
import { OpenSection } from './sections/OpenSection';
import { SaveAsSection, SaveAsFormat } from './sections/SaveAsSection';
import { PrintSection } from './sections/PrintSection';
import { ShareSection } from './sections/ShareSection';
import { ExportSection } from './sections/ExportSection';
import { CloseSection } from './sections/CloseSection';
import { AccountSection } from './sections/AccountSection';
import { OptionsSection } from './sections/OptionsSection';
import { CloseModal } from './sections/CloseModal';
import { getCurrentWindow } from '@tauri-apps/api/window';

export const BackstageView: React.FC = () => {
  const {
    isBackstageOpen,
    setBackstageOpen,
    backstageActiveSection,
    metadata,
    setTitle,
    content,
    loadTemplate,
    loadDocument,
    saveDocumentLocally,
    hasUnsavedChanges,
    appTheme,
    setAppTheme,
    setExitConfirmOpen,
    showMessageBox,
  } = useDocumentStore();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Save As State
  const [saveAsFileName, setSaveAsFileName] = useState(metadata.title || 'Untitled Document');
  const [saveAsFormat, setSaveAsFormat] = useState<SaveAsFormat>('docx');

  // Print State
  const [printCopies, setPrintCopies] = useState(1);
  const [selectedPrinter, setSelectedPrinter] = useState('Microsoft Print to PDF');
  const [printPageRange, setPrintPageRange] = useState('all');

  // Close confirmation modal
  const [showCloseModal, setShowCloseModal] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);

  // Sync window maximization state from Tauri or fullscreen
  useEffect(() => {
    let unlisten: (() => void) | undefined;
    if (typeof window !== 'undefined' && Boolean((window as any).__TAURI_INTERNALS__)) {
      try {
        const appWin = getCurrentWindow();
        appWin.isMaximized().then(setIsMaximized).catch(() => {});
        appWin.onResized(() => {
          appWin.isMaximized().then(setIsMaximized).catch(() => {});
        }).then((fn) => {
          unlisten = fn;
        }).catch(() => {});
      } catch {
        // ignore in non-tauri context
      }
    }
    const handleFullscreenChange = () => {
      setIsMaximized(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      if (unlisten) unlisten();
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  const handleMinimize = async (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (typeof window !== 'undefined' && Boolean((window as any).__TAURI_INTERNALS__)) {
      try {
        await getCurrentWindow().minimize();
        return;
      } catch (err) {
        console.warn('Tauri minimize failed:', err);
      }
    }
    window.blur();
  };

  const handleToggleMaximize = async (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (typeof window !== 'undefined' && Boolean((window as any).__TAURI_INTERNALS__)) {
      try {
        const appWin = getCurrentWindow();
        await appWin.toggleMaximize();
        const max = await appWin.isMaximized();
        setIsMaximized(max);
        return;
      } catch (err) {
        console.warn('Tauri toggleMaximize failed:', err);
      }
    }
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsMaximized(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsMaximized(false);
    }
  };

  const handleClose = async (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (hasUnsavedChanges) {
      setExitConfirmOpen(true);
      return;
    }
    if (typeof window !== 'undefined' && Boolean((window as any).__TAURI_INTERNALS__)) {
      try {
        await getCurrentWindow().close();
        return;
      } catch (err) {
        console.warn('Tauri close failed:', err);
      }
    }
    window.close();
    // shortcut: in standard browser sandbox without Tauri, window.close() may be blocked by browser security; closes backstage as fallback, when Tauri native window is used
    setBackstageOpen(false);
  };

  useEffect(() => {
    setSaveAsFileName(metadata.title || 'Untitled Document');
  }, [metadata.title]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isBackstageOpen) {
        setBackstageOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isBackstageOpen, setBackstageOpen]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  if (!isBackstageOpen) return null;

  // File Open Handler
  const handleOpenFileClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      showMessageBox({
        title: 'Open File Error',
        message: 'No file was selected or the file is not present.',
        type: 'error',
      });
      return;
    }

    try {
      if (file.size === 0) {
        throw new Error('The selected file is empty (0 bytes) or not present.');
      }
      const result = await importDocumentFile(file);
      if (!result || !result.htmlContent || !result.htmlContent.trim()) {
        throw new Error('The document content is not present or could not be read.');
      }
      loadDocument(result.title, result.htmlContent, {
        ...(result.metadata?.margins ? { margins: result.metadata.margins } : {}),
        ...(result.metadata?.orientation ? { orientation: result.metadata.orientation } : {}),
        ...(result.metadata?.pageSize ? { pageSize: result.metadata.pageSize as any } : {}),
      });
      showToast(`Opened "${result.title}" successfully!`);
    } catch (err: any) {
      showMessageBox({
        title: 'Cannot Open File',
        message: `The file "${file.name}" is not present, cannot be found, or could not be opened: ${err?.message || 'Unsupported format'}`,
        type: 'error',
      });
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  // Immediate Save Handler
  const handleImmediateSave = () => {
    saveDocumentLocally(false);
    exportToDocx(metadata.title, TauriDocxService.getEngine().toHtml() || content, {
      margins: metadata.margins,
      orientation: metadata.orientation as any,
    });
    showToast(`Saved "${metadata.title}.docx" successfully!`);
  };

  // Save As Handler
  const handleExecuteSaveAs = () => {
    const finalName = saveAsFileName.trim() || 'Document';
    setTitle(finalName);

    switch (saveAsFormat) {
      case 'docx':
        exportToDocx(finalName, TauriDocxService.getEngine().toHtml() || content, {
          margins: metadata.margins,
          orientation: metadata.orientation as any,
        });
        break;
      case 'pdf':
        exportToPdf(finalName);
        break;
      case 'odt':
        exportToOdt(finalName, TauriDocxService.getEngine().toHtml() || content);
        break;
      case 'rtf':
        exportToRtf(finalName, TauriDocxService.getEngine().toHtml() || content);
        break;
      case 'txt':
        exportToTxt(finalName, content);
        break;
      case 'html':
        exportToHtml(finalName, TauriDocxService.getEngine().toHtml() || content);
        break;
      case 'md':
        exportToMarkdown(finalName, TauriDocxService.getEngine().toHtml() || content);
        break;
    }

    saveDocumentLocally(false);
    showToast(`Saved and exported as ${finalName}.${saveAsFormat}`);
  };

  // Close Document Handler
  const handleCloseDocument = (discard = false) => {
    if (!discard && hasUnsavedChanges) {
      setShowCloseModal(true);
      return;
    }
    loadTemplate('blank');
    setShowCloseModal(false);
    setBackstageOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-backstage-sidebar-bg flex text-white select-none overflow-hidden animate-in fade-in duration-150 no-print font-sans">
      {/* Top-Right Windows Window Controls: Minimize, Maximize/Restore, Close */}
      <div
        className="absolute top-0 right-0 z-50 flex items-center h-8 no-print select-none"
        data-tauri-drag-region
      >
        <button
          onClick={handleMinimize}
          className="w-11 h-8 rounded-none flex items-center justify-center text-surface-text hover:text-dialog-text hover:bg-black/10 dark:hover:bg-white/10 active:bg-black/15 dark:active:bg-white/15 transition-colors duration-75 cursor-pointer"
          title="Minimize"
        >
          <svg className="w-2.5 h-2.5" viewBox="0 0 10 10" shapeRendering="crispEdges">
            <line x1="0" y1="5" x2="10" y2="5" stroke="currentColor" strokeWidth="1" />
          </svg>
        </button>
        <button
          onClick={handleToggleMaximize}
          className="w-11 h-8 rounded-none flex items-center justify-center text-surface-text hover:text-dialog-text hover:bg-black/10 dark:hover:bg-white/10 active:bg-black/15 dark:active:bg-white/15 transition-colors duration-75 cursor-pointer"
          title={isMaximized ? 'Restore Down' : 'Maximize'}
        >
          {isMaximized ? (
            <svg className="w-2.5 h-2.5" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1" shapeRendering="crispEdges">
              <path d="M 2.5 0.5 L 9.5 0.5 L 9.5 7.5 L 7.5 7.5 M 7.5 2.5 L 0.5 2.5 L 0.5 9.5 L 7.5 9.5 Z" />
            </svg>
          ) : (
            <svg className="w-2.5 h-2.5" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1" shapeRendering="crispEdges">
              <rect x="0.5" y="0.5" width="9" height="9" />
            </svg>
          )}
        </button>
        <button
          onClick={handleClose}
          className="w-11.5 h-8 rounded-none flex items-center justify-center text-surface-text hover:text-white hover:bg-[#C42B1C] active:bg-[#B32719] transition-colors duration-75 cursor-pointer"
          title="Close"
        >
          <svg className="w-2.5 h-2.5" viewBox="0 0 10 10" stroke="currentColor" strokeWidth="1" strokeLinecap="square">
            <line x1="0.5" y1="0.5" x2="9.5" y2="9.5" />
            <line x1="9.5" y1="0.5" x2="0.5" y2="9.5" />
          </svg>
        </button>
      </div>

      {/* 1. LEFT NAVIGATION SIDEBAR */}
      <BackstageSidebar
        activeSection={backstageActiveSection}
        onClose={() => setBackstageOpen(false)}
        onSelectSection={(id) => setBackstageOpen(true, id)}
        onImmediateSave={handleImmediateSave}
      />

      {/* 2. MAIN CONTENT STAGE */}
      <div className="flex-1 bg-backstage-content-bg text-surface-text p-8 overflow-y-auto relative">
        {/* Hidden File Input for Open */}
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept=".docx,.odt,.txt,.html,.htm"
          className="hidden"
        />

        {/* Global Toast Notification */}
        {toastMessage && (
          <div className="fixed top-10 right-8 bg-brand-primary text-white px-4 py-2.5 rounded-lg shadow-xl text-xs font-medium z-50 flex items-center gap-2 animate-in fade-in slide-in-from-top-2 duration-150">
            <CheckCircle2 className="w-4 h-4 text-emerald-300" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Dynamic Section Rendering */}
        {backstageActiveSection === 'home' && (
          <HomeSection
            onOpenFileClick={handleOpenFileClick}
            onCloseBackstage={() => setBackstageOpen(false)}
            onNavigateToSection={(section) => setBackstageOpen(true, section)}
          />
        )}

        {backstageActiveSection === 'info' && (
          <InfoSection
            onReturnToDoc={() => setBackstageOpen(false)}
            onGoToSaveAs={() => setBackstageOpen(true, 'save_as')}
            onGoToExport={() => setBackstageOpen(true, 'export')}
          />
        )}

        {backstageActiveSection === 'new' && <NewSection />}

        {backstageActiveSection === 'open' && (
          <OpenSection
            onOpenFileClick={handleOpenFileClick}
            onCloseBackstage={() => setBackstageOpen(false)}
          />
        )}

        {backstageActiveSection === 'save_as' && (
          <SaveAsSection
            fileName={saveAsFileName}
            setFileName={setSaveAsFileName}
            format={saveAsFormat}
            setFormat={setSaveAsFormat}
            onSave={handleExecuteSaveAs}
            onCancel={() => setBackstageOpen(false)}
          />
        )}

        {backstageActiveSection === 'print' && (
          <PrintSection
            printCopies={printCopies}
            setPrintCopies={setPrintCopies}
            selectedPrinter={selectedPrinter}
            setSelectedPrinter={setSelectedPrinter}
            printPageRange={printPageRange}
            setPrintPageRange={setPrintPageRange}
            onPrint={() => {
              setBackstageOpen(false);
            }}
          />
        )}

        {backstageActiveSection === 'share' && <ShareSection onShowToast={showToast} />}

        {backstageActiveSection === 'export' && (
          <ExportSection
            onCloseBackstage={() => setBackstageOpen(false)}
            onShowToast={showToast}
          />
        )}

        {backstageActiveSection === 'close' && (
          <CloseSection
            onSaveAndClose={() => {
              saveDocumentLocally(false);
              handleCloseDocument(true);
            }}
            onDiscardAndClose={() => handleCloseDocument(true)}
            onCancel={() => setBackstageOpen(false)}
          />
        )}

        {backstageActiveSection === 'account' && (
          <AccountSection
            theme={appTheme}
            onThemeChange={(newTheme: OfficeAppTheme) => setAppTheme(newTheme)}
          />
        )}

        {backstageActiveSection === 'options' && (
          <OptionsSection
            onApplyTheme={(newTheme: OfficeAppTheme) => setAppTheme(newTheme)}
            onCloseBackstage={() => setBackstageOpen(false)}
            onShowToast={showToast}
          />
        )}
      </div>

      {/* Close Document Confirmation Dialog */}
      <CloseModal
        isOpen={showCloseModal}
        docTitle={metadata.title}
        onSave={() => {
          saveDocumentLocally(false);
          handleCloseDocument(true);
        }}
        onDiscard={() => handleCloseDocument(true)}
        onCancel={() => setShowCloseModal(false)}
      />
    </div>
  );
};
