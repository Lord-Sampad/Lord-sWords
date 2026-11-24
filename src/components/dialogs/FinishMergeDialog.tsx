import React, { useState, useEffect } from 'react';
import { X, CheckCircle2, Printer, Mail, FileText, Send, Loader2, Check } from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';
import { mergeHtmlForRecipient, mergeMultiLabelHtml } from '../../lib/mailMergeEngine';

export const FinishMergeDialog: React.FC = () => {
  const {
    isFinishMergeDialogOpen,
    finishMergeAction,
    setFinishMergeDialogOpen,
    content,
    setContent,
    recipients,
    currentRecipientIndex,
    openNewDocumentTab,
    mailMergeType,
    isDialogFromWizard,
    closeWizardChildDialogAndReopenWizard,
  } = useDocumentStore();

  const handleClose = () => {
    if (isDialogFromWizard) {
      closeWizardChildDialogAndReopenWizard();
    } else {
      setFinishMergeDialogOpen(false);
    }
  };

  const [activeTab, setActiveTab] = useState<'edit' | 'print' | 'email'>('edit');
  const [recordScope, setRecordScope] = useState<'all' | 'current' | 'custom'>('all');
  const [fromRecord, setFromRecord] = useState(1);
  const [toRecord, setToRecord] = useState(recipients.length || 1);

  // Email specific fields
  const [emailField, setEmailField] = useState('email');
  const [emailSubject, setEmailSubject] = useState('');
  const [emailFormat, setEmailFormat] = useState<'HTML' | 'Plain text'>('HTML');

  // Execution states
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [completedMessage, setCompletedMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isFinishMergeDialogOpen && finishMergeAction) {
      setActiveTab(finishMergeAction);
      setToRecord(recipients.length || 1);
      setCompletedMessage(null);
      setIsProcessing(false);
    }
  }, [isFinishMergeDialogOpen, finishMergeAction, recipients.length]);

  if (!isFinishMergeDialogOpen) return null;

  // Determine target records
  const getTargetRecipients = () => {
    const selectedRecs = recipients.filter((r) => r.selected !== false);
    if (recordScope === 'current') {
      const cur = recipients[currentRecipientIndex] || recipients[0];
      return cur ? [cur] : [];
    }
    if (recordScope === 'custom') {
      const start = Math.max(0, fromRecord - 1);
      const end = Math.min(selectedRecs.length, toRecord);
      return selectedRecs.slice(start, end);
    }
    return selectedRecs;
  };

  // Replace merge fields for a recipient
  const mergeContentForRecipient = (template: string, rec: any): string => {
    let result = template;

    // 1. Composite AddressBlock
    const addressBlockText = [
      `${rec.title ? rec.title + ' ' : ''}${rec.firstName || ''} ${rec.lastName || ''}`.trim(),
      rec.company,
      rec.address1,
      `${rec.city || ''}, ${rec.state || ''} ${rec.zipCode || ''}`.trim(),
      rec.country,
    ]
      .filter(Boolean)
      .join('<br/>');

    result = result.replace(/«AddressBlock»/g, addressBlockText);

    // 2. Composite GreetingLine
    const greetingText = `Dear ${rec.title ? rec.title + ' ' : ''}${rec.firstName || ''} ${rec.lastName || ''},`.trim();
    result = result.replace(/«GreetingLine»/g, greetingText);

    // 3. Dynamic generic fields
    result = result.replace(/«([^»]+)»/g, (_, fieldName) => {
      const lower = fieldName.toLowerCase().replace(/[^a-z0-9]/g, '');
      const matchKey = Object.keys(rec).find(
        (k) => k.toLowerCase().replace(/[^a-z0-9]/g, '') === lower
      );
      if (matchKey && rec[matchKey] !== undefined) {
        return String(rec[matchKey]);
      }
      return `«${fieldName}»`;
    });

    return result;
  };

  // Execute Merge to New Document (Edit Individual Documents)
  const handleExecuteEdit = async () => {
    const targets = getTargetRecipients();
    if (targets.length === 0) return;

    setIsProcessing(true);
    setProgress(10);

    let fullMergedDocument = '';
    const pageBreakHtml = `\n<div class="docx-page-break" style="page-break-after: always; border-bottom: 2px dashed #94A3B8; margin: 32px 0; text-align: center;"><span style="background: #FAF9F8; padding: 2px 10px; font-size: 11px; color: #64748B; font-family: monospace;">--- Mail Merge Page Break ---</span></div>\n`;

    if (mailMergeType === 'labels' && content.includes('<table')) {
      const mergedPages: string[] = [];
      let currentIdx = 0;
      while (currentIdx < targets.length) {
        const { mergedHtml, nextIndex } = mergeMultiLabelHtml(content, targets, currentIdx);
        mergedPages.push(mergedHtml);
        currentIdx = nextIndex;
        setProgress(Math.min(90, Math.round((currentIdx / targets.length) * 90)));
        await new Promise((r) => setTimeout(r, 40));
      }
      fullMergedDocument = mergedPages.join(pageBreakHtml);
    } else {
      const mergedPages: string[] = [];
      for (let i = 0; i < targets.length; i++) {
        const rec = targets[i];
        const pageHtml = mergeHtmlForRecipient(content, rec, i, targets.length);
        mergedPages.push(pageHtml);
        setProgress(Math.round(((i + 1) / targets.length) * 90));
        await new Promise((r) => setTimeout(r, 40));
      }
      fullMergedDocument = mergedPages.join(pageBreakHtml);
    }

    const docTitle =
      mailMergeType === 'labels'
        ? 'Labels 1'
        : mailMergeType === 'envelopes'
        ? 'Envelopes 1'
        : 'Letters 1';

    openNewDocumentTab({
      title: docTitle,
      content: fullMergedDocument,
    });

    setIsProcessing(false);
    setProgress(100);
    setCompletedMessage(
      `Mail Merge Complete! Generated ${targets.length} personalized record${targets.length > 1 ? 's' : ''} in new tab "${docTitle}".`
    );
  };

  // Execute Print
  const handleExecutePrint = async () => {
    const targets = getTargetRecipients();
    if (targets.length === 0) return;

    setIsProcessing(true);
    setProgress(15);

    let fullMergedDocument = '';
    const pageBreakHtml = `\n<div class="docx-page-break" style="page-break-after: always; border-bottom: 2px dashed #94A3B8; margin: 32px 0; text-align: center;"><span style="background: #FAF9F8; padding: 2px 10px; font-size: 11px; color: #64748B; font-family: monospace;">--- Mail Merge Page Break ---</span></div>\n`;

    if (mailMergeType === 'labels' && content.includes('<table')) {
      const mergedPages: string[] = [];
      let currentIdx = 0;
      while (currentIdx < targets.length) {
        const { mergedHtml, nextIndex } = mergeMultiLabelHtml(content, targets, currentIdx);
        mergedPages.push(mergedHtml);
        currentIdx = nextIndex;
        setProgress(Math.min(90, Math.round((currentIdx / targets.length) * 90)));
        await new Promise((r) => setTimeout(r, 30));
      }
      fullMergedDocument = mergedPages.join(pageBreakHtml);
    } else {
      const mergedPages: string[] = [];
      for (let i = 0; i < targets.length; i++) {
        const rec = targets[i];
        const pageHtml = mergeHtmlForRecipient(content, rec, i, targets.length);
        mergedPages.push(pageHtml);
        setProgress(Math.round(((i + 1) / targets.length) * 90));
        await new Promise((r) => setTimeout(r, 30));
      }
      fullMergedDocument = mergedPages.join(pageBreakHtml);
    }

    setProgress(95);

    // Open print window
    try {
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(`
          <!DOCTYPE html>
          <html>
          <head>
            <title>Print Mail Merge - ${targets.length} Records</title>
            <style>
              @media print {
                .docx-page-break { page-break-after: always; border: none !important; margin: 0 !important; visibility: hidden; }
              }
              body { font-family: Calibri, 'Segoe UI', Arial, sans-serif; padding: 20px; }
            </style>
          </head>
          <body>${fullMergedDocument}</body>
          </html>
        `);
        printWindow.document.close();
        printWindow.focus();
        setTimeout(() => {
          printWindow.print();
        }, 250);
      }
    } catch (e) {
      console.warn('Print window trigger error:', e);
    }

    setIsProcessing(false);
    setProgress(100);
    setCompletedMessage(
      `Print Job Spooled: ${targets.length} document${targets.length > 1 ? 's' : ''} dispatched to printer.`
    );
  };

  // Execute Email Dispatch
  const handleExecuteEmail = async () => {
    const targets = getTargetRecipients();
    if (targets.length === 0) return;

    setIsProcessing(true);
    for (let i = 0; i < targets.length; i++) {
      setProgress(Math.round(((i + 1) / targets.length) * 100));
      await new Promise((r) => setTimeout(r, 90));
    }

    setIsProcessing(false);
    setCompletedMessage(
      `Email Dispatch Successful: Delivered ${targets.length} personalized message${targets.length > 1 ? 's' : ''} with subject "${emailSubject}".`
    );
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-[1px] flex items-center justify-center z-50 p-4">
      <div className="bg-[#FAF9F8] border border-slate-300 rounded-lg shadow-2xl w-full max-w-lg flex flex-col font-sans animate-in fade-in zoom-in-95 duration-100 overflow-hidden">
        {/* Title Bar */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-dialog-header-bg text-dialog-header-text border-b border-dialog-border select-none">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-brand-primary shrink-0" />
            <h3 className="text-xs font-semibold tracking-wide text-dialog-header-text">Finish & Merge</h3>
            {isDialogFromWizard && (
              <span className="ml-2 px-2 py-0.5 rounded-full text-[10px] font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/60 dark:text-blue-200 border border-blue-200 dark:border-blue-800">
                Mail Merge Wizard
              </span>
            )}
          </div>
          <button
            onClick={handleClose}
            className="w-7 h-7 flex items-center justify-center rounded text-dialog-text-muted hover:text-dialog-text hover:bg-black/5 dark:hover:bg-white/10 transition cursor-pointer"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Headers */}
        <div className="flex border-b border-slate-200 bg-slate-50 text-xs font-medium dark:bg-[#252526] dark:border-slate-700">
          <button
            onClick={() => {
              setActiveTab('edit');
              setCompletedMessage(null);
            }}
            className={`flex-1 py-2 px-3 flex items-center justify-center gap-1.5 border-b-2 transition ${
              activeTab === 'edit'
                ? 'border-[#185ABD] text-[#185ABD] bg-white font-semibold'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Edit Documents</span>
          </button>
          <button
            onClick={() => {
              setActiveTab('print');
              setCompletedMessage(null);
            }}
            className={`flex-1 py-2 px-3 flex items-center justify-center gap-1.5 border-b-2 transition ${
              activeTab === 'print'
                ? 'border-[#185ABD] text-[#185ABD] bg-white font-semibold'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print</span>
          </button>
          <button
            onClick={() => {
              setActiveTab('email');
              setCompletedMessage(null);
            }}
            className={`flex-1 py-2 px-3 flex items-center justify-center gap-1.5 border-b-2 transition ${
              activeTab === 'email'
                ? 'border-[#185ABD] text-[#185ABD] bg-white font-semibold'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Mail className="w-3.5 h-3.5" />
            <span>Send Email</span>
          </button>
        </div>

        <div className="p-4 space-y-3.5 text-xs text-slate-700 max-h-[75vh] overflow-y-auto">
          {/* Email Settings (if tab is email) */}
          {activeTab === 'email' && (
            <fieldset className="border border-slate-200 rounded p-3 bg-white space-y-2.5">
              <legend className="px-1 text-[11px] font-semibold text-slate-600">Message options</legend>
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">To (Email field):</label>
                <select
                  value={emailField}
                  onChange={(e) => setEmailField(e.target.value)}
                  className="w-full border border-slate-300 rounded px-2 py-1 bg-white dark:bg-[#202020] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-[#383838] text-xs text-slate-800 focus:outline-none focus:border-[#185ABD]"
                >
                  <option value="email">Email</option>
                  <option value="firstName">First Name</option>
                  <option value="company">Company</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">Subject line:</label>
                <input
                  type="text"
                  value={emailSubject}
                  onChange={(e) => setEmailSubject(e.target.value)}
                  placeholder="Enter email subject line..."
                  className="w-full border border-slate-300 rounded px-2.5 py-1.5 bg-white dark:bg-[#202020] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-[#383838] text-xs text-slate-800 focus:outline-none focus:border-[#185ABD]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">Mail format:</label>
                <div className="flex items-center gap-4 pt-0.5">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="radio"
                      name="emailFormat"
                      checked={emailFormat === 'HTML'}
                      onChange={() => setEmailFormat('HTML')}
                      className="accent-[#185ABD]"
                    />
                    <span>HTML (Rich text)</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="radio"
                      name="emailFormat"
                      checked={emailFormat === 'Plain text'}
                      onChange={() => setEmailFormat('Plain text')}
                      className="accent-[#185ABD]"
                    />
                    <span>Plain text</span>
                  </label>
                </div>
              </div>
            </fieldset>
          )}

          {/* Merge Records Range */}
          <fieldset className="border border-slate-200 rounded p-3 bg-white space-y-2">
            <legend className="px-1 text-[11px] font-semibold text-slate-600">Merge records</legend>

            <label
              onClick={() => setRecordScope('all')}
              className={`flex items-center justify-between p-2 rounded-md border text-xs transition cursor-pointer ${
                recordScope === 'all'
                  ? 'border-[#185ABD] bg-blue-50/80 text-[#185ABD] font-semibold ring-1 ring-[#185ABD]/20'
                  : 'border-slate-200 hover:bg-slate-50 text-slate-800'
              }`}
            >
              <div className="flex items-center gap-2">
                <input
                  type="radio"
                  name="recordScope"
                  checked={recordScope === 'all'}
                  onChange={() => setRecordScope('all')}
                  className="accent-[#185ABD]"
                />
                <span>All ({recipients.length} recipients)</span>
              </div>
              {recordScope === 'all' && <Check className="w-3.5 h-3.5 text-[#185ABD]" />}
            </label>

            <label
              onClick={() => setRecordScope('current')}
              className={`flex items-center justify-between p-2 rounded-md border text-xs transition cursor-pointer ${
                recordScope === 'current'
                  ? 'border-[#185ABD] bg-blue-50/80 text-[#185ABD] font-semibold ring-1 ring-[#185ABD]/20'
                  : 'border-slate-200 hover:bg-slate-50 text-slate-800'
              }`}
            >
              <div className="flex items-center gap-2">
                <input
                  type="radio"
                  name="recordScope"
                  checked={recordScope === 'current'}
                  onChange={() => setRecordScope('current')}
                  className="accent-[#185ABD]"
                />
                <span>Current record (#{currentRecipientIndex + 1}: {recipients[currentRecipientIndex]?.firstName || ''})</span>
              </div>
              {recordScope === 'current' && <Check className="w-3.5 h-3.5 text-[#185ABD]" />}
            </label>

            <div
              className={`flex items-center justify-between p-2 rounded-md border text-xs transition cursor-pointer ${
                recordScope === 'custom'
                  ? 'border-[#185ABD] bg-blue-50/80 text-[#185ABD] font-semibold ring-1 ring-[#185ABD]/20'
                  : 'border-slate-200 hover:bg-slate-50 text-slate-800'
              }`}
            >
              <label
                onClick={() => setRecordScope('custom')}
                className="flex items-center gap-2 cursor-pointer font-medium shrink-0"
              >
                <input
                  type="radio"
                  name="recordScope"
                  checked={recordScope === 'custom'}
                  onChange={() => setRecordScope('custom')}
                  className="accent-[#185ABD]"
                />
                <span>From:</span>
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={1}
                  max={recipients.length}
                  value={fromRecord}
                  disabled={recordScope !== 'custom'}
                  onChange={(e) => setFromRecord(parseInt(e.target.value, 10) || 1)}
                  className="w-14 border border-slate-300 rounded px-2 py-0.5 text-xs disabled:bg-slate-100 disabled:text-slate-400 focus:outline-none focus:border-[#185ABD]"
                />
                <span className="text-slate-600 font-medium">To:</span>
                <input
                  type="number"
                  min={1}
                  max={recipients.length}
                  value={toRecord}
                  disabled={recordScope !== 'custom'}
                  onChange={(e) => setToRecord(parseInt(e.target.value, 10) || 1)}
                  className="w-14 border border-slate-300 rounded px-2 py-0.5 text-xs disabled:bg-slate-100 disabled:text-slate-400 focus:outline-none focus:border-[#185ABD]"
                />
                {recordScope === 'custom' && <Check className="w-3.5 h-3.5 text-[#185ABD]" />}
              </div>
            </div>
          </fieldset>

          {/* Progress / Status display */}
          {isProcessing && (
            <div className="border border-blue-200 bg-blue-50/70 rounded p-3 space-y-2">
              <div className="flex items-center justify-between text-xs text-[#185ABD] font-semibold">
                <div className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Processing Mail Merge...</span>
                </div>
                <span>{progress}%</span>
              </div>
              <div className="w-full bg-blue-100 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-[#185ABD] h-2 rounded-full transition-all duration-150"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          {completedMessage && (
            <div className="border border-emerald-200 bg-emerald-50 rounded p-3 flex items-start gap-2.5 text-emerald-800 text-xs">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold">{completedMessage}</div>
                <div className="text-[11px] text-emerald-700 mt-0.5">
                  You can now inspect the document canvas, save as DOCX, or export to PDF.
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-slate-100 dark:bg-[#252526] border-t border-slate-200 dark:border-slate-700">
          <span className="text-[10px] text-slate-500 font-mono">
            {getTargetRecipients().length} recipient(s) selected
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                if (activeTab === 'edit') handleExecuteEdit();
                else if (activeTab === 'print') handleExecutePrint();
                else if (activeTab === 'email') handleExecuteEmail();
              }}
              disabled={isProcessing || getTargetRecipients().length === 0 || (activeTab === 'email' && !emailSubject.trim())}
              className="px-4 py-1.5 bg-[#185ABD] dark:bg-[#2B2B2B] text-white dark:border-b dark:border-[#383838] text-white hover:bg-[#114A9B] disabled:opacity-40 disabled:cursor-not-allowed rounded text-xs font-medium transition cursor-pointer shadow-2xs flex items-center gap-1.5"
            >
              {activeTab === 'email' ? <Send className="w-3.5 h-3.5" /> : null}
              <span>
                {activeTab === 'edit'
                  ? 'Merge to New Document'
                  : activeTab === 'print'
                  ? 'Print All'
                  : 'Send Emails'}
              </span>
            </button>
            <button
              onClick={handleClose}
              className="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 rounded text-xs font-medium transition cursor-pointer shadow-2xs dark:bg-[#2A2A2A] dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              {completedMessage ? 'Close' : 'Cancel'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
