import React, { useEffect } from 'react';
import { CurlyFloatingPalette } from './CurlyFloatingPalette';
import { CurlyTagDialogs } from './CurlyTagDialogs';
import { CurlyIfElseDialog } from './CurlyIfElseDialog';
import { CurlyDataCreatorDialog, CurlyDataImportDialog } from './CurlyDataDialogs';
import { CurlySendDialog } from './CurlySendDialog';
import { CurlyExportDialog } from './CurlyExportDialog';
import { useDocumentStore } from '../../store/documentStore';
import { useCurlyTemplatesStore } from '../../store/curlyTemplatesStore';

interface CurlyTemplatesHostProps {
  selectedText?: string;
  onInsertText: (text: string) => void;
  onReplaceDocumentHtml: (html: string) => void;
}

export const CurlyTemplatesHost: React.FC<CurlyTemplatesHostProps> = ({
  selectedText,
  onInsertText,
  onReplaceDocumentHtml,
}) => {
  const activeTabId = useDocumentStore((s) => s.activeTabId);
  const documentTabs = useDocumentStore((s) => s.documentTabs);

  useEffect(() => {
    const state = useDocumentStore.getState();
    const activeTab = (state.documentTabs || []).find((t) => t.id === activeTabId);
    const html = activeTab?.content ?? state.content ?? '';
    useCurlyTemplatesStore.getState().activateDocument(activeTabId, html);
  }, [activeTabId]);

  useEffect(() => {
    const validIds = (documentTabs || []).map((t) => t.id);
    useCurlyTemplatesStore.getState().pruneDocumentStates(validIds);
  }, [documentTabs]);

  useEffect(() => {
    return () => {
      useCurlyTemplatesStore.getState().closeAllCurlyUI();
    };
  }, []);

  const showToast = (msg: string) => {
    useDocumentStore.getState().showMessageBox({
      title: 'Curly Templates',
      message: msg,
      type: 'info',
    });
  };

  return (
    <>
      <CurlyFloatingPalette onInsertText={onInsertText} />
      <CurlyTagDialogs
        selectedText={selectedText}
        onInsertText={onInsertText}
        onReplaceDocumentHtml={onReplaceDocumentHtml}
      />
      <CurlyIfElseDialog onInsertText={onInsertText} />
      <CurlyDataCreatorDialog onShowToast={showToast} />
      <CurlyDataImportDialog onShowToast={showToast} />
      <CurlySendDialog onShowToast={showToast} />
      <CurlyExportDialog onShowToast={showToast} />
    </>
  );
};
