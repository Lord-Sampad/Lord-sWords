import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Save,
  Undo2,
  Redo2,
  ChevronDown,
  History,
  Printer,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Wifi,
  WifiOff,
  Search,
  FileText,
  FolderOpen,
  FilePlus,
  Share2,
  Info,
  Settings,
  Lock,
  Replace,
  Clipboard,
  Type,
  AlignLeft,
  Palette,
  Table,
  Image,
  Bookmark,
  Link,
  MessageSquare,
  Calendar,
  Columns,
  Layout,
  Ruler,
  Moon,
  Sun,
  CheckSquare,
  Hash,
  Languages,
  Sparkles,
  X,
  ChevronRight,
  Sliders,
  Maximize2,
  Grid,
  ZoomIn,
} from 'lucide-react';
import { getCurrentWindow } from '@tauri-apps/api/window';
import { useDocumentStore, formatAutoSaveInterval } from '../../store/documentStore';
import { useShallow } from 'zustand/react/shallow';
import { TauriDocxService } from '../../services/tauriDocxService';
import {
  DesktopContextMenu,
  DesktopContextMenuItem,
  useDesktopContextMenu,
} from '../shared/DesktopContextMenu';

export const WindowsTitlebar: React.FC = () => {
  const {
    title,
    filePath,
    setTitle,
    saveDocument,
    saveDocumentLocally,
    hasUnsavedChanges,
    isAutoSaveEnabled,
    autoSaveIntervalSeconds,
    toggleAutoSave,
    isAutoSaving,
    isSaving,
    lastAutoSavedAt,
    undo,
    redo,
    undoMultiple,
    redoMultiple,
    canUndo,
    canRedo,
    undoHistory,
    redoHistory,
    refreshHistory,
    setExitConfirmOpen,
    setBackstageOpen,
    openOptionsToTab,
    setFindReplaceOpen,
    setFontDialogOpen,
    setParagraphDialogOpen,
    setPageSetupDialogOpen,
    setStylesPaneOpen,
    toggleSelectionPane,
    setBookmarksModalOpen,
    setLinkModalOpen,
    setCommentModalOpen,
    setCaptionDialogOpen,
    setSmartLookupOpen,
    setInsertTableDialogOpen,
    setDropCapDialogOpen,
    setDateTimeDialogOpen,
    setSignatureLineDialogOpen,
    setEncryptDialogOpen,
    setInsertPictureUrlDialogOpen,
    setDataImportModalOpen,
    setStatsOpen,
    setZoomDialogOpen,
    setMacrosDialogOpen,
    setClipboardDialogOpen,
    toggleDarkCanvas,
    toggleRuler,
    toggleGridlines,
    toggleSpellCheck,
    toggleTranslatorPane,
    openNewDocumentTab,
    setOrientation,
    setPageSize,
    setMargins,
  } = useDocumentStore(
    useShallow((s) => ({
      title: s.metadata.title,
      filePath: s.metadata.filePath,
      setTitle: s.setTitle,
      saveDocument: s.saveDocument,
      saveDocumentLocally: s.saveDocumentLocally,
      hasUnsavedChanges: s.hasUnsavedChanges,
      isAutoSaveEnabled: s.isAutoSaveEnabled,
      autoSaveIntervalSeconds: s.autoSaveIntervalSeconds,
      toggleAutoSave: s.toggleAutoSave,
      isAutoSaving: s.isAutoSaving,
      isSaving: s.isSaving,
      lastAutoSavedAt: s.lastAutoSavedAt,
      undo: s.undo,
      redo: s.redo,
      undoMultiple: s.undoMultiple,
      redoMultiple: s.redoMultiple,
      canUndo: s.canUndo,
      canRedo: s.canRedo,
      undoHistory: s.undoHistory,
      redoHistory: s.redoHistory,
      refreshHistory: s.refreshHistory,
      setExitConfirmOpen: s.setExitConfirmOpen,
      setBackstageOpen: s.setBackstageOpen,
      openOptionsToTab: s.openOptionsToTab,
      setFindReplaceOpen: s.setFindReplaceOpen,
      setFontDialogOpen: s.setFontDialogOpen,
      setParagraphDialogOpen: s.setParagraphDialogOpen,
      setPageSetupDialogOpen: s.setPageSetupDialogOpen,
      setStylesPaneOpen: s.setStylesPaneOpen,
      toggleSelectionPane: s.toggleSelectionPane,
      setBookmarksModalOpen: s.setBookmarksModalOpen,
      setLinkModalOpen: s.setLinkModalOpen,
      setCommentModalOpen: s.setCommentModalOpen,
      setCaptionDialogOpen: s.setCaptionDialogOpen,
      setSmartLookupOpen: s.setSmartLookupOpen,
      setInsertTableDialogOpen: s.setInsertTableDialogOpen,
      setDropCapDialogOpen: s.setDropCapDialogOpen,
      setDateTimeDialogOpen: s.setDateTimeDialogOpen,
      setSignatureLineDialogOpen: s.setSignatureLineDialogOpen,
      setEncryptDialogOpen: s.setEncryptDialogOpen,
      setInsertPictureUrlDialogOpen: s.setInsertPictureUrlDialogOpen,
      setDataImportModalOpen: s.setDataImportModalOpen,
      setStatsOpen: s.setStatsOpen,
      setZoomDialogOpen: s.setZoomDialogOpen,
      setMacrosDialogOpen: s.setMacrosDialogOpen,
      setClipboardDialogOpen: s.setClipboardDialogOpen,
      toggleDarkCanvas: s.toggleDarkCanvas,
      toggleRuler: s.toggleRuler,
      toggleGridlines: s.toggleGridlines,
      toggleSpellCheck: s.toggleSpellCheck,
      toggleTranslatorPane: s.toggleTranslatorPane,
      openNewDocumentTab: s.openNewDocumentTab,
      setOrientation: s.setOrientation,
      setPageSize: s.setPageSize,
      setMargins: s.setMargins,
    }))
  );
  const metadata = React.useMemo(() => ({ title, filePath }), [title, filePath]);

  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleInput, setTitleInput] = useState(metadata.title);
  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [isMaximized, setIsMaximized] = useState(false);
  const { menuState: titlebarMenu, openMenu: openTitlebarMenu, closeMenu: closeTitlebarMenu } =
    useDesktopContextMenu();

  // Undo / Redo dropdown history popover states
  const [isUndoMenuOpen, setIsUndoMenuOpen] = useState(false);
  const [isRedoMenuOpen, setIsRedoMenuOpen] = useState(false);
  const [hoveredUndoIndex, setHoveredUndoIndex] = useState<number | null>(null);
  const [hoveredRedoIndex, setHoveredRedoIndex] = useState<number | null>(null);
  const undoContainerRef = React.useRef<HTMLDivElement>(null);
  const redoContainerRef = React.useRef<HTMLDivElement>(null);

  // Tell Me / Search command palette state
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedResultIndex, setSelectedResultIndex] = useState(0);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  // Global shortcut listener for Alt+Q and Ctrl+E (Word Tell Me)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        (e.altKey && e.key.toLowerCase() === 'q') ||
        ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'e')
      ) {
        e.preventDefault();
        setIsSearchOpen(true);
        setTimeout(() => {
          searchInputRef.current?.focus();
          searchInputRef.current?.select();
        }, 50);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Click outside to close search popover
  useEffect(() => {
    const handleMouseDown = (e: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        setIsSearchOpen(false);
      }
    };
    if (isSearchOpen) {
      document.addEventListener('mousedown', handleMouseDown);
    }
    return () => document.removeEventListener('mousedown', handleMouseDown);
  }, [isSearchOpen]);

  // Reset selected index when search query changes
  useEffect(() => {
    setSelectedResultIndex(0);
  }, [searchQuery]);

  // Full Word 365 Command Palette Directory
  const commands = useMemo(() => [
    // File
    {
      id: 'print',
      title: 'Print Document',
      description: 'Open full print studio with high-resolution preview & settings',
      category: 'File' as const,
      shortcut: 'Ctrl+P',
      keywords: ['print', 'printer', 'hardcopy', 'paper', 'pdf', 'pages', 'preview', 'copies'],
      icon: <Printer className="w-3.5 h-3.5 text-blue-500" />,
      action: () => setBackstageOpen(true, 'print'),
    },
    {
      id: 'save',
      title: 'Save Document',
      description: 'Save changes to disk or local storage',
      category: 'File' as const,
      shortcut: 'Ctrl+S',
      keywords: ['save', 'write', 'store', 'disk', 'file'],
      icon: <Save className="w-3.5 h-3.5 text-emerald-500" />,
      action: () => saveDocument(),
    },
    {
      id: 'saveas',
      title: 'Save As',
      description: 'Save a new copy with different filename or format',
      category: 'File' as const,
      shortcut: 'F12',
      keywords: ['save as', 'duplicate', 'export', 'copy'],
      icon: <FileText className="w-3.5 h-3.5 text-indigo-500" />,
      action: () => setBackstageOpen(true, 'save_as'),
    },
    {
      id: 'open',
      title: 'Open Document',
      description: 'Open an existing DOCX file from computer',
      category: 'File' as const,
      shortcut: 'Ctrl+O',
      keywords: ['open', 'browse', 'load', 'file', 'read'],
      icon: <FolderOpen className="w-3.5 h-3.5 text-amber-500" />,
      action: () => setBackstageOpen(true, 'open'),
    },
    {
      id: 'new',
      title: 'New Blank Document',
      description: 'Create a new tabbed document',
      category: 'File' as const,
      shortcut: 'Ctrl+N',
      keywords: ['new', 'blank', 'create', 'add tab'],
      icon: <FilePlus className="w-3.5 h-3.5 text-cyan-500" />,
      action: () => openNewDocumentTab(),
    },
    {
      id: 'export_pdf',
      title: 'Export to PDF',
      description: 'Export pristine vector PDF document',
      category: 'File' as const,
      keywords: ['pdf', 'export', 'download', 'publish'],
      icon: <Share2 className="w-3.5 h-3.5 text-red-500" />,
      action: () => setBackstageOpen(true, 'export'),
    },
    {
      id: 'encrypt',
      title: 'Encrypt Document',
      description: 'Protect document with AES-256 password encryption',
      category: 'File' as const,
      keywords: ['encrypt', 'password', 'lock', 'protect', 'security'],
      icon: <Lock className="w-3.5 h-3.5 text-amber-500" />,
      action: () => setEncryptDialogOpen(true),
    },
    {
      id: 'doc_info',
      title: 'Document Properties',
      description: 'View file size, word counts, and metadata',
      category: 'File' as const,
      keywords: ['info', 'properties', 'stats', 'size', 'author'],
      icon: <Info className="w-3.5 h-3.5 text-blue-400" />,
      action: () => setBackstageOpen(true, 'info'),
    },
    {
      id: 'options',
      title: 'Signet Word Options',
      description: 'Configure editor preferences and defaults',
      category: 'File' as const,
      keywords: ['options', 'settings', 'preferences', 'config'],
      icon: <Settings className="w-3.5 h-3.5 text-slate-400" />,
      action: () => setBackstageOpen(true, 'options'),
    },

    // Edit
    {
      id: 'find',
      title: 'Find in Document',
      description: 'Search words and phrases across pages',
      category: 'Edit' as const,
      shortcut: 'Ctrl+F',
      keywords: ['find', 'search', 'lookup', 'text'],
      icon: <Search className="w-3.5 h-3.5 text-blue-500" />,
      action: () => setFindReplaceOpen(true, 'find'),
    },
    {
      id: 'replace',
      title: 'Replace Text',
      description: 'Find and replace terms with regex or wildcards',
      category: 'Edit' as const,
      shortcut: 'Ctrl+H',
      keywords: ['replace', 'substitute', 'swap', 'change text'],
      icon: <Replace className="w-3.5 h-3.5 text-emerald-500" />,
      action: () => setFindReplaceOpen(true, 'replace'),
    },
    {
      id: 'undo',
      title: 'Undo',
      description: 'Undo the last editing change',
      category: 'Edit' as const,
      shortcut: 'Ctrl+Z',
      keywords: ['undo', 'revert', 'back'],
      icon: <Undo2 className="w-3.5 h-3.5 text-amber-500" />,
      action: () => undo(),
    },
    {
      id: 'redo',
      title: 'Redo',
      description: 'Redo the previously undone change',
      category: 'Edit' as const,
      shortcut: 'Ctrl+Y',
      keywords: ['redo', 'repeat', 'forward'],
      icon: <Redo2 className="w-3.5 h-3.5 text-cyan-500" />,
      action: () => redo(),
    },
    {
      id: 'clipboard',
      title: 'Clipboard Manager',
      description: 'View copied items and paste history',
      category: 'Edit' as const,
      keywords: ['clipboard', 'copy', 'paste', 'history'],
      icon: <Clipboard className="w-3.5 h-3.5 text-violet-500" />,
      action: () => setClipboardDialogOpen(true),
    },

    // Format
    {
      id: 'font',
      title: 'Font Settings Dialog',
      description: 'Configure fonts, sizing, ligatures, and effects',
      category: 'Format' as const,
      shortcut: 'Ctrl+D',
      keywords: ['font', 'typeface', 'size', 'bold', 'italic', 'text color'],
      icon: <Type className="w-3.5 h-3.5 text-indigo-500" />,
      action: () => setFontDialogOpen(true),
    },
    {
      id: 'paragraph',
      title: 'Paragraph Formatting',
      description: 'Line spacing, indentation, and alignment',
      category: 'Format' as const,
      keywords: ['paragraph', 'spacing', 'indent', 'align', 'leading'],
      icon: <AlignLeft className="w-3.5 h-3.5 text-teal-500" />,
      action: () => setParagraphDialogOpen(true),
    },
    {
      id: 'styles',
      title: 'Styles & Formatting Pane',
      description: 'Manage Heading 1, 2, Title, and custom styles',
      category: 'Format' as const,
      keywords: ['styles', 'heading', 'title', 'theme', 'css'],
      icon: <Palette className="w-3.5 h-3.5 text-pink-500" />,
      action: () => setStylesPaneOpen(true),
    },

    // Insert
    {
      id: 'table',
      title: 'Insert Table',
      description: 'Add rows and columns with grid styling',
      category: 'Insert' as const,
      keywords: ['table', 'grid', 'rows', 'columns', 'cell'],
      icon: <Table className="w-3.5 h-3.5 text-blue-500" />,
      action: () => setInsertTableDialogOpen(true),
    },
    {
      id: 'picture',
      title: 'Insert Picture from URL',
      description: 'Embed images into document flow',
      category: 'Insert' as const,
      keywords: ['image', 'picture', 'photo', 'graphic', 'web image'],
      icon: <Image className="w-3.5 h-3.5 text-emerald-500" />,
      action: () => setInsertPictureUrlDialogOpen(true),
    },
    {
      id: 'link',
      title: 'Insert Hyperlink',
      description: 'Add link to web page or bookmark',
      category: 'Insert' as const,
      shortcut: 'Ctrl+K',
      keywords: ['link', 'url', 'hyperlink', 'anchor'],
      icon: <Link className="w-3.5 h-3.5 text-sky-500" />,
      action: () => setLinkModalOpen(true),
    },
    {
      id: 'bookmark',
      title: 'Insert Bookmark',
      description: 'Create jump targets inside document',
      category: 'Insert' as const,
      keywords: ['bookmark', 'mark', 'location', 'jump'],
      icon: <Bookmark className="w-3.5 h-3.5 text-purple-500" />,
      action: () => setBookmarksModalOpen(true),
    },
    {
      id: 'comment',
      title: 'Add Review Comment',
      description: 'Insert annotations and notes for reviewers',
      category: 'Insert' as const,
      keywords: ['comment', 'note', 'review', 'annotate'],
      icon: <MessageSquare className="w-3.5 h-3.5 text-amber-500" />,
      action: () => setCommentModalOpen(true),
    },
    {
      id: 'caption',
      title: 'Insert Caption',
      description: 'Add numbered figure or table caption',
      category: 'Insert' as const,
      keywords: ['caption', 'label', 'figure', 'table caption'],
      icon: <Hash className="w-3.5 h-3.5 text-blue-400" />,
      action: () => setCaptionDialogOpen(true),
    },
    {
      id: 'dropcap',
      title: 'Insert Drop Cap',
      description: 'Create large dropped initial capital letter',
      category: 'Insert' as const,
      keywords: ['drop cap', 'large letter', 'capital', 'decor'],
      icon: <Type className="w-3.5 h-3.5 text-indigo-400" />,
      action: () => setDropCapDialogOpen(true),
    },
    {
      id: 'datetime',
      title: 'Insert Date & Time',
      description: 'Insert current timestamp in chosen format',
      category: 'Insert' as const,
      keywords: ['date', 'time', 'timestamp', 'now', 'today'],
      icon: <Calendar className="w-3.5 h-3.5 text-cyan-500" />,
      action: () => setDateTimeDialogOpen(true),
    },
    {
      id: 'signature',
      title: 'Signature Line',
      description: 'Insert a formal digital or printable signature block',
      category: 'Insert' as const,
      keywords: ['signature', 'sign', 'autograph', 'line'],
      icon: <FileText className="w-3.5 h-3.5 text-emerald-400" />,
      action: () => setSignatureLineDialogOpen(true, 'setup'),
    },
    {
      id: 'dataimport',
      title: 'Import Data Table',
      description: 'Import spreadsheet rows from CSV or Excel file',
      category: 'Insert' as const,
      keywords: ['csv', 'excel', 'import', 'data', 'spreadsheet'],
      icon: <Grid className="w-3.5 h-3.5 text-emerald-600" />,
      action: () => setDataImportModalOpen(true, 'table'),
    },

    // Layout
    {
      id: 'pagesetup',
      title: 'Page Setup Dialog',
      description: 'Margins, paper size, columns, and orientation',
      category: 'Layout' as const,
      keywords: ['page setup', 'margins', 'paper', 'columns', 'layout'],
      icon: <Layout className="w-3.5 h-3.5 text-blue-500" />,
      action: () => setPageSetupDialogOpen(true, 'margins'),
    },
    {
      id: 'margins_normal',
      title: 'Normal Margins (1")',
      description: 'Standard 1-inch margins on all sides',
      category: 'Layout' as const,
      keywords: ['normal margins', '1 inch', 'standard margins'],
      icon: <Columns className="w-3.5 h-3.5 text-slate-500" />,
      action: () => setMargins({ top: 1, bottom: 1, left: 1, right: 1 }),
    },
    {
      id: 'margins_narrow',
      title: 'Narrow Margins (0.5")',
      description: 'Compact 0.5-inch margins for more text per page',
      category: 'Layout' as const,
      keywords: ['narrow margins', '0.5 inch', 'tight margins'],
      icon: <Columns className="w-3.5 h-3.5 text-slate-500" />,
      action: () => setMargins({ top: 0.5, bottom: 0.5, left: 0.5, right: 0.5 }),
    },
    {
      id: 'margins_wide',
      title: 'Wide Margins (1.5")',
      description: 'Spacious 1.5-inch margins for reading comfort',
      category: 'Layout' as const,
      keywords: ['wide margins', 'spacious', 'book margins'],
      icon: <Columns className="w-3.5 h-3.5 text-slate-500" />,
      action: () => setMargins({ top: 1, bottom: 1, left: 1.5, right: 1.5 }),
    },
    {
      id: 'orient_portrait',
      title: 'Portrait Orientation',
      description: 'Standard vertical page orientation',
      category: 'Layout' as const,
      keywords: ['portrait', 'vertical', 'orientation'],
      icon: <FileText className="w-3.5 h-3.5 text-blue-500" />,
      action: () => setOrientation('portrait'),
    },
    {
      id: 'orient_landscape',
      title: 'Landscape Orientation',
      description: 'Horizontal wide page orientation',
      category: 'Layout' as const,
      keywords: ['landscape', 'horizontal', 'orientation', 'wide'],
      icon: <FileText className="w-3.5 h-3.5 text-indigo-500" />,
      action: () => setOrientation('landscape'),
    },
    {
      id: 'size_letter',
      title: 'Paper Size: Letter (8.5 × 11 in)',
      description: 'North American standard Letter paper',
      category: 'Layout' as const,
      keywords: ['letter', 'paper size', '8.5x11'],
      icon: <FileText className="w-3.5 h-3.5 text-teal-500" />,
      action: () => setPageSize('letter'),
    },
    {
      id: 'size_a4',
      title: 'Paper Size: A4 (210 × 297 mm)',
      description: 'International standard ISO A4 paper',
      category: 'Layout' as const,
      keywords: ['a4', 'paper size', 'iso', 'metric'],
      icon: <FileText className="w-3.5 h-3.5 text-teal-500" />,
      action: () => setPageSize('a4'),
    },
    {
      id: 'size_legal',
      title: 'Paper Size: Legal (8.5 × 14 in)',
      description: 'Extended length legal document format',
      category: 'Layout' as const,
      keywords: ['legal', 'paper size', '8.5x14'],
      icon: <FileText className="w-3.5 h-3.5 text-teal-500" />,
      action: () => setPageSize('legal'),
    },
    {
      id: 'selection_pane',
      title: 'Selection Pane',
      description: 'View and manage objects, shapes, and layering order',
      category: 'Layout' as const,
      keywords: ['selection pane', 'layers', 'objects', 'shapes'],
      icon: <Sliders className="w-3.5 h-3.5 text-purple-500" />,
      action: () => toggleSelectionPane(),
    },

    // Review
    {
      id: 'spellcheck',
      title: 'Check Spelling & Proofing',
      description: 'Toggle real-time red wavy spellcheck squiggles',
      category: 'Review' as const,
      keywords: ['spell', 'spelling', 'grammar', 'proofing', 'squiggles'],
      icon: <CheckSquare className="w-3.5 h-3.5 text-emerald-500" />,
      action: () => toggleSpellCheck(),
    },
    {
      id: 'autocorrect',
      title: 'AutoCorrect & Text Expansion Options',
      description: 'Manage custom abbreviations, typo fixes, and signature expansions',
      category: 'Review' as const,
      keywords: ['autocorrect', 'text expansion', 'abbreviation', 'signature', 'typo', 'snippet'],
      icon: <Sparkles className="w-3.5 h-3.5 text-indigo-500" />,
      action: () => openOptionsToTab('autocorrect'),
    },
    {
      id: 'wordcount',
      title: 'Word Count & Document Stats',
      description: 'View words, characters, paragraphs, and reading time',
      category: 'Review' as const,
      keywords: ['word count', 'statistics', 'words', 'characters', 'reading time'],
      icon: <Hash className="w-3.5 h-3.5 text-blue-500" />,
      action: () => setStatsOpen(true),
    },
    {
      id: 'translate',
      title: 'Translate Pane',
      description: 'Translate selection or full document across 60+ languages',
      category: 'Review' as const,
      keywords: ['translate', 'language', 'multilingual'],
      icon: <Languages className="w-3.5 h-3.5 text-violet-500" />,
      action: () => toggleTranslatorPane(),
    },
    {
      id: 'smartlookup',
      title: 'Smart Lookup',
      description: 'Search definitions and web insights powered by Bing',
      category: 'Review' as const,
      keywords: ['smart lookup', 'insights', 'dictionary', 'definition', 'bing'],
      icon: <Sparkles className="w-3.5 h-3.5 text-amber-500" />,
      action: () => setSmartLookupOpen(true),
    },

    // View
    {
      id: 'zoom',
      title: 'Zoom Percentage Dialog',
      description: 'Magnify or reduce document canvas scale',
      category: 'View' as const,
      keywords: ['zoom', 'magnify', 'scale', 'percentage'],
      icon: <ZoomIn className="w-3.5 h-3.5 text-blue-500" />,
      action: () => setZoomDialogOpen(true),
    },
    {
      id: 'darkcanvas',
      title: 'Toggle Canvas Dark Mode',
      description: 'Switch between white paper and dark mode reading canvas',
      category: 'View' as const,
      keywords: ['dark mode', 'dark canvas', 'night mode', 'black background'],
      icon: <Moon className="w-3.5 h-3.5 text-slate-400" />,
      action: () => toggleDarkCanvas(),
    },
    {
      id: 'ruler',
      title: 'Toggle Ruler',
      description: 'Show or hide horizontal document ruler with tab stops',
      category: 'View' as const,
      keywords: ['ruler', 'guidelines', 'margins ruler', 'tabs'],
      icon: <Ruler className="w-3.5 h-3.5 text-amber-500" />,
      action: () => toggleRuler(),
    },
    {
      id: 'gridlines',
      title: 'Toggle Gridlines',
      description: 'Show or hide canvas alignment background grid',
      category: 'View' as const,
      keywords: ['gridlines', 'grid', 'alignment', 'graph'],
      icon: <Grid className="w-3.5 h-3.5 text-cyan-500" />,
      action: () => toggleGridlines(),
    },
    {
      id: 'macros',
      title: 'Macros & Automation',
      description: 'Record, edit, and run document macros',
      category: 'View' as const,
      keywords: ['macros', 'vba', 'script', 'automate'],
      icon: <Settings className="w-3.5 h-3.5 text-emerald-500" />,
      action: () => setMacrosDialogOpen(true),
    },
  ], [
    saveDocument,
    openNewDocumentTab,
    undo,
    redo,
    setBackstageOpen,
    openOptionsToTab,
    setFindReplaceOpen,
    setFontDialogOpen,
    setParagraphDialogOpen,
    setStylesPaneOpen,
    toggleSelectionPane,
    setBookmarksModalOpen,
    setLinkModalOpen,
    setCommentModalOpen,
    setCaptionDialogOpen,
    setSmartLookupOpen,
    setInsertTableDialogOpen,
    setDropCapDialogOpen,
    setDateTimeDialogOpen,
    setSignatureLineDialogOpen,
    setEncryptDialogOpen,
    setInsertPictureUrlDialogOpen,
    setDataImportModalOpen,
    setPageSetupDialogOpen,
    setMargins,
    setOrientation,
    setPageSize,
    toggleSpellCheck,
    setStatsOpen,
    toggleTranslatorPane,
    setZoomDialogOpen,
    toggleDarkCanvas,
    toggleRuler,
    toggleGridlines,
    setMacrosDialogOpen,
    setClipboardDialogOpen,
  ]);

  const filteredCommands = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) {
      // Suggested actions when empty
      return commands.filter((c) =>
        ['print', 'find', 'replace', 'pagesetup', 'table', 'wordcount', 'font', 'darkcanvas'].includes(c.id)
      );
    }
    return commands.filter((c) => {
      return (
        c.title.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.keywords.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [commands, searchQuery]);

  const docSearchItems = useMemo(() => {
    const q = searchQuery.trim();
    if (!q) return [];
    return [
      {
        id: 'doc-search-find',
        title: `Search document for "${q}"`,
        description: 'Find all occurrences across pages with highlight matches',
        category: 'Document Search' as const,
        shortcut: 'Ctrl+F',
        icon: <Search className="w-3.5 h-3.5 text-blue-500" />,
        action: () => {
          setFindReplaceOpen(true, 'find', q);
          setIsSearchOpen(false);
          setSearchQuery('');
        },
      },
      {
        id: 'doc-search-lookup',
        title: `Smart Lookup for "${q}"`,
        description: 'Research definitions and insights on the web',
        category: 'Insights' as const,
        icon: <Sparkles className="w-3.5 h-3.5 text-amber-500" />,
        action: () => {
          setSmartLookupOpen(true, q);
          setIsSearchOpen(false);
          setSearchQuery('');
        },
      },
    ];
  }, [searchQuery, setFindReplaceOpen, setSmartLookupOpen]);

  const allDisplayItems = useMemo(() => {
    return [...filteredCommands, ...docSearchItems];
  }, [filteredCommands, docSearchItems]);

  const handleKeyDownInSearch = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedResultIndex((prev) => (prev + 1) % Math.max(1, allDisplayItems.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedResultIndex((prev) => (prev - 1 + allDisplayItems.length) % Math.max(1, allDisplayItems.length));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const item = allDisplayItems[selectedResultIndex];
      if (item) {
        item.action();
        setIsSearchOpen(false);
        setSearchQuery('');
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setIsSearchOpen(false);
      searchInputRef.current?.blur();
    }
  };

  useEffect(() => {
    setTitleInput(metadata.title);
  }, [metadata.title]);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    refreshHistory();
    const handleUpdate = () => {
      refreshHistory();
    };
    window.addEventListener('native-docx-undo-redo', handleUpdate);
    window.addEventListener('native-docx-history-changed', handleUpdate);
    return () => {
      window.removeEventListener('native-docx-undo-redo', handleUpdate);
      window.removeEventListener('native-docx-history-changed', handleUpdate);
    };
  }, [refreshHistory]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (undoContainerRef.current && !undoContainerRef.current.contains(e.target as Node)) {
        setIsUndoMenuOpen(false);
      }
      if (redoContainerRef.current && !redoContainerRef.current.contains(e.target as Node)) {
        setIsRedoMenuOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsUndoMenuOpen(false);
        setIsRedoMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  // Sync window maximization state from Tauri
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
    return () => {
      if (unlisten) unlisten();
    };
  }, []);

  const handleTitleSubmit = () => {
    if (titleInput.trim()) {
      setTitle(titleInput.trim());
    } else {
      setTitleInput(metadata.title);
    }
    setIsEditingTitle(false);
  };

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
  };

  return (
    <div
      data-tauri-drag-region
      onDoubleClick={handleToggleMaximize}
      onContextMenu={(e) => {
        const t = e.target as HTMLElement | null;
        if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
        openTitlebarMenu(e);
      }}
      className="signet-titlebar h-8 bg-titlebar-bg text-titlebar-text flex items-center justify-between select-none text-xs border-b border-titlebar-border shrink-0 no-print cursor-default pl-1.5 pr-0 relative z-40 overflow-visible"
    >
      {/* Left: Brand Icon, Quick Access Toolbar, and Document Title */}
      <div className="flex items-center gap-1.5 overflow-visible" data-tauri-drag-region>
        {/* Signet Word Logo */}
        <div className="flex items-center gap-1.5 pl-0.5 pr-1.5 border-r border-white/20 shrink-0" data-tauri-drag-region>
          <div className="w-5 h-5 flex items-center justify-center shrink-0">
            <img src="/app-icon.png" alt="Signet Word" className="w-full h-full object-contain filter drop-shadow(0 1px 2px rgba(0,0,0,0.4))" />
          </div>
          <span className="font-semibold text-white text-[11px] tracking-tight hidden sm:inline select-none">Signet Word</span>
        </div>

        {/* Word 365 AutoSave Toggle Switch */}
        <button
          onClick={toggleAutoSave}
          className="flex items-center gap-1.5 px-1.5 h-5.5 rounded-[3px] bg-black/10 hover:bg-white/15 active:bg-white/25 border border-white/25 hover:border-white/40 transition-colors select-none group shrink-0 cursor-pointer"
          title={`AutoSave is ${
            isAutoSaveEnabled && autoSaveIntervalSeconds > 0
              ? `ON (Saves every ${formatAutoSaveInterval(autoSaveIntervalSeconds)} to local storage)`
              : 'OFF'
          }. Click to toggle.`}
        >
          <span className="text-[10px] font-medium text-white">AutoSave</span>
          <div
            className={`w-5.5 h-2.5 rounded-full transition-colors flex items-center p-0.5 border ${
              isAutoSaveEnabled ? 'bg-[#107C41] border-emerald-300 justify-end' : 'bg-black/25 border-white/30 justify-start'
            }`}
          >
            <div className="w-1.5 h-1.5 rounded-full bg-white shadow-xs" />
          </div>
        </button>

        {/* Quick Access Icons */}
        <div className="flex items-center gap-0.5 shrink-0 overflow-visible relative">
          <button
            onClick={() => {
              saveDocument();
            }}
            title={hasUnsavedChanges ? 'Save (Ctrl+S) - Unsaved changes' : 'Save (Ctrl+S)'}
            className="w-6 h-6 flex items-center justify-center rounded-[3px] border border-transparent hover:border-white/20 hover:bg-white/15 text-white active:bg-white/25 transition-colors cursor-pointer relative"
          >
            <Save className="w-3 h-3 text-white" strokeWidth={2.2} />
            {hasUnsavedChanges && (
              <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-amber-400 ring-1 ring-[#185ABD]" />
            )}
          </button>
          {/* Word 365 Undo Split Button with Dropdown Arrow */}
          <div className="relative flex items-center" ref={undoContainerRef}>
            <button
              onClick={() => undo()}
              disabled={!canUndo}
              title="Undo (Ctrl+Z)"
              className={`h-6 px-1.5 flex items-center justify-center rounded-l-[3px] border border-transparent transition-colors ${
                canUndo
                  ? 'hover:border-white/20 hover:bg-white/15 text-white active:bg-white/25 cursor-pointer'
                  : 'text-white/30 cursor-not-allowed'
              }`}
            >
              <Undo2 className="w-3 h-3" strokeWidth={2.2} />
            </button>
            <button
              onClick={async () => {
                await refreshHistory();
                setIsUndoMenuOpen((prev) => !prev);
                setIsRedoMenuOpen(false);
              }}
              title="Undo History - Move back to a point in document"
              className={`h-6 px-0.5 flex items-center justify-center rounded-r-[3px] border-r border-y border-transparent transition-colors hover:border-white/20 hover:bg-white/15 text-white active:bg-white/25 cursor-pointer ${
                isUndoMenuOpen ? 'bg-white/20 border-white/25' : ''
              }`}
            >
              <ChevronDown className="w-2.5 h-2.5" />
            </button>

            {/* Undo History Dropdown Dialog */}
            {isUndoMenuOpen && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute top-7 left-0 bg-surface-primary border border-surface-border rounded-md shadow-2xl z-50 w-60 text-surface-text text-xs overflow-hidden animate-in fade-in-50 zoom-in-95 duration-100"
              >
                <div className="bg-surface-secondary px-3 py-1.5 border-b border-surface-border flex items-center justify-between text-[11px] font-semibold text-surface-text">
                  <span className="flex items-center gap-1.5">
                    <History className="w-3 h-3 text-brand-primary" />
                    Undo History
                  </span>
                  <span className="text-[10px] text-surface-text-muted font-normal">
                    {undoHistory.length} {undoHistory.length === 1 ? 'action' : 'actions'}
                  </span>
                </div>

                <div className="max-h-56 overflow-y-auto py-1">
                  {undoHistory.length === 0 ? (
                    <div className="px-3 py-3 text-center text-surface-text-muted text-[11px] italic">
                      No actions to undo
                    </div>
                  ) : (
                    undoHistory.map((item, idx) => {
                      const isHovered = hoveredUndoIndex !== null && idx <= hoveredUndoIndex;
                      return (
                        <button
                          key={item.id || idx}
                          onMouseEnter={() => setHoveredUndoIndex(idx)}
                          onMouseLeave={() => setHoveredUndoIndex(null)}
                          onClick={async () => {
                            await undoMultiple(idx + 1);
                            setIsUndoMenuOpen(false);
                            setHoveredUndoIndex(null);
                          }}
                          className={`w-full text-left px-3 py-1.5 flex items-center justify-between cursor-pointer transition-colors text-xs ${
                            isHovered
                              ? 'bg-blue-100/90 dark:bg-blue-900/40 text-brand-primary dark:text-blue-300 font-medium'
                              : 'hover:bg-surface-hover text-surface-text'
                          }`}
                        >
                          <span className="truncate">{item.label}</span>
                          <span className="text-[9.5px] text-surface-text-muted ml-2 shrink-0">
                            {idx === 0 ? 'Latest' : `-${idx}`}
                          </span>
                        </button>
                      );
                    })
                  )}
                </div>

                {undoHistory.length > 0 && (
                  <div className="bg-surface-secondary px-3 py-1.5 border-t border-surface-border text-center text-[10px] text-brand-primary font-semibold">
                    {hoveredUndoIndex !== null
                      ? `Undo ${hoveredUndoIndex + 1} action${hoveredUndoIndex > 0 ? 's' : ''}`
                      : 'Hover to select point in document'}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Word 365 Redo Split Button with Dropdown Arrow */}
          <div className="relative flex items-center" ref={redoContainerRef}>
            <button
              onClick={() => redo()}
              disabled={!canRedo}
              title="Redo (Ctrl+Y)"
              className={`h-6 px-1.5 flex items-center justify-center rounded-l-[3px] border border-transparent transition-colors ${
                canRedo
                  ? 'hover:border-white/20 hover:bg-white/15 text-white active:bg-white/25 cursor-pointer'
                  : 'text-white/30 cursor-not-allowed'
              }`}
            >
              <Redo2 className="w-3 h-3" strokeWidth={2.2} />
            </button>
            <button
              onClick={async () => {
                await refreshHistory();
                setIsRedoMenuOpen((prev) => !prev);
                setIsUndoMenuOpen(false);
              }}
              title="Redo History - Move forward to a point in document"
              className={`h-6 px-0.5 flex items-center justify-center rounded-r-[3px] border-r border-y border-transparent transition-colors hover:border-white/20 hover:bg-white/15 text-white active:bg-white/25 cursor-pointer ${
                isRedoMenuOpen ? 'bg-white/20 border-white/25' : ''
              }`}
            >
              <ChevronDown className="w-2.5 h-2.5" />
            </button>

            {/* Redo History Dropdown Dialog */}
            {isRedoMenuOpen && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute top-7 left-0 bg-surface-primary border border-surface-border rounded-md shadow-2xl z-50 w-60 text-surface-text text-xs overflow-hidden animate-in fade-in-50 zoom-in-95 duration-100"
              >
                <div className="bg-surface-secondary px-3 py-1.5 border-b border-surface-border flex items-center justify-between text-[11px] font-semibold text-surface-text">
                  <span className="flex items-center gap-1.5">
                    <History className="w-3 h-3 text-brand-primary" />
                    Redo History
                  </span>
                  <span className="text-[10px] text-surface-text-muted font-normal">
                    {redoHistory.length} {redoHistory.length === 1 ? 'action' : 'actions'}
                  </span>
                </div>

                <div className="max-h-56 overflow-y-auto py-1">
                  {redoHistory.length === 0 ? (
                    <div className="px-3 py-3 text-center text-surface-text-muted text-[11px] italic">
                      No actions to redo
                    </div>
                  ) : (
                    redoHistory.map((item, idx) => {
                      const isHovered = hoveredRedoIndex !== null && idx <= hoveredRedoIndex;
                      return (
                        <button
                          key={item.id || idx}
                          onMouseEnter={() => setHoveredRedoIndex(idx)}
                          onMouseLeave={() => setHoveredRedoIndex(null)}
                          onClick={async () => {
                            await redoMultiple(idx + 1);
                            setIsRedoMenuOpen(false);
                            setHoveredRedoIndex(null);
                          }}
                          className={`w-full text-left px-3 py-1.5 flex items-center justify-between cursor-pointer transition-colors text-xs ${
                            isHovered
                              ? 'bg-blue-100/90 dark:bg-blue-900/40 text-brand-primary dark:text-blue-300 font-medium'
                              : 'hover:bg-surface-hover text-surface-text'
                          }`}
                        >
                          <span className="truncate">{item.label}</span>
                          <span className="text-[9.5px] text-surface-text-muted ml-2 shrink-0">
                            {idx === 0 ? 'Next' : `+${idx}`}
                          </span>
                        </button>
                      );
                    })
                  )}
                </div>

                {redoHistory.length > 0 && (
                  <div className="bg-surface-secondary px-3 py-1.5 border-t border-surface-border text-center text-[10px] text-brand-primary font-semibold">
                    {hoveredRedoIndex !== null
                      ? `Redo ${hoveredRedoIndex + 1} action${hoveredRedoIndex > 0 ? 's' : ''}`
                      : 'Hover to select point in document'}
                  </div>
                )}
              </div>
            )}
          </div>
          <button
            onClick={() => {
              setBackstageOpen(true, 'print');
            }}
            title="Print (Ctrl+P) - Open Print Preview and Settings"
            className="w-6 h-6 hidden md:flex items-center justify-center rounded-[3px] border border-transparent hover:border-white/20 hover:bg-white/15 text-white active:bg-white/25 transition-colors cursor-pointer"
          >
            <Printer className="w-3 h-3" strokeWidth={2.2} />
          </button>
        </div>

        {/* Divider */}
        <div className="h-3.5 w-px bg-white/20 mx-0.5 shrink-0" data-tauri-drag-region />

        {/* Document Title Rename Field */}
        <div className="flex items-center gap-1.5 pl-0.5">
          {isEditingTitle ? (
            <input
              type="text"
              value={titleInput}
              onChange={(e) => setTitleInput(e.target.value)}
              onBlur={handleTitleSubmit}
              onKeyDown={(e) => e.key === 'Enter' && handleTitleSubmit()}
              autoFocus
              className="bg-white/20 text-white px-1.5 py-0 rounded-[3px] text-[11px] font-medium outline-none border border-white/50 max-w-[200px] h-5.5 shadow-[inset_0_1px_2px_rgba(0,0,0,0.2)]"
            />
          ) : (
            <button
              onClick={() => setIsEditingTitle(true)}
              title="Click to rename document"
              className="font-medium text-white hover:bg-white/15 hover:border-white/25 border border-transparent px-1.5 rounded-[3px] text-[11px] transition-colors truncate max-w-[200px] text-left cursor-pointer h-5.5 flex items-center"
            >
              {metadata.title || 'Untitled document'}
            </button>
          )}

          {/* Saved Status Indicator */}
          <div className="flex items-center gap-1 text-[10px] select-none" data-tauri-drag-region>
            {isAutoSaving || isSaving ? (
              <span className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-200 animate-pulse font-medium border border-cyan-400/30">
                <RefreshCw className="w-2.5 h-2.5 animate-spin" strokeWidth={2.2} />
                <span>{isAutoSaving ? 'Auto-saving...' : 'Saving...'}</span>
              </span>
            ) : hasUnsavedChanges ? (
              <span
                className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-200 font-medium border border-amber-400/30"
                title={
                  metadata.filePath
                    ? `Unsaved changes in ${metadata.filePath} (Press Ctrl+S to save)`
                    : 'Unsaved document (Press Ctrl+S to save to disk)'
                }
              >
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse shrink-0" />
                <span>Unsaved</span>
              </span>
            ) : metadata.filePath ? (
              <span
                className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-200 font-medium border border-emerald-400/25"
                title={`Saved to disk at ${metadata.filePath}`}
              >
                <CheckCircle2 className="w-2.5 h-2.5 text-emerald-300 shrink-0" strokeWidth={2.2} />
                <span>Saved</span>
              </span>
            ) : lastAutoSavedAt ? (
              <span
                className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-blue-500/15 text-blue-200 font-medium border border-blue-400/25"
                title={`Saved locally at ${new Date(lastAutoSavedAt).toLocaleTimeString()}`}
              >
                <CheckCircle2 className="w-2.5 h-2.5 text-blue-300 shrink-0" strokeWidth={2.2} />
                <span>Saved locally</span>
              </span>
            ) : (
              <span
                className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-white/10 text-white/70 font-medium border border-white/20"
                title="New untitled document (Press Ctrl+S to save to PC)"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-white/50 shrink-0" />
                <span>Not saved</span>
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Center: Functional Word 365 Tell Me / Search Bar */}
      <div
        ref={searchContainerRef}
        className="hidden md:flex items-center justify-center flex-1 max-w-xs lg:max-w-md px-3 relative z-50"
      >
        <div
          onClick={() => {
            setIsSearchOpen(true);
            searchInputRef.current?.focus();
          }}
          className={`w-full transition-all duration-150 rounded-[4px] px-2.5 h-6 flex items-center gap-1.5 cursor-text text-xs border ${
            isSearchOpen
              ? 'bg-white text-slate-800 border-white shadow-md'
              : 'bg-black/15 hover:bg-white/15 text-white/90 border-white/25 hover:border-white/40 shadow-[inset_0_1px_2px_rgba(0,0,0,0.15)]'
          }`}
        >
          <Search
            className={`w-3 h-3 shrink-0 ${isSearchOpen ? 'text-brand-primary' : 'text-white/70'}`}
            strokeWidth={2.2}
          />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              if (!isSearchOpen) setIsSearchOpen(true);
            }}
            onFocus={() => setIsSearchOpen(true)}
            onKeyDown={handleKeyDownInSearch}
            placeholder="Search commands... (Alt+Q)"
            className={`w-full bg-transparent outline-none text-[11px] font-normal truncate ${
              isSearchOpen ? 'text-slate-800 placeholder:text-slate-400' : 'text-white placeholder:text-white/70'
            }`}
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setSearchQuery('');
                searchInputRef.current?.focus();
              }}
              className="p-0.5 hover:bg-black/10 rounded-full text-slate-500 cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          ) : (
            <kbd
              className={`hidden sm:inline-block text-[9px] font-mono px-1 py-0.2 rounded border select-none shrink-0 ${
                isSearchOpen
                  ? 'bg-slate-100 text-slate-500 border-slate-300'
                  : 'bg-white/10 text-white/75 border-white/20'
              }`}
            >
              Alt+Q
            </kbd>
          )}
        </div>

        {/* Dropdown Command Palette Popover */}
        {isSearchOpen && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute top-full left-0 right-0 mt-1.5 bg-surface-primary border border-surface-border rounded-xl shadow-2xl z-50 text-surface-text text-xs overflow-hidden animate-in fade-in zoom-in-95 duration-100 max-h-[380px] flex flex-col"
          >
            {/* Header label */}
            <div className="bg-surface-secondary px-3 py-1.5 border-b border-surface-border flex items-center justify-between text-[11px] font-semibold text-surface-text shrink-0">
              <span className="flex items-center gap-1.5">
                {searchQuery.trim() ? (
                  <>
                    <Sliders className="w-3 h-3 text-brand-primary" />
                    <span>Matching Commands ({allDisplayItems.length})</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3 h-3 text-brand-primary" />
                    <span>Suggested Actions</span>
                  </>
                )}
              </span>
              <span className="text-[10px] text-surface-text-muted font-normal">
                Press Enter to run
              </span>
            </div>

            {/* Items list */}
            <div className="overflow-y-auto py-1 flex-1 divide-y divide-surface-border/40">
              {allDisplayItems.length === 0 ? (
                <div className="px-4 py-6 text-center text-surface-text-muted text-xs">
                  <p className="font-medium text-surface-text">No matching commands found</p>
                  <p className="text-[11px] mt-0.5">Try searching for font, print, margins, table, or dark mode.</p>
                </div>
              ) : (
                allDisplayItems.map((item, idx) => {
                  const isSelected = idx === selectedResultIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseEnter={() => setSelectedResultIndex(idx)}
                      onClick={() => {
                        item.action();
                        setIsSearchOpen(false);
                        setSearchQuery('');
                      }}
                      className={`w-full text-left px-3 py-2 flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-blue-50 dark:bg-blue-900/30 text-brand-primary dark:text-blue-300 border-l-3 border-brand-primary pl-2.5'
                          : 'hover:bg-surface-hover text-surface-text'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        <div className="w-6 h-6 rounded-md bg-surface-secondary flex items-center justify-center shrink-0 border border-surface-border/60">
                          {item.icon}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="font-medium text-xs truncate flex items-center gap-1.5">
                            <span>{item.title}</span>
                            <span className="text-[9.5px] px-1.5 py-0.2 rounded bg-surface-secondary text-surface-text-muted border border-surface-border/50 font-normal">
                              {item.category}
                            </span>
                          </div>
                          <p className="text-[10.5px] text-surface-text-muted truncate mt-0.5">
                            {item.description}
                          </p>
                        </div>
                      </div>

                      {item.shortcut && (
                        <kbd className="text-[9.5px] font-mono px-1.5 py-0.5 rounded bg-surface-secondary text-surface-text-muted border border-surface-border/60 shrink-0">
                          {item.shortcut}
                        </kbd>
                      )}
                    </button>
                  );
                })
              )}
            </div>

            {/* Footer tip */}
            <div className="bg-surface-secondary/70 px-3 py-1.5 border-t border-surface-border flex items-center justify-between text-[10px] text-surface-text-muted shrink-0">
              <span>↑ / ↓ to navigate</span>
              <span>Esc to dismiss</span>
            </div>
          </div>
        )}
      </div>

      {/* Right: Network Status, and Windows Window Controls */}
      <div className="flex items-center shrink-0">
        {/* Online / Offline status */}
        <div
          className="flex items-center gap-1 px-1.5 h-5.5 rounded-[3px] text-[10px] text-white/85 select-none mr-1.5"
          title={isOnline ? 'Online (AI Copilot available)' : 'Offline (Word Processor 100% active)'}
          data-tauri-drag-region
        >
          {isOnline ? (
            <Wifi className="w-2.5 h-2.5 text-emerald-300" strokeWidth={2.2} />
          ) : (
            <WifiOff className="w-2.5 h-2.5 text-amber-300" strokeWidth={2.2} />
          )}
          <span className="hidden sm:inline" data-tauri-drag-region>{isOnline ? 'Online' : 'Offline'}</span>
        </div>

        {/* Sharp Windows Window Buttons: Minimize, Maximize/Restore, Close */}
        <div className="flex items-center shrink-0 h-8">
          <button
            onClick={handleMinimize}
            className="w-11 h-8 rounded-none flex items-center justify-center text-white/90 hover:text-white hover:bg-white/15 active:bg-white/25 transition-colors duration-75 cursor-pointer"
            title="Minimize"
          >
            <svg className="w-2.5 h-2.5" viewBox="0 0 10 10" shapeRendering="crispEdges">
              <line x1="0" y1="5" x2="10" y2="5" stroke="currentColor" strokeWidth="1" />
            </svg>
          </button>
          <button
            onClick={handleToggleMaximize}
            className="w-11 h-8 rounded-none flex items-center justify-center text-white/90 hover:text-white hover:bg-white/15 active:bg-white/25 transition-colors duration-75 cursor-pointer"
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
            className="w-11.5 h-8 rounded-none flex items-center justify-center text-white/90 hover:text-white hover:bg-[#C42B1C] active:bg-[#B32719] transition-colors duration-75 cursor-pointer"
            title="Close"
          >
            <svg className="w-2.5 h-2.5" viewBox="0 0 10 10" stroke="currentColor" strokeWidth="1" strokeLinecap="square">
              <line x1="0.5" y1="0.5" x2="9.5" y2="9.5" />
              <line x1="9.5" y1="0.5" x2="0.5" y2="9.5" />
            </svg>
          </button>
        </div>
      </div>
      <DesktopContextMenu
        isOpen={titlebarMenu.isOpen}
        x={titlebarMenu.x}
        y={titlebarMenu.y}
        onClose={closeTitlebarMenu}
        testId="titlebar-context-menu"
        ariaLabel="Titlebar Context Menu"
        items={[
          { type: 'header', label: metadata.title || 'Signet Word' },
          {
            type: 'item',
            id: 'tb-rename',
            label: 'Rename Document',
            icon: <Type className="w-3.5 h-3.5" />,
            onSelect: () => setIsEditingTitle(true),
          },
          {
            type: 'item',
            id: 'tb-save',
            label: 'Save Document',
            shortcut: 'Ctrl+S',
            icon: <Save className="w-3.5 h-3.5" />,
            onSelect: () => saveDocumentLocally(),
          },
          {
            type: 'item',
            id: 'tb-undo',
            label: 'Undo',
            shortcut: 'Ctrl+Z',
            disabled: !canUndo,
            icon: <Undo2 className="w-3.5 h-3.5" />,
            onSelect: () => undo(),
          },
          {
            type: 'item',
            id: 'tb-redo',
            label: 'Redo',
            shortcut: 'Ctrl+Y',
            disabled: !canRedo,
            icon: <Redo2 className="w-3.5 h-3.5" />,
            onSelect: () => redo(),
          },
          { type: 'divider' },
          {
            type: 'item',
            id: 'tb-dark-canvas',
            label: 'Dark Canvas Page',
            checked: useDocumentStore.getState().isDarkCanvas,
            onSelect: () => toggleDarkCanvas(),
          },
          {
            type: 'item',
            id: 'tb-ruler',
            label: 'Show Ruler',
            checked: useDocumentStore.getState().isRulerVisible,
            onSelect: () => toggleRuler(),
          },
          { type: 'divider' },
          {
            type: 'item',
            id: 'tb-customize-ribbon',
            label: 'Customize Ribbon...',
            icon: <Sliders className="w-3.5 h-3.5" />,
            onSelect: () => openOptionsToTab('ribbon'),
          },
          {
            type: 'item',
            id: 'tb-maximize',
            label: isMaximized ? 'Restore Window' : 'Maximize Window',
            icon: <Maximize2 className="w-3.5 h-3.5" />,
            onSelect: () => handleToggleMaximize(),
          },
        ]}
      />
    </div>
  );
};
