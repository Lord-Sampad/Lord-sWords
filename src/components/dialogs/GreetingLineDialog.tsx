import React, { useState, useEffect } from 'react';
import { X, ChevronLeft, ChevronRight, MessageSquareQuote } from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';

interface GreetingLineDialogProps {
  onInsertText?: (text: string) => void;
}

export const GreetingLineDialog: React.FC<GreetingLineDialogProps> = ({ onInsertText }) => {
  const {
    isGreetingLineDialogOpen,
    setGreetingLineDialogOpen,
    setMatchFieldsDialogOpen,
    recipients,
    currentRecipientIndex,
    setCurrentRecipientIndex,
    isDialogFromWizard,
    closeWizardChildDialogAndReopenWizard,
  } = useDocumentStore();

  const handleClose = () => {
    if (isDialogFromWizard) {
      closeWizardChildDialogAndReopenWizard();
    } else {
      setGreetingLineDialogOpen(false);
    }
  };

  const [salutation, setSalutation] = useState<'Dear' | 'To' | 'none'>('Dear');
  const [nameStyle, setNameStyle] = useState<'titleLastName' | 'titleFullName' | 'fullName' | 'firstName'>('fullName');
  const [punctuation, setPunctuation] = useState<',' | ':' | 'none'>(',');
  const [fallbackGreeting, setFallbackGreeting] = useState('Dear Sir or Madam,');
  const [previewIndex, setPreviewIndex] = useState(currentRecipientIndex || 0);

  useEffect(() => {
    if (isGreetingLineDialogOpen) {
      setPreviewIndex(currentRecipientIndex || 0);
    }
  }, [isGreetingLineDialogOpen, currentRecipientIndex]);

  if (!isGreetingLineDialogOpen) return null;

  const validIndex = Math.min(Math.max(0, previewIndex), Math.max(0, recipients.length - 1));
  const rec = recipients[validIndex];

  // Render greeting preview
  const previewGreeting = (() => {
    if (!rec || (!rec.firstName && !rec.lastName)) {
      return fallbackGreeting;
    }

    const prefix = salutation === 'none' ? '' : `${salutation} `;
    const punct = punctuation === 'none' ? '' : punctuation;

    let namePart = '';
    switch (nameStyle) {
      case 'titleLastName':
        namePart = `${rec.title ? rec.title + ' ' : ''}${rec.lastName || rec.firstName}`;
        break;
      case 'titleFullName':
        namePart = `${rec.title ? rec.title + ' ' : ''}${rec.firstName} ${rec.lastName}`;
        break;
      case 'fullName':
        namePart = `${rec.firstName} ${rec.lastName}`.trim();
        break;
      case 'firstName':
        namePart = rec.firstName || 'Friend';
        break;
    }

    return `${prefix}${namePart}${punct}`.trim();
  })();

  const handleInsert = () => {
    if (onInsertText) {
      onInsertText('«GreetingLine»');
    }
    handleClose();
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-[1px] flex items-center justify-center z-50 p-4">
      <div className="bg-[#FAF9F8] border border-slate-300 rounded-lg shadow-2xl w-full max-w-lg flex flex-col font-sans animate-in fade-in zoom-in-95 duration-100 overflow-hidden">
        {/* Title Bar */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-dialog-header-bg text-dialog-header-text border-b border-dialog-border select-none">
          <div className="flex items-center gap-2">
            <MessageSquareQuote className="w-4 h-4 text-brand-primary shrink-0" />
            <h3 className="text-xs font-semibold tracking-wide text-dialog-header-text">Insert Greeting Line</h3>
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

        <div className="p-4 space-y-4 max-h-[75vh] overflow-y-auto text-xs text-slate-700">
          {/* Format Settings */}
          <fieldset className="border border-slate-200 rounded p-3 bg-white space-y-3">
            <legend className="px-1 text-[11px] font-semibold text-slate-600">Greeting line format</legend>

            <div className="grid grid-cols-12 gap-2 items-center">
              {/* Prefix */}
              <div className="col-span-3">
                <select
                  value={salutation}
                  onChange={(e) => setSalutation(e.target.value as any)}
                  className="w-full border border-slate-300 rounded px-2 py-1.5 bg-white dark:bg-[#202020] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-[#383838] text-xs text-slate-800 focus:outline-none focus:border-[#185ABD]"
                >
                  <option value="Dear">Dear</option>
                  <option value="To">To</option>
                  <option value="none">(none)</option>
                </select>
              </div>

              {/* Name Format */}
              <div className="col-span-6">
                <select
                  value={nameStyle}
                  onChange={(e) => setNameStyle(e.target.value as any)}
                  className="w-full border border-slate-300 rounded px-2 py-1.5 bg-white dark:bg-[#202020] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-[#383838] text-xs text-slate-800 focus:outline-none focus:border-[#185ABD]"
                >
                  <option value="fullName">Joshua Randall</option>
                  <option value="titleLastName">Mr. Randall</option>
                  <option value="titleFullName">Mr. Joshua Randall</option>
                  <option value="firstName">Joshua</option>
                </select>
              </div>

              {/* Punctuation */}
              <div className="col-span-3">
                <select
                  value={punctuation}
                  onChange={(e) => setPunctuation(e.target.value as any)}
                  className="w-full border border-slate-300 rounded px-2 py-1.5 bg-white dark:bg-[#202020] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-[#383838] text-xs text-slate-800 focus:outline-none focus:border-[#185ABD]"
                >
                  <option value=",">, (comma)</option>
                  <option value=":">: (colon)</option>
                  <option value="none">(none)</option>
                </select>
              </div>
            </div>

            {/* Invalid Recipient Fallback */}
            <div className="pt-2">
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                Greeting line for invalid recipient names:
              </label>
              <select
                value={fallbackGreeting}
                onChange={(e) => setFallbackGreeting(e.target.value)}
                className="w-full border border-slate-300 rounded px-2 py-1.5 bg-white dark:bg-[#202020] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-[#383838] text-xs text-slate-800 focus:outline-none focus:border-[#185ABD]"
              >
                <option value="Dear Sir or Madam,">Dear Sir or Madam,</option>
                <option value="To whom it may concern,">To whom it may concern,</option>
                <option value="Hello,">Hello,</option>
                <option value="Dear Valued Customer,">Dear Valued Customer,</option>
              </select>
            </div>
          </fieldset>

          {/* Preview */}
          <fieldset className="border border-slate-200 rounded p-3 bg-white">
            <div className="flex items-center justify-between mb-2">
              <legend className="px-1 text-[11px] font-semibold text-slate-600">Preview</legend>
              {recipients.length > 0 && (
                <div className="flex items-center gap-1.5 text-slate-600 text-[11px]">
                  <button
                    onClick={() => {
                      const newIdx = Math.max(0, validIndex - 1);
                      setPreviewIndex(newIdx);
                      setCurrentRecipientIndex(newIdx);
                    }}
                    disabled={validIndex === 0}
                    className="p-1 hover:bg-slate-100 rounded disabled:opacity-30 cursor-pointer"
                    title="Previous recipient"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <span className="font-mono text-[10px]">
                    Recipient {validIndex + 1} of {recipients.length}
                  </span>
                  <button
                    onClick={() => {
                      const newIdx = Math.min(recipients.length - 1, validIndex + 1);
                      setPreviewIndex(newIdx);
                      setCurrentRecipientIndex(newIdx);
                    }}
                    disabled={validIndex >= recipients.length - 1}
                    className="p-1 hover:bg-slate-100 rounded disabled:opacity-30 cursor-pointer"
                    title="Next recipient"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

            <div className="bg-[#FAF9F8] border border-slate-200 rounded p-4 font-sans text-sm font-medium text-slate-800 min-h-[50px] flex items-center">
              <span>{previewGreeting}</span>
            </div>
          </fieldset>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-slate-100 dark:bg-[#252526] border-t border-slate-200 dark:border-slate-700">
          <button
            onClick={() => setMatchFieldsDialogOpen(true)}
            className="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 rounded text-xs font-medium transition cursor-pointer shadow-2xs dark:bg-[#2A2A2A] dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Match Fields...
          </button>
          <div className="flex items-center gap-2">
            <button
              onClick={handleInsert}
              className="px-4 py-1.5 bg-[#185ABD] dark:bg-[#2B2B2B] text-white dark:border-b dark:border-[#383838] text-white hover:bg-[#114A9B] rounded text-xs font-medium transition cursor-pointer shadow-2xs"
            >
              OK
            </button>
            <button
              onClick={handleClose}
              className="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 rounded text-xs font-medium transition cursor-pointer shadow-2xs dark:bg-[#2A2A2A] dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
