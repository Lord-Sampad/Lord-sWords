import React from 'react';
import { FindReplaceDialog } from './FindReplaceDialog';
import { WordCountDialog } from './WordCountDialog';
import { NativeDesktopModal } from './NativeDesktopModal';
import { PageNumberDialog } from './PageNumberDialog';
import { FontDialog } from './FontDialog';
import { ParagraphDialog } from './ParagraphDialog';
import { ClipboardDialog } from './ClipboardDialog';
import { StylesDialog } from './StylesDialog';
import { SpellingDialog } from './SpellingDialog';
import { LinkModal } from './LinkModal';
import { PageSetupDialog } from './PageSetupDialog';
import { ColumnsDialog } from './ColumnsDialog';
import { IconLibraryModal } from './IconLibraryModal';
import { ChartDataModal } from './ChartDataModal';
import { PictureCropDialog } from './PictureCropDialog';
import { WatermarkDialog } from './WatermarkDialog';
import { PageBorderDialog } from './PageBorderDialog';
import { SmartArtTextPane } from './SmartArtTextPane';
import { SmartArtGalleryModal } from './SmartArtGalleryModal';
import { EnvelopesLabelsDialog } from './EnvelopesLabelsDialog';
import { MailMergeRecipientsDialog } from './MailMergeRecipientsDialog';
import { AddressBlockDialog } from './AddressBlockDialog';
import { GreetingLineDialog } from './GreetingLineDialog';
import { InsertMergeFieldDialog } from './InsertMergeFieldDialog';
import { MatchFieldsDialog } from './MatchFieldsDialog';
import { FindRecipientDialog } from './FindRecipientDialog';
import { CheckErrorsDialog } from './CheckErrorsDialog';
import { FinishMergeDialog } from './FinishMergeDialog';
import { ZoomDialog } from './ZoomDialog';
import { MacrosDialog } from './MacrosDialog';
import { CopilotSettingsDialog } from '../copilot/CopilotSettingsDialog';
import { OfficeMessageDialog } from './OfficeMessageDialog';
import { UnsavedChangesDialog } from './UnsavedChangesDialog';
import { CloseTabConfirmDialog } from './CloseTabConfirmDialog';
import { InsertTableDialog } from './InsertTableDialog';
import { InsertPictureUrlDialog } from './InsertPictureUrlDialog';
import { CommentModal } from './CommentModal';
import { DataImportModal } from './DataImportModal';
import { useDocumentStore } from '../../store/documentStore';
import { TauriDocxService } from '../../services/tauriDocxService';

export interface AppDialogContainerProps {
  onFind: (query: string, matchCase: boolean, forward?: boolean) => void;
  onFindNext?: (forward: boolean) => void;
  onClearSearch?: () => void;
  onReplace: (findText: string, replaceText: string, replaceAll: boolean, matchCase: boolean) => void;
  onApplyFontSettings: (settings: any) => void;
  onApplyParagraphSettings: (settings: any) => void;
  onApplyStyle: (styleName: string) => void;
  onPreviewStyle: (styleName: string) => void;
  onRevertPreview: () => void;
  isLinkModalOpen: boolean;
  onCloseLinkModal: () => void;
  linkModalInitialText: string;
  linkModalInitialUrl?: string;
  onInsertLink: (url: string, displayText?: string, openNewTab?: boolean) => void;
  onInsertIcon: (svgHtml: string) => void;
  onApplyChartData: (categories: string[], series: any[]) => void;
  onApplyPictureCrop: (type: string, value?: any) => void;
  onUpdateSmartArtItems: (items: any) => void;
  onSelectSmartArtLayout: (layout: any) => void;
  onInsertMergeField: (fieldName: string) => void;
  onInsertTable?: (rows: number, cols: number, style?: string) => void;
  onInsertPicture?: (url: string) => void;
  onInsertComment?: (commentText: string, author: string) => void;
  onInsertHtml?: (html: string) => void;
}

export const AppDialogContainer: React.FC<AppDialogContainerProps> = ({
  onFind,
  onFindNext,
  onClearSearch,
  onReplace,
  onApplyFontSettings,
  onApplyParagraphSettings,
  onApplyStyle,
  onPreviewStyle,
  onRevertPreview,
  isLinkModalOpen,
  onCloseLinkModal,
  linkModalInitialText,
  linkModalInitialUrl,
  onInsertLink,
  onInsertIcon,
  onApplyChartData,
  onApplyPictureCrop,
  onUpdateSmartArtItems,
  onSelectSmartArtLayout,
  onInsertMergeField,
  onInsertTable,
  onInsertPicture,
  onInsertComment,
  onInsertHtml,
}) => {
  const isCommentModalOpen = useDocumentStore((s) => s.isCommentModalOpen);
  const setCommentModalOpen = useDocumentStore((s) => s.setCommentModalOpen);

  return (
    <div className="no-print" style={{ display: 'contents' }}>
      <OfficeMessageDialog />
      <UnsavedChangesDialog />
      <CloseTabConfirmDialog />
      {onInsertTable && <InsertTableDialog onInsertTable={onInsertTable} />}
      {onInsertPicture && <InsertPictureUrlDialog onInsertPicture={onInsertPicture} />}
      {onInsertComment && (
        <CommentModal
          isOpen={isCommentModalOpen}
          onClose={() => setCommentModalOpen(false)}
          onInsertComment={onInsertComment}
          selectedText={TauriDocxService.getSelectedText() || ''}
        />
      )}
      <FindReplaceDialog onFind={onFind} onFindNext={onFindNext} onClearSearch={onClearSearch} onReplace={onReplace} />
      <WordCountDialog />
      <NativeDesktopModal />
      <PageNumberDialog />
      <FontDialog onApplyFontSettings={onApplyFontSettings} />
      <ParagraphDialog onApplyParagraphSettings={onApplyParagraphSettings} />
      <PageSetupDialog />
      <ClipboardDialog />
      <StylesDialog
        onApplyStyle={onApplyStyle}
        onPreviewStyle={onPreviewStyle}
        onRevertPreview={onRevertPreview}
      />
      <SpellingDialog />
      <LinkModal
        isOpen={isLinkModalOpen}
        onClose={onCloseLinkModal}
        initialText={linkModalInitialText}
        initialUrl={linkModalInitialUrl}
        onInsertLink={onInsertLink}
      />
      <ColumnsDialog />
      <IconLibraryModal onInsertIcon={onInsertIcon} />
      <ChartDataModal onApplyChartData={onApplyChartData} />
      <PictureCropDialog onApplyCrop={onApplyPictureCrop} />
      <WatermarkDialog />
      <PageBorderDialog />
      <SmartArtTextPane onItemsChange={onUpdateSmartArtItems} />
      <SmartArtGalleryModal onSelectLayout={onSelectSmartArtLayout} />

      {/* Mailings & Mail Merge Dialogs */}
      <EnvelopesLabelsDialog />
      <MailMergeRecipientsDialog />
      <AddressBlockDialog onInsertText={onInsertMergeField} />
      <GreetingLineDialog onInsertText={onInsertMergeField} />
      <InsertMergeFieldDialog onInsertText={onInsertMergeField} />
      <MatchFieldsDialog />
      <FindRecipientDialog />
      <CheckErrorsDialog />
      <FinishMergeDialog />
      <ZoomDialog />
      <MacrosDialog />
      <CopilotSettingsDialog />

      {/* Universal Spreadsheet Data Import Modal */}
      <DataImportModal onInsertHtml={onInsertHtml} onApplyChartData={onApplyChartData} />
    </div>
  );
};
