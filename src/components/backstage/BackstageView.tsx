import React, { useRef, useState, useEffect } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useDocumentStore, OfficeAppTheme } from '../../store/documentStore';
import { TauriDocxService } from '../../services/tauriDocxService';
import {
  exportToDocx,
  exportToPdf,
  exportToOdt,
  exportToTxt,
  exportToHtml,
} from '../../lib/exportEngine';
import { importDocumentFile } from '../../lib/importEngine';
import { BackstageSidebar } from './BackstageSidebar';
import { HomeSection } from './sections/HomeSection';
import { InfoSection } from './sections/InfoSection';
import { NewSection } from './sections/NewSection';
import { OpenSection } from './sections/OpenSection';
import { SaveAsSection } from './sections/SaveAsSection';
import { PrintSection } from './sections/PrintSection';
import { ShareSection } from './sections/ShareSection';
import { ExportSection } from './sections/ExportSection';
import { CloseSection } from './sections/CloseSection';
import { AccountSection } from './sections/AccountSection';
import { OptionsSection } from './sections/OptionsSection';
import { CloseModal } from './sections/CloseModal';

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
  } = useDocumentStore();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Save As State
  const [saveAsFileName, setSaveAsFileName] = useState(metadata.title || 'Untitled Document');
  const [saveAsFormat, setSaveAsFormat] = useState<'docx' | 'pdf' | 'odt' | 'txt' | 'html'>('docx');

  // Print State
  const [printCopies, setPrintCopies] = useState(1);
  const [selectedPrinter, setSelectedPrinter] = useState('Microsoft Print to PDF');
  const [printPageRange, setPrintPageRange] = useState('all');

  // Close confirmation modal
  const [showCloseModal, setShowCloseModal] = useState(false);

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
    if (file) {
      try {
        const result = await importDocumentFile(file);
        loadDocument(result.title, result.htmlContent, {
          ...(result.metadata?.margins ? { margins: result.metadata.margins } : {}),
          ...(result.metadata?.orientation ? { orientation: result.metadata.orientation } : {}),
          ...(result.metadata?.pageSize ? { pageSize: result.metadata.pageSize as any } : {}),
        });
        showToast(`Opened "${result.title}" successfully!`);
      } catch (err: any) {
        alert(`Error opening file: ${err?.message || 'Unsupported format'}`);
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
      case 'txt':
        exportToTxt(finalName, content);
        break;
      case 'html':
        exportToHtml(finalName, TauriDocxService.getEngine().toHtml() || content);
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
    <div className="fixed inset-0 z-50 bg-[#185ABD] dark:bg-[#181818] flex text-white select-none overflow-hidden animate-in fade-in duration-150 no-print font-sans">
      {/* 1. LEFT NAVIGATION SIDEBAR */}
      <BackstageSidebar
        activeSection={backstageActiveSection}
        onClose={() => setBackstageOpen(false)}
        onSelectSection={(id) => setBackstageOpen(true, id)}
        onImmediateSave={handleImmediateSave}
      />

      {/* 2. MAIN CONTENT STAGE */}
      <div className="flex-1 bg-white dark:bg-[#181818] text-slate-800 dark:text-slate-100 p-8 overflow-y-auto relative">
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
          <div className="fixed top-6 right-8 bg-[#104A9B] text-white px-4 py-2.5 rounded-lg shadow-xl text-xs font-medium z-50 flex items-center gap-2 animate-in fade-in slide-in-from-top-2 duration-150">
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
              setTimeout(() => window.print(), 200);
            }}
          />
        )}

        {backstageActiveSection === 'share' && <ShareSection onShowToast={showToast} />}

        {backstageActiveSection === 'export' && (
          <ExportSection onCloseBackstage={() => setBackstageOpen(false)} />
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
