import React, { useRef, useState, useEffect } from 'react';
import {
  ArrowLeft,
  Info,
  FilePlus,
  FolderOpen,
  Save,
  Download,
  Printer,
  FileCode2,
  Clock,
  User,
  Calendar,
  FileText,
  Copy,
  Check,
  Trash2,
  Share2,
  Send,
  Sliders,
  ShieldCheck,
  CheckCircle2,
  X,
  ChevronRight,
  Monitor,
  Cloud,
  Mail,
  ExternalLink,
  Laptop,
  AlertCircle,
  HelpCircle,
  Sparkles,
} from 'lucide-react';
import { useDocumentStore, OfficeAppTheme } from '../../store/documentStore';
import { TauriDocxService } from '../../services/tauriDocxService';
import { DOCUMENT_TEMPLATES } from '../../lib/templates';
import {
  exportToDocx,
  exportToPdf,
  exportToOdt,
  exportToTxt,
  exportToHtml,
} from '../../lib/exportEngine';
import { importDocumentFile } from '../../lib/importEngine';
import { BackstageSection, PageOrientation, PageSize } from '../../types/document';

export const BackstageView: React.FC = () => {
  const {
    isBackstageOpen,
    setBackstageOpen,
    backstageActiveSection,
    metadata,
    setTitle,
    content,
    setContent,
    recentDocuments,
    loadTemplate,
    loadDocument,
    saveDocumentLocally,
    deleteRecentDocument,
    setPageNumberModalOpen,
    isAutoSaveEnabled,
    toggleAutoSave,
    lastAutoSavedAt,
    hasUnsavedChanges,
    setOrientation,
    setPageSize,
    setMargins,
    isSpellCheckEnabled,
    toggleSpellCheck,
    showFormattingMarks,
    toggleFormattingMarks,
    isDarkCanvas,
    toggleDarkCanvas,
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

  // Options State
  const [optionsActiveTab, setOptionsActiveTab] = useState<
    'general' | 'display' | 'proofing' | 'save' | 'language' | 'advanced'
  >('general');
  const [optUserName, setOptUserName] = useState(metadata.author || 'Executive User');
  const [optTheme, setOptTheme] = useState<OfficeAppTheme>(appTheme);

  useEffect(() => {
    setOptTheme(appTheme);
  }, [appTheme]);

  const handleThemeChange = (newTheme: OfficeAppTheme) => {
    setOptTheme(newTheme);
    setAppTheme(newTheme);
  };
  const [optAutoSaveInterval, setOptAutoSaveInterval] = useState('30');
  const [optDefaultFormat, setOptDefaultFormat] = useState('docx');

  // Close confirmation modal
  const [showCloseModal, setShowCloseModal] = useState(false);

  useEffect(() => {
    setSaveAsFileName(metadata.title || 'Untitled Document');
  }, [metadata.title]);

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
        loadDocument(result.title, result.htmlContent);
        showToast(`Opened "${result.title}" successfully!`);
      } catch (err: any) {
        alert(`Error opening file: ${err?.message || 'Unsupported format'}`);
      }
    }
  };

  // Immediate Save Handler
  const handleImmediateSave = () => {
    saveDocumentLocally(false);
    showToast('Document saved successfully to PC!');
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
    // Load fresh blank template
    loadTemplate('blank');
    setShowCloseModal(false);
    setBackstageOpen(false);
  };

  // Navigation Items with icons/emojis
  const navItems: {
    id: BackstageSection;
    label: string;
    icon: React.ReactNode;
    isActionOnly?: boolean;
  }[] = [
    { id: 'info', label: 'Info', icon: <Info className="w-4 h-4 text-cyan-300" /> },
    { id: 'new', label: 'New', icon: <FilePlus className="w-4 h-4 text-emerald-300" /> },
    { id: 'open', label: 'Open', icon: <FolderOpen className="w-4 h-4 text-amber-300" /> },
    { id: 'save', label: 'Save', icon: <Save className="w-4 h-4 text-blue-200" />, isActionOnly: true },
    { id: 'save_as', label: 'Save As', icon: <Download className="w-4 h-4 text-indigo-300" /> },
    { id: 'print', label: 'Print', icon: <Printer className="w-4 h-4 text-teal-300" /> },
    { id: 'share', label: 'Share', icon: <Share2 className="w-4 h-4 text-pink-300" /> },
    { id: 'export', label: 'Export', icon: <Download className="w-4 h-4 text-purple-300" /> },
    { id: 'close', label: 'Close', icon: <X className="w-4 h-4 text-rose-300" /> },
  ];

  const bottomNavItems: {
    id: BackstageSection;
    label: string;
    icon: React.ReactNode;
  }[] = [
    { id: 'account', label: 'Account', icon: <User className="w-4 h-4 text-amber-300" /> },
    { id: 'options', label: 'Options', icon: <Sliders className="w-4 h-4 text-cyan-300" /> },
  ];

  const handleNavClick = (item: { id: BackstageSection; label: string; isActionOnly?: boolean }) => {
    if (item.id === 'save') {
      handleImmediateSave();
      return;
    }
    setBackstageOpen(true, item.id);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#185ABD] dark:bg-[#181818] flex text-white select-none overflow-hidden animate-in fade-in duration-150 no-print font-sans">
      {/* ======================================================== */}
      {/* 1. LEFT NAVIGATION SIDEBAR (Office Word Blue with Emojis) */}
      {/* ======================================================== */}
      <div className="w-48 bg-[#185ABD] dark:bg-[#1F1F1F] flex flex-col justify-between py-4 px-2.5 border-r border-[#124B9E] dark:border-[#333333] shrink-0">
        <div>
          {/* Circular Back Button (←) - Authentically Styled */}
          <div className="px-2 mb-6">
            <button
              onClick={() => setBackstageOpen(false)}
              className="w-10 h-10 rounded-full border border-white/80 hover:border-white hover:bg-white/15 flex items-center justify-center text-white transition shadow-sm cursor-pointer"
              title="Return to document (Esc)"
            >
              <ArrowLeft className="w-5 h-5 stroke-[2.5]" />
            </button>
          </div>

          {/* Primary Navigation Items with Emojis / Icons */}
          <nav className="space-y-0.5">
            {navItems.map((item) => {
              const isActive = backstageActiveSection === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item)}
                  className={`w-full text-left px-3 py-2 rounded-md text-[13px] tracking-wide transition flex items-center gap-3 cursor-pointer ${
                    isActive
                      ? 'bg-[#104A9B] text-white font-medium shadow-2xs'
                      : 'text-white/90 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <span className="shrink-0">{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Section (Account, Options) */}
        <div className="pt-2">
          {/* Divider line as seen in screenshot */}
          <div className="h-px bg-white/25 mx-2 my-2" />

          <nav className="space-y-1">
            {bottomNavItems.map((item) => {
              const isActive = backstageActiveSection === item.id;
              const isOptions = item.id === 'options';
              return (
                <button
                  key={item.id}
                  onClick={() => setBackstageOpen(true, item.id)}
                  className={`w-full text-left px-3 py-2 text-[13px] tracking-wide transition flex items-center gap-3 cursor-pointer ${
                    isOptions
                      ? isActive
                        ? 'border-2 border-white bg-[#104A9B] text-white font-semibold rounded-md'
                        : 'border border-white/60 hover:border-white text-white/95 hover:bg-white/10 rounded-md'
                      : isActive
                      ? 'bg-[#104A9B] text-white font-medium rounded-md'
                      : 'text-white/90 hover:bg-white/10 hover:text-white rounded-md'
                  }`}
                >
                  <span className="shrink-0">{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="text-[10px] text-white/50 px-3 pt-3">
            <span>DocuWord Pro</span>
          </div>
        </div>
      </div>

      {/* ======================================================== */}
      {/* 2. MAIN CONTENT STAGE (Light Grey / White Canvas) */}
      {/* ======================================================== */}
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

        {/* ========================================================= */}
        {/* SECTION: INFO */}
        {/* ========================================================= */}
        {backstageActiveSection === 'info' && (
          <div className="max-w-4xl space-y-6">
            <h1 className="text-2xl font-bold text-slate-900 border-b pb-3">Document Information</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Properties Box */}
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-5 space-y-4">
                <h2 className="text-sm font-semibold text-[#185ABD] uppercase tracking-wider">Properties</h2>

                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-slate-500 block">Title</span>
                    <span className="font-semibold text-slate-800">{metadata.title || 'Untitled Document'}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Word Count</span>
                    <span className="font-semibold text-slate-800 font-mono tabular-nums">{metadata.wordCount} words</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Characters</span>
                    <span className="font-semibold text-slate-800 font-mono tabular-nums">{metadata.charCount}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Reading Time</span>
                    <span className="font-semibold text-slate-800">~{metadata.readingTimeMinutes} min</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Page Size</span>
                    <span className="font-semibold text-slate-800 uppercase">{metadata.pageSize || 'a4'}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Orientation</span>
                    <span className="font-semibold text-slate-800 capitalize">{metadata.orientation || 'portrait'}</span>
                  </div>
                  <div className="col-span-2 pt-1 border-t border-slate-200 flex items-center justify-between">
                    <div>
                      <span className="text-slate-500 block">Page Numbers</span>
                      <span className="font-semibold text-slate-800 capitalize">
                        {(metadata.pageNumberFormat || 'page_x_of_y').replace(/_/g, ' ')} ({metadata.pageNumberPosition || 'right'})
                      </span>
                    </div>
                    <button
                      onClick={() => setPageNumberModalOpen(true)}
                      className="text-xs text-[#185ABD] font-semibold hover:underline bg-white px-2 py-1 rounded border border-slate-200 shadow-2xs"
                    >
                      Configure...
                    </button>
                  </div>
                </div>
              </div>

              {/* Related Dates & People */}
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-5 space-y-4">
                <h2 className="text-sm font-semibold text-[#185ABD] uppercase tracking-wider">Dates & Author</h2>

                <div className="space-y-3 text-xs">
                  <div className="flex items-center gap-3">
                    <Calendar className="w-4 h-4 text-slate-400" />
                    <div>
                      <span className="text-slate-500 block">Created</span>
                      <span className="font-medium text-slate-700">{new Date(metadata.createdAt || Date.now()).toLocaleString()}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Clock className="w-4 h-4 text-slate-400" />
                    <div>
                      <span className="text-slate-500 block">Last Modified</span>
                      <span className="font-medium text-slate-700">{new Date(metadata.updatedAt || Date.now()).toLocaleString()}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <User className="w-4 h-4 text-slate-400" />
                    <div>
                      <span className="text-slate-500 block">Author</span>
                      <span className="font-medium text-slate-700">{metadata.author || 'Executive User'}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 pt-2 border-t border-slate-200">
                    <Save className="w-4 h-4 text-emerald-600" />
                    <div>
                      <span className="text-slate-500 block">Auto-Save Protection</span>
                      <span className="font-medium text-slate-700">
                        {isAutoSaveEnabled ? 'Enabled (Every 30 seconds)' : 'Disabled'}
                        {lastAutoSavedAt && ` · Saved at ${new Date(lastAutoSavedAt).toLocaleTimeString()}`}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="flex items-center gap-3 pt-4 border-t border-slate-200">
              <button
                onClick={() => setBackstageOpen(false)}
                className="bg-[#185ABD] hover:bg-[#104A9B] text-white px-5 py-2 rounded text-xs font-medium transition cursor-pointer"
              >
                Return to Document
              </button>
              <button
                onClick={() => setBackstageOpen(true, 'save_as')}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-5 py-2 rounded text-xs font-medium transition cursor-pointer"
              >
                Save As Copy
              </button>
              <button
                onClick={() => setBackstageOpen(true, 'export')}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-5 py-2 rounded text-xs font-medium transition cursor-pointer"
              >
                Export Formats
              </button>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* SECTION: NEW */}
        {/* ========================================================= */}
        {backstageActiveSection === 'new' && (
          <div className="max-w-5xl space-y-6">
            <h1 className="text-2xl font-bold text-slate-900 border-b pb-3">Create New Document</h1>
            <p className="text-xs text-slate-600">Choose from official Microsoft Word 365 templates or start blank:</p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {DOCUMENT_TEMPLATES.map((tmpl) => (
                <div
                  key={tmpl.id}
                  onClick={() => loadTemplate(tmpl.id)}
                  className="group bg-white border border-slate-200 hover:border-[#185ABD] hover:shadow-md rounded-lg p-4 cursor-pointer transition flex flex-col justify-between h-56"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <FileText className="w-6 h-6 text-[#185ABD] group-hover:scale-105 transition" />
                      <span className="text-[10px] font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
                        {tmpl.badge}
                      </span>
                    </div>
                    <h3 className="font-bold text-sm text-slate-900 group-hover:text-[#185ABD] transition mb-1">
                      {tmpl.name}
                    </h3>
                    <p className="text-xs text-slate-500 line-clamp-3">{tmpl.description}</p>
                  </div>

                  <button className="w-full text-center text-xs font-semibold text-[#185ABD] group-hover:bg-[#185ABD] group-hover:text-white py-1.5 rounded transition">
                    Use Template
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* SECTION: OPEN */}
        {/* ========================================================= */}
        {backstageActiveSection === 'open' && (
          <div className="max-w-4xl space-y-6">
            <h1 className="text-2xl font-bold text-slate-900 border-b pb-3">Open Existing Document</h1>

            {/* Local disk file picker */}
            <div className="bg-blue-50/70 border border-blue-200 rounded-lg p-5 flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-sm text-slate-900 mb-1">Open from Your Local Computer</h3>
                <p className="text-xs text-slate-600">
                  Select any Word (.docx), OpenDocument (.odt), Text (.txt), or HTML file. 100% processed offline on device.
                </p>
              </div>
              <button
                onClick={handleOpenFileClick}
                className="bg-[#185ABD] hover:bg-[#104A9B] text-white px-5 py-2.5 rounded text-xs font-medium transition flex items-center gap-2 shrink-0 cursor-pointer"
              >
                <FolderOpen className="w-4 h-4" />
                <span>Browse Files...</span>
              </button>
            </div>

            {/* Recent documents */}
            <div>
              <h2 className="text-sm font-semibold text-slate-800 uppercase tracking-wider mb-3">Recent Documents</h2>
              {recentDocuments.length === 0 ? (
                <p className="text-xs text-slate-400">No recent documents found.</p>
              ) : (
                <div className="divide-y divide-slate-100 border rounded-lg overflow-hidden bg-white">
                  {recentDocuments.map((doc) => (
                    <div
                      key={doc.id}
                      className="p-3.5 hover:bg-slate-50 flex items-center justify-between transition cursor-pointer"
                      onClick={() => {
                        loadDocument(doc.title, content);
                        setBackstageOpen(false);
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <FileText className="w-5 h-5 text-[#185ABD]" />
                        <div>
                          <h4 className="font-semibold text-xs text-slate-900">{doc.title}</h4>
                          <span className="text-[11px] text-slate-400">
                            {doc.updatedAt} · {doc.wordCount} words
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteRecentDocument(doc.id);
                          }}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition cursor-pointer"
                          title="Remove from recents"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* SECTION: SAVE AS */}
        {/* ========================================================= */}
        {backstageActiveSection === 'save_as' && (
          <div className="max-w-4xl space-y-6">
            <h1 className="text-2xl font-bold text-slate-900 border-b pb-3">Save As</h1>
            <p className="text-xs text-slate-600">
              Save a new copy of your document to your device in your preferred file format:
            </p>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 space-y-5">
              {/* File Name */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">File Name</label>
                <input
                  type="text"
                  value={saveAsFileName}
                  onChange={(e) => setSaveAsFileName(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-md px-3 py-2 text-xs text-slate-900 outline-none focus:border-[#185ABD] focus:ring-1 focus:ring-[#185ABD]"
                  placeholder="Enter file name..."
                />
              </div>

              {/* Format Selection Cards */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-2">Save as type</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    { id: 'docx', label: 'Word Document (.docx)', desc: 'Standard Microsoft Word format' },
                    { id: 'pdf', label: 'PDF Document (.pdf)', desc: 'Fixed layout for printing and sharing' },
                    { id: 'odt', label: 'OpenDocument Text (.odt)', desc: 'LibreOffice & open standards' },
                    { id: 'txt', label: 'Plain Text (.txt)', desc: 'Unformatted plain text' },
                    { id: 'html', label: 'Web Page (.html)', desc: 'Standalone formatted HTML' },
                  ].map((fmt) => (
                    <button
                      key={fmt.id}
                      onClick={() => setSaveAsFormat(fmt.id as any)}
                      className={`text-left p-3 rounded-lg border transition cursor-pointer flex flex-col justify-between ${
                        saveAsFormat === fmt.id
                          ? 'border-[#185ABD] bg-blue-50/70 ring-2 ring-[#185ABD]/20'
                          : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <div className="font-semibold text-xs text-slate-800">{fmt.label}</div>
                      <div className="text-[10px] text-slate-500 mt-1">{fmt.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Save Destination */}
              <div className="p-3 bg-white border border-slate-200 rounded-lg flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Laptop className="w-5 h-5 text-[#185ABD]" />
                  <div>
                    <span className="text-xs font-semibold text-slate-800 block">Destination: This PC / Downloads</span>
                    <span className="text-[10px] text-slate-400">File will download directly to your default browser downloads folder.</span>
                  </div>
                </div>
                <span className="text-[11px] text-emerald-600 font-semibold bg-emerald-50 px-2.5 py-1 rounded-full">
                  Ready
                </span>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3 pt-2">
                <button
                  onClick={handleExecuteSaveAs}
                  className="bg-[#185ABD] hover:bg-[#104A9B] text-white px-6 py-2.5 rounded text-xs font-semibold transition flex items-center gap-2 cursor-pointer shadow-xs"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Copy</span>
                </button>
                <button
                  onClick={() => setBackstageOpen(false)}
                  className="bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 px-5 py-2.5 rounded text-xs font-medium transition cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* SECTION: PRINT */}
        {/* ========================================================= */}
        {backstageActiveSection === 'print' && (
          <div className="max-w-5xl space-y-6">
            <h1 className="text-2xl font-bold text-slate-900 border-b pb-3">Print</h1>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Column: Settings (5 cols) */}
              <div className="lg:col-span-5 space-y-5">
                {/* Big Print Button */}
                <div className="flex items-center gap-4 p-4 bg-slate-50 border border-slate-200 rounded-xl">
                  <button
                    onClick={() => {
                      setBackstageOpen(false);
                      setTimeout(() => window.print(), 200);
                    }}
                    className="flex flex-col items-center justify-center w-20 h-20 bg-[#185ABD] hover:bg-[#104A9B] text-white rounded-lg shadow-md transition cursor-pointer group"
                    title="Print Document"
                  >
                    <Printer className="w-7 h-7 mb-1 group-hover:scale-110 transition" />
                    <span className="text-xs font-bold">Print</span>
                  </button>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 block">Copies</label>
                    <div className="flex items-center border border-slate-300 rounded bg-white w-24">
                      <button
                        onClick={() => setPrintCopies(Math.max(1, printCopies - 1))}
                        className="px-2 py-1 hover:bg-slate-100 text-slate-600 font-bold text-xs"
                      >
                        -
                      </button>
                      <input
                        type="number"
                        min="1"
                        max="99"
                        value={printCopies}
                        onChange={(e) => setPrintCopies(Math.max(1, parseInt(e.target.value) || 1))}
                        className="w-full text-center outline-none text-xs font-semibold text-slate-800"
                      />
                      <button
                        onClick={() => setPrintCopies(printCopies + 1)}
                        className="px-2 py-1 hover:bg-slate-100 text-slate-600 font-bold text-xs"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>

                {/* Printer Selector */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Printer</label>
                  <select
                    value={selectedPrinter}
                    onChange={(e) => setSelectedPrinter(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded px-3 py-2 text-xs text-slate-800 outline-none focus:border-[#185ABD]"
                  >
                    <option value="Microsoft Print to PDF">Microsoft Print to PDF</option>
                    <option value="System Default Printer">System Default Printer</option>
                    <option value="OneNote Desktop">OneNote Desktop</option>
                  </select>
                </div>

                {/* Print Settings */}
                <div className="space-y-3 pt-2 border-t border-slate-200">
                  <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Settings</h3>

                  {/* Page Range */}
                  <div>
                    <label className="text-[11px] font-medium text-slate-600 block mb-1">Pages</label>
                    <select
                      value={printPageRange}
                      onChange={(e) => setPrintPageRange(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-xs text-slate-800"
                    >
                      <option value="all">Print All Pages</option>
                      <option value="current">Print Current Page</option>
                      <option value="custom">Custom Range...</option>
                    </select>
                  </div>

                  {/* Orientation */}
                  <div>
                    <label className="text-[11px] font-medium text-slate-600 block mb-1">Orientation</label>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setOrientation('portrait')}
                        className={`flex-1 py-1.5 px-2 rounded text-xs border text-center transition cursor-pointer ${
                          metadata.orientation === 'portrait'
                            ? 'bg-blue-50 border-[#185ABD] text-[#185ABD] font-semibold'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        Portrait Orientation
                      </button>
                      <button
                        onClick={() => setOrientation('landscape')}
                        className={`flex-1 py-1.5 px-2 rounded text-xs border text-center transition cursor-pointer ${
                          metadata.orientation === 'landscape'
                            ? 'bg-blue-50 border-[#185ABD] text-[#185ABD] font-semibold'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        Landscape Orientation
                      </button>
                    </div>
                  </div>

                  {/* Paper Size */}
                  <div>
                    <label className="text-[11px] font-medium text-slate-600 block mb-1">Paper Size</label>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setPageSize('letter')}
                        className={`flex-1 py-1.5 px-2 rounded text-xs border text-center transition cursor-pointer ${
                          metadata.pageSize === 'letter'
                            ? 'bg-blue-50 border-[#185ABD] text-[#185ABD] font-semibold'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        Letter (8.5" × 11")
                      </button>
                      <button
                        onClick={() => setPageSize('a4')}
                        className={`flex-1 py-1.5 px-2 rounded text-xs border text-center transition cursor-pointer ${
                          metadata.pageSize === 'a4'
                            ? 'bg-blue-50 border-[#185ABD] text-[#185ABD] font-semibold'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        A4 (8.27" × 11.69")
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Live Sheet Print Preview (7 cols) */}
              <div className="lg:col-span-7 bg-slate-100 p-6 rounded-xl border border-slate-200 flex flex-col items-center justify-center min-h-[460px]">
                <span className="text-[11px] font-semibold text-slate-400 mb-2 uppercase tracking-wider">
                  Print Preview (1 of 1)
                </span>
                <div
                  className="bg-white shadow-xl border border-slate-300 p-8 rounded-xs text-slate-800 transition-all overflow-hidden relative"
                  style={{
                    width: metadata.orientation === 'landscape' ? '380px' : '280px',
                    height: metadata.orientation === 'landscape' ? '240px' : '360px',
                  }}
                >
                  <div className="text-[10px] font-bold text-slate-900 border-b pb-1 mb-2 truncate">
                    {metadata.title || 'Untitled Document'}
                  </div>
                  <div
                    className="text-[7px] leading-tight text-slate-600 line-clamp-[16] overflow-hidden"
                    dangerouslySetInnerHTML={{ __html: content }}
                  />
                  <div className="absolute bottom-2 right-4 text-[7px] text-slate-400">Page 1</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* SECTION: SHARE */}
        {/* ========================================================= */}
        {backstageActiveSection === 'share' && (
          <div className="max-w-4xl space-y-6">
            <h1 className="text-2xl font-bold text-slate-900 border-b pb-3">Share</h1>
            <p className="text-xs text-slate-600">Share your document with colleagues or export for collaboration:</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Copy Document Link */}
              <div className="p-5 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                <div className="w-8 h-8 rounded-lg bg-blue-100 text-[#185ABD] flex items-center justify-center">
                  <Share2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900">Share with Anyone</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Copy a direct access link to this document editor with all formatting preserved.
                  </p>
                </div>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(window.location.href);
                    showToast('Direct document link copied to clipboard!');
                  }}
                  className="bg-[#185ABD] hover:bg-[#104A9B] text-white px-4 py-2 rounded text-xs font-semibold transition cursor-pointer flex items-center gap-1.5"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Web Link</span>
                </button>
              </div>

              {/* Copy Rich Text HTML */}
              <div className="p-5 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                <div className="w-8 h-8 rounded-lg bg-purple-100 text-purple-700 flex items-center justify-center">
                  <Copy className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900">Copy Formatted Text</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Copy rich HTML text to paste directly into Outlook, Gmail, Word, or Slack.
                  </p>
                </div>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(content);
                    showToast('Formatted document HTML copied to clipboard!');
                  }}
                  className="bg-purple-700 hover:bg-purple-800 text-white px-4 py-2 rounded text-xs font-semibold transition cursor-pointer flex items-center gap-1.5"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Formatted HTML</span>
                </button>
              </div>

              {/* Email as Attachment */}
              <div className="p-5 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900">Email Document</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Open your email client with document title and preview pre-populated.
                  </p>
                </div>
                <button
                  onClick={() => {
                    const subject = encodeURIComponent(`Document: ${metadata.title}`);
                    const body = encodeURIComponent(`Please review the document: ${metadata.title}\n\n${content.replace(/<[^>]*>?/gm, ' ').slice(0, 300)}...`);
                    window.location.href = `mailto:?subject=${subject}&body=${body}`;
                  }}
                  className="bg-slate-700 hover:bg-slate-800 text-white px-4 py-2 rounded text-xs font-semibold transition cursor-pointer flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send via Email</span>
                </button>
              </div>

              {/* Native Web Share */}
              <div className="p-5 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center">
                  <ExternalLink className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900">System Share Menu</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Use Windows or browser native sharing target sheet.
                  </p>
                </div>
                <button
                  onClick={() => {
                    if (navigator.share) {
                      navigator.share({
                        title: metadata.title,
                        text: `Review ${metadata.title} on DocuWord Pro`,
                        url: window.location.href,
                      }).catch(() => {});
                    } else {
                      navigator.clipboard.writeText(window.location.href);
                      showToast('Link copied to clipboard (system share unavailable)');
                    }
                  }}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white px-4 py-2 rounded text-xs font-semibold transition cursor-pointer flex items-center gap-1.5"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Share Sheet...</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* SECTION: EXPORT */}
        {/* ========================================================= */}
        {backstageActiveSection === 'export' && (
          <div className="max-w-4xl space-y-6">
            <h1 className="text-2xl font-bold text-slate-900 border-b pb-3">Export Document (All Formats)</h1>
            <p className="text-xs text-slate-600">
              Generate native files directly in your browser or local system without uploading to any remote server:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* .docx */}
              <div className="border border-slate-200 hover:border-[#185ABD] rounded-lg p-5 bg-white shadow-xs transition flex flex-col justify-between">
                <div>
                  <div className="w-9 h-9 bg-blue-100 rounded flex items-center justify-center text-[#185ABD] font-bold text-xs mb-3">
                    DOCX
                  </div>
                  <h3 className="font-bold text-sm text-slate-900 mb-1">Microsoft Word (.docx)</h3>
                  <p className="text-xs text-slate-500 mb-4">
                    Standard OpenXML file compatible with desktop Microsoft Office, Google Docs, and LibreOffice.
                  </p>
                </div>
                <button
                  onClick={() => exportToDocx(metadata.title, TauriDocxService.getEngine().toHtml() || content, {
                    margins: metadata.margins,
                    orientation: metadata.orientation as any,
                  })}
                  className="w-full bg-[#185ABD] hover:bg-[#104A9B] text-white py-2 rounded text-xs font-semibold transition cursor-pointer"
                >
                  Download .docx
                </button>
              </div>

              {/* .pdf */}
              <div className="border border-slate-200 hover:border-[#185ABD] rounded-lg p-5 bg-white shadow-xs transition flex flex-col justify-between">
                <div>
                  <div className="w-9 h-9 bg-rose-100 rounded flex items-center justify-center text-rose-600 font-bold text-xs mb-3">
                    PDF
                  </div>
                  <h3 className="font-bold text-sm text-slate-900 mb-1">Portable Document Format (.pdf)</h3>
                  <p className="text-xs text-slate-500 mb-4">
                    High-resolution vector document ready for professional printing, sharing, and archiving.
                  </p>
                </div>
                <button
                  onClick={() => {
                    setBackstageOpen(false);
                    exportToPdf(metadata.title);
                  }}
                  className="w-full bg-rose-600 hover:bg-rose-700 text-white py-2 rounded text-xs font-semibold transition cursor-pointer"
                >
                  Print / Save as PDF
                </button>
              </div>

              {/* .odt */}
              <div className="border border-slate-200 hover:border-[#185ABD] rounded-lg p-5 bg-white shadow-xs transition flex flex-col justify-between">
                <div>
                  <div className="w-9 h-9 bg-emerald-100 rounded flex items-center justify-center text-emerald-600 font-bold text-xs mb-3">
                    ODT
                  </div>
                  <h3 className="font-bold text-sm text-slate-900 mb-1">OpenDocument Text (.odt)</h3>
                  <p className="text-xs text-slate-500 mb-4">
                    Open standard OASIS format supported by LibreOffice, Apache OpenOffice, and AbiWord.
                  </p>
                </div>
                <button
                  onClick={() => exportToOdt(metadata.title, TauriDocxService.getEngine().toHtml() || content)}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-2 rounded text-xs font-semibold transition cursor-pointer"
                >
                  Download .odt
                </button>
              </div>

              {/* .txt & .html */}
              <div className="border border-slate-200 hover:border-[#185ABD] rounded-lg p-5 bg-white shadow-xs transition flex flex-col justify-between">
                <div>
                  <div className="w-9 h-9 bg-slate-100 rounded flex items-center justify-center text-slate-700 font-bold text-xs mb-3">
                    TXT/HTML
                  </div>
                  <h3 className="font-bold text-sm text-slate-900 mb-1">Plain Text or HTML</h3>
                  <p className="text-xs text-slate-500 mb-4">
                    Clean plain text for code editors, or standalone HTML file with embedded styling.
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => exportToTxt(metadata.title, content)}
                    className="flex-1 bg-slate-700 hover:bg-slate-800 text-white py-2 rounded text-xs font-semibold transition cursor-pointer"
                  >
                    .txt
                  </button>
                  <button
                    onClick={() => exportToHtml(metadata.title, TauriDocxService.getEngine().toHtml() || content)}
                    className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 py-2 rounded text-xs font-semibold transition cursor-pointer"
                  >
                    .html
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* SECTION: CLOSE */}
        {/* ========================================================= */}
        {backstageActiveSection === 'close' && (
          <div className="max-w-2xl space-y-6">
            <h1 className="text-2xl font-bold text-slate-900 border-b pb-3">Close Document</h1>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 space-y-4">
              <div className="flex items-center gap-3">
                <AlertCircle className="w-6 h-6 text-amber-500 shrink-0" />
                <div>
                  <h3 className="font-bold text-sm text-slate-900">
                    {hasUnsavedChanges
                      ? `Save changes to "${metadata.title}" before closing?`
                      : `Close "${metadata.title}"?`}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    {hasUnsavedChanges
                      ? 'You have unsaved changes in your document. Saving will preserve your work in local storage.'
                      : 'All changes are currently saved. You can safely close or start a fresh document.'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-3 border-t border-slate-200">
                <button
                  onClick={() => {
                    saveDocumentLocally(false);
                    handleCloseDocument(true);
                  }}
                  className="bg-[#185ABD] hover:bg-[#104A9B] text-white px-5 py-2 rounded text-xs font-semibold transition cursor-pointer"
                >
                  Save and Close
                </button>
                <button
                  onClick={() => handleCloseDocument(true)}
                  className="bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 px-4 py-2 rounded text-xs font-semibold transition cursor-pointer"
                >
                  Don't Save
                </button>
                <button
                  onClick={() => setBackstageOpen(false)}
                  className="bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 px-4 py-2 rounded text-xs font-medium transition cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* SECTION: ACCOUNT */}
        {/* ========================================================= */}
        {backstageActiveSection === 'account' && (
          <div className="max-w-4xl space-y-6">
            <h1 className="text-2xl font-bold text-slate-900 border-b pb-3">Account</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* User Profile */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">
                <h3 className="text-xs font-bold text-[#185ABD] uppercase tracking-wider">User Information</h3>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-[#185ABD] text-white font-bold text-lg flex items-center justify-center shadow-sm">
                    EU
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-slate-900">Executive User</h4>
                    <span className="text-xs text-slate-500">sampadchakrabarty81@gmail.com</span>
                    <span className="inline-block mt-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                      Connected · Local Admin
                    </span>
                  </div>
                </div>

                {/* Office Theme Setting */}
                <div className="pt-3 border-t border-slate-200">
                  <label className="text-xs font-semibold text-slate-700 block mb-1.5">Office Theme</label>
                  <select
                    value={optTheme}
                    onChange={(e) => handleThemeChange(e.target.value as OfficeAppTheme)}
                    className="w-full bg-white dark:bg-[#2D2D2D] border border-slate-300 dark:border-slate-600 rounded px-3 py-1.5 text-xs text-slate-800 dark:text-slate-100"
                  >
                    <option value="colorful">Colorful (Word 365 Blue)</option>
                    <option value="dark">Dark (Office Black / Dark Gray)</option>
                    <option value="light">White / Light</option>
                    <option value="system">Use System Setting</option>
                  </select>
                </div>
              </div>

              {/* Product Information */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-3">
                <h3 className="text-xs font-bold text-[#185ABD] uppercase tracking-wider">Product Information</h3>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-[#185ABD] rounded-lg flex items-center justify-center shadow-sm text-white font-black text-lg">
                    W
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-slate-900">DocuWord Pro for Windows</h4>
                    <span className="text-xs text-slate-500">Microsoft Word 365 Architecture Edition</span>
                  </div>
                </div>

                <div className="space-y-1.5 text-xs text-slate-600 pt-2 border-t border-slate-200">
                  <div className="flex justify-between">
                    <span>Version:</span>
                    <span className="font-mono text-slate-800">24.10 (Build 17928.20156)</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Architecture:</span>
                    <span className="font-mono text-slate-800">64-bit WebAssembly & Native Desktop</span>
                  </div>
                  <div className="flex justify-between">
                    <span>License:</span>
                    <span className="font-semibold text-emerald-600">Active · Standalone Offline</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}



        {/* ========================================================= */}
        {/* SECTION: OPTIONS (Highlighted in User's Screenshot Box) */}
        {/* ========================================================= */}
        {backstageActiveSection === 'options' && (
          <div className="max-w-5xl space-y-5">
            <h1 className="text-2xl font-bold text-slate-900 border-b pb-3">Word Options</h1>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
              {/* Options Category Tabs (Left) */}
              <div className="md:col-span-3 space-y-1 bg-slate-50 p-2 rounded-lg border border-slate-200">
                {[
                  { id: 'general', label: 'General' },
                  { id: 'display', label: 'Display' },
                  { id: 'proofing', label: 'Proofing' },
                  { id: 'save', label: 'Save' },
                  { id: 'language', label: 'Language' },
                  { id: 'advanced', label: 'Advanced' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setOptionsActiveTab(tab.id as any)}
                    className={`w-full text-left px-3 py-2 rounded text-xs font-medium transition cursor-pointer ${
                      optionsActiveTab === tab.id
                        ? 'bg-[#185ABD] text-white font-semibold shadow-2xs'
                        : 'text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Options Setting Body (Right) */}
              <div className="md:col-span-9 bg-slate-50 border border-slate-200 rounded-lg p-6 space-y-6">
                {/* 1. General Tab */}
                {optionsActiveTab === 'general' && (
                  <div className="space-y-5">
                    <h3 className="font-bold text-sm text-slate-900 border-b pb-2">User Interface & Personalization</h3>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">User Name</label>
                      <input
                        type="text"
                        value={optUserName}
                        onChange={(e) => setOptUserName(e.target.value)}
                        className="w-72 bg-white border border-slate-300 rounded px-3 py-1.5 text-xs text-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">Office Theme</label>
                      <select
                        value={optTheme}
                        onChange={(e) => handleThemeChange(e.target.value as OfficeAppTheme)}
                        className="w-72 bg-white dark:bg-[#2D2D2D] border border-slate-300 dark:border-slate-600 rounded px-3 py-1.5 text-xs text-slate-800 dark:text-slate-100"
                      >
                        <option value="colorful">Colorful (Word 365 Blue)</option>
                        <option value="dark">Dark (Office Black / Dark Gray)</option>
                        <option value="light">White / Light</option>
                        <option value="system">Use System Setting</option>
                      </select>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 block mt-1">
                        Switch between Word Dark Mode, Light Mode, Colorful, or sync with Windows system setting.
                      </span>
                    </div>
                  </div>
                )}

                {/* 2. Display Tab */}
                {optionsActiveTab === 'display' && (
                  <div className="space-y-4">
                    <h3 className="font-bold text-sm text-slate-900 border-b pb-2">Always show these formatting marks on the screen</h3>
                    <div className="space-y-2">
                      <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={showFormattingMarks}
                          onChange={toggleFormattingMarks}
                          className="rounded text-[#185ABD]"
                        />
                        <span>Paragraph marks (¶)</span>
                      </label>
                      <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                        <input type="checkbox" defaultChecked className="rounded text-[#185ABD]" />
                        <span>Spaces between words (·)</span>
                      </label>
                      <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                        <input type="checkbox" defaultChecked className="rounded text-[#185ABD]" />
                        <span>Hidden text</span>
                      </label>
                    </div>
                  </div>
                )}

                {/* 3. Proofing Tab */}
                {optionsActiveTab === 'proofing' && (
                  <div className="space-y-4">
                    <h3 className="font-bold text-sm text-slate-900 border-b pb-2">When correcting spelling and grammar in Word</h3>
                    <div className="space-y-2.5">
                      <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={isSpellCheckEnabled}
                          onChange={toggleSpellCheck}
                          className="rounded text-[#185ABD]"
                        />
                        <span className="font-medium">Check spelling as you type</span>
                      </label>
                      <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                        <input type="checkbox" defaultChecked className="rounded text-[#185ABD]" />
                        <span>Ignore words in UPPERCASE</span>
                      </label>
                      <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                        <input type="checkbox" defaultChecked className="rounded text-[#185ABD]" />
                        <span>Ignore words that contain numbers</span>
                      </label>
                    </div>
                  </div>
                )}

                {/* 4. Save Tab */}
                {optionsActiveTab === 'save' && (
                  <div className="space-y-4">
                    <h3 className="font-bold text-sm text-slate-900 border-b pb-2">Save documents</h3>
                    <div className="space-y-3">
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">Save files in this format:</label>
                        <select
                          value={optDefaultFormat}
                          onChange={(e) => setOptDefaultFormat(e.target.value)}
                          className="w-72 bg-white border border-slate-300 rounded px-3 py-1.5 text-xs text-slate-800"
                        >
                          <option value="docx">Word Document (*.docx)</option>
                          <option value="pdf">PDF Document (*.pdf)</option>
                          <option value="odt">OpenDocument Text (*.odt)</option>
                        </select>
                      </div>

                      <div className="pt-2">
                        <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer mb-2">
                          <input
                            type="checkbox"
                            checked={isAutoSaveEnabled}
                            onChange={toggleAutoSave}
                            className="rounded text-[#185ABD]"
                          />
                          <span className="font-medium">Save AutoRecover information every 30 seconds</span>
                        </label>
                        <span className="text-[11px] text-slate-500 block">
                          AutoRecover file location: Local Storage (`docuword_current_doc_v1`)
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* 5. Language Tab */}
                {optionsActiveTab === 'language' && (
                  <div className="space-y-4">
                    <h3 className="font-bold text-sm text-slate-900 border-b pb-2">Office authoring languages and proofing</h3>
                    <div className="p-3 bg-white border border-slate-200 rounded text-xs space-y-1">
                      <span className="font-semibold text-slate-800">English (United States) &lt;preferred&gt;</span>
                      <span className="text-emerald-600 block text-[11px]">Proofing installed · Standard dictionary active</span>
                    </div>
                  </div>
                )}

                {/* 6. Advanced Tab */}
                {optionsActiveTab === 'advanced' && (
                  <div className="space-y-4">
                    <h3 className="font-bold text-sm text-slate-900 border-b pb-2">Advanced Editing Options</h3>
                    <div className="space-y-2 text-xs text-slate-700">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" defaultChecked className="rounded text-[#185ABD]" />
                        <span>Typing replaces selected text</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" defaultChecked className="rounded text-[#185ABD]" />
                        <span>When selecting, automatically select entire word</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" defaultChecked className="rounded text-[#185ABD]" />
                        <span>Allow text to be dragged and dropped</span>
                      </label>
                    </div>
                  </div>
                )}

                {/* OK / Cancel Buttons */}
                <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
                  <button
                    onClick={() => {
                      setAppTheme(optTheme);
                      showToast('Options & Office Theme applied successfully!');
                      setBackstageOpen(false);
                    }}
                    className="bg-[#185ABD] hover:bg-[#104A9B] text-white px-5 py-2 rounded text-xs font-semibold transition cursor-pointer"
                  >
                    OK
                  </button>
                  <button
                    onClick={() => setBackstageOpen(false)}
                    className="bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 px-5 py-2 rounded text-xs font-medium transition cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Close Document Confirmation Dialog */}
      {showCloseModal && (
        <div className="fixed inset-0 bg-black/45 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-2xl border border-slate-300 max-w-md w-full p-6 text-slate-800 text-xs space-y-4 animate-in fade-in zoom-in-95 duration-100">
            <h3 className="font-bold text-sm text-slate-900">Microsoft Word</h3>
            <p className="text-slate-600">Want to save your changes to "{metadata.title || 'Untitled Document'}"?</p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => {
                  saveDocumentLocally(false);
                  handleCloseDocument(true);
                }}
                className="bg-[#185ABD] hover:bg-[#104A9B] text-white px-4 py-2 rounded text-xs font-semibold transition cursor-pointer"
              >
                Save
              </button>
              <button
                onClick={() => handleCloseDocument(true)}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded text-xs font-medium transition cursor-pointer"
              >
                Don't Save
              </button>
              <button
                onClick={() => setShowCloseModal(false)}
                className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 px-4 py-2 rounded text-xs font-medium transition cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
