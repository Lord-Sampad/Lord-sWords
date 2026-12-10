import { useDocumentStore } from '../store/documentStore';

export interface WorkspaceShortcutContext {
  selectedText?: string;
}

/**
 * Dispatches application/UI-level shortcut commands against the Zustand document store.
 * Returns true if the command was handled at the workspace/store level, or false if it
 * must be executed by the active DocumentCanvas editor.
 */
export function executeWorkspaceShortcutCommand(
  commandId: string,
  context: WorkspaceShortcutContext = {}
): boolean {
  const store = useDocumentStore.getState();

  switch (commandId) {
    case 'newDocument':
      store.openNewDocumentTab();
      return true;
    case 'openDocument':
      store.setBackstageOpen(true, 'open');
      return true;
    case 'saveDocument':
      void store.saveDocument();
      return true;
    case 'saveAs':
      store.setBackstageOpen(true, 'save_as');
      return true;
    case 'printDocument':
      store.setBackstageOpen(true, 'print');
      return true;
    case 'closeTab':
      store.closeDocumentTab(store.activeTabId);
      return true;
    case 'nextTab':
    case 'prevTab': {
      const tabs = store.documentTabs || [];
      if (tabs.length > 1) {
        const currentIndex = tabs.findIndex((t) => t.id === store.activeTabId);
        const delta = commandId === 'prevTab' ? -1 : 1;
        const nextIndex = (currentIndex + delta + tabs.length) % tabs.length;
        store.switchDocumentTab(tabs[nextIndex].id);
      }
      return true;
    }
    case 'wordOptions':
      store.openOptionsToTab('general');
      return true;
    case 'encryptDocument':
      store.setEncryptDialogOpen(true);
      return true;
    case 'clipboardManager':
      store.setClipboardDialogOpen(true);
      return true;
    case 'fontDialog':
      store.setFontDialogOpen(true);
      return true;
    case 'paragraphDialog':
      store.setParagraphDialogOpen(true);
      return true;
    case 'stylesPane':
      store.setStylesPaneOpen(!store.isStylesPaneOpen);
      return true;
    case 'showFormattingMarks':
      store.toggleFormattingMarks();
      return true;
    case 'insertLink':
      store.setLinkModalOpen(true);
      return true;
    case 'insertComment':
      store.setCommentModalOpen(true);
      return true;
    case 'insertTable':
      store.setInsertTableDialogOpen(true);
      return true;
    case 'insertBookmark':
      store.setBookmarksModalOpen(true);
      return true;
    case 'insertWatermark':
      store.setWatermarkDialogOpen(true);
      return true;
    case 'insertPageBorders':
      store.setPageBorderDialogOpen(true);
      return true;
    case 'find':
      store.setFindReplaceOpen(true, 'find');
      return true;
    case 'replace':
      store.setFindReplaceOpen(true, 'replace');
      return true;
    case 'smartLookup':
      store.setSmartLookupOpen(true, context.selectedText || '');
      return true;
    case 'navigationPane':
      store.toggleNavigationPane();
      return true;
    case 'spellingCheck':
      store.setSpellingDialogOpen(true);
      return true;
    case 'thesaurus':
      store.setThesaurusDialogOpen(true, context.selectedText || '');
      return true;
    case 'wordCount':
      store.setStatsOpen(true);
      return true;
    case 'trackChanges':
      store.toggleTrackChanges();
      return true;
    case 'reviewingPane':
      store.setReviewingPaneOpen(!store.isReviewingPaneOpen);
      return true;
    case 'translatorPane':
      store.setTranslatorPaneOpen(!store.isTranslatorPaneOpen);
      return true;
    case 'compareDocuments':
      store.setCompareDialogOpen(true);
      return true;
    case 'accessibilityChecker':
      store.setAccessibilityDialogOpen(true);
      return true;
    case 'restrictEditing':
      store.setRestrictEditingDialogOpen(true);
      return true;
    case 'printLayout':
      store.setViewMode('print');
      return true;
    case 'outlineView':
      store.setViewMode('outline');
      return true;
    case 'draftView':
      store.setViewMode('draft');
      return true;
    case 'webLayout':
      store.setViewMode('web');
      return true;
    case 'readMode':
      store.toggleReadMode();
      return true;
    case 'splitWindow':
      store.toggleSplitWindow();
      return true;
    case 'selectionPane':
      store.toggleSelectionPane();
      return true;
    case 'toggleRuler':
      store.toggleRuler();
      return true;
    case 'toggleGridlines':
      store.toggleGridlines();
      return true;
    case 'toggleDarkCanvas':
      store.setDarkCanvas(!store.isDarkCanvas);
      return true;
    case 'zoomIn':
      store.setZoom(Math.min(200, store.metadata.zoom + 10));
      return true;
    case 'zoomOut':
      store.setZoom(Math.max(50, store.metadata.zoom - 10));
      return true;
    case 'zoom100':
      store.setZoom(100);
      return true;
    case 'zoomDialog':
      store.setZoomDialogOpen(true);
      return true;
    case 'macrosDialog':
      store.setMacrosDialogOpen(true, 'view');
      return true;
    case 'pageSetupDialog':
      store.setPageSetupDialogOpen(true);
      return true;
    case 'copilot':
      store.setCopilotOpen(!store.isCopilotOpen);
      return true;
    default:
      return false;
  }
}
