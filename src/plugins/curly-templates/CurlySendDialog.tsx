import React, { useEffect, useState } from 'react';
import { Send, X, Download, Copy, Check, Mail } from 'lucide-react';
import { useCurlyTemplatesStore } from '../../store/curlyTemplatesStore';
import { usePluginStore } from '../../store/pluginStore';
import { useDocumentStore } from '../../store/documentStore';
import {
  exportSingleFilledDocument,
  getCurlyPluginSettings,
  htmlToPlainText,
  renderFilledDocumentHtml,
  resolveFilledOutputFilename,
} from './CurlyExportHelper';

export const CurlySendDialog: React.FC<{
  onShowToast?: (msg: string) => void;
}> = ({ onShowToast }) => {
  const { isSendDialogOpen, setSendDialogOpen, fillValues, activeRecordIndex } =
    useCurlyTemplatesStore();
  const runtime = usePluginStore((s) => s.getCurlyRuntime());
  const docTitle = useDocumentStore((s) => s.metadata.title || 'Document');

  const [recipientEmail, setRecipientEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [copied, setCopied] = useState(false);

  const settings = getCurlyPluginSettings();

  useEffect(() => {
    if (!isSendDialogOpen) return;
    const emailGuess =
      fillValues.Email || fillValues.email || fillValues.RecipientEmail || '';
    setRecipientEmail(emailGuess);

    const subj = runtime
      ? runtime.renderCurlyTemplate(
          settings.sendDefaultSubject,
          { Title: docTitle, ...fillValues },
          { isHtml: false, keepMissing: false }
        )
      : docTitle;
    setSubject(subj);
    setCopied(false);
  }, [isSendDialogOpen]);

  if (!isSendDialogOpen) return null;

  const resolvedFilename = `${resolveFilledOutputFilename(
    fillValues,
    activeRecordIndex
  )}.${settings.defaultExportFormat}`;
  const filledHtml = renderFilledDocumentHtml(fillValues);
  const filledPlain = htmlToPlainText(filledHtml);

  const handleCopyBody = () => {
    navigator.clipboard.writeText(filledPlain).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    onShowToast?.('Filled document content copied to clipboard.');
  };

  const handleMailto = async () => {
    await exportSingleFilledDocument(fillValues, settings.defaultExportFormat, activeRecordIndex);
    const mailtoUrl = `mailto:${encodeURIComponent(recipientEmail.trim())}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(filledPlain.slice(0, 1500))}`;
    window.open(mailtoUrl, '_blank');
    onShowToast?.(`Saved "${resolvedFilename}" and opened email draft.`);
    setSendDialogOpen(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      data-testid="curly-send-dialog"
      className="fixed inset-0 z-[100] bg-black/45 backdrop-blur-[1px] flex items-center justify-center p-4 no-print"
      onClick={() => setSendDialogOpen(false)}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-dialog-bg text-dialog-text border border-dialog-border rounded-xl shadow-2xl overflow-hidden text-xs"
      >
        <div className="bg-dialog-header-bg text-dialog-header-text px-4 py-2.5 border-b border-dialog-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Send className="w-4 h-4 text-brand-primary" />
            <span className="font-semibold">Send Filled Document</span>
          </div>
          <button
            type="button"
            onClick={() => setSendDialogOpen(false)}
            className="p-1 rounded hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-3.5">
          <div>
            <label className="block font-semibold mb-1">Recipient Email</label>
            <input
              type="email"
              value={recipientEmail}
              onChange={(e) => setRecipientEmail(e.target.value)}
              placeholder="client@example.com"
              className="w-full bg-input-bg border border-input-border rounded px-2.5 py-1.5 text-input-text focus:border-brand-primary focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-semibold mb-1">Subject</label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full bg-input-bg border border-input-border rounded px-2.5 py-1.5 text-input-text focus:border-brand-primary focus:outline-none"
            />
          </div>

          <div className="p-2.5 rounded-lg border border-dialog-border bg-dialog-panel-bg flex items-center justify-between">
            <span className="text-dialog-text-muted">Attachment Filename:</span>
            <code className="font-mono font-semibold text-brand-primary">{resolvedFilename}</code>
          </div>

          <div>
            <label className="block font-semibold mb-1 text-dialog-text-muted">
              Filled Content Preview
            </label>
            <div className="p-3 rounded-lg border border-dialog-border bg-surface-primary max-h-40 overflow-y-auto whitespace-pre-wrap text-[11px] leading-relaxed">
              {filledPlain || '(Empty document)'}
            </div>
          </div>
        </div>

        <div className="bg-dialog-footer-bg border-t border-dialog-footer-border px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleCopyBody}
            className="px-3 py-1.5 rounded border border-dialog-btn-secondary-border bg-dialog-btn-secondary-bg text-dialog-btn-secondary-text cursor-pointer flex items-center gap-1.5"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy Text'}</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={async () => {
                await exportSingleFilledDocument(
                  fillValues,
                  settings.defaultExportFormat,
                  activeRecordIndex
                );
                onShowToast?.(`Saved "${resolvedFilename}".`);
              }}
              className="px-3 py-1.5 rounded border border-dialog-btn-secondary-border bg-dialog-btn-secondary-bg text-dialog-btn-secondary-text cursor-pointer flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Save File</span>
            </button>
            <button
              type="button"
              onClick={() => void handleMailto()}
              className="px-4 py-1.5 rounded bg-brand-primary hover:bg-brand-primary-hover text-white font-semibold cursor-pointer flex items-center gap-1.5"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Save &amp; Send</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
