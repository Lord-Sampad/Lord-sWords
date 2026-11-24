import React, { useState, useEffect, useMemo } from 'react';
import { X, GitBranch, MessageSquare, HelpCircle, Check } from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';

export interface InsertRuleDialogProps {
  onInsertText?: (text: string) => void;
}

export const InsertRuleDialog: React.FC<InsertRuleDialogProps> = ({ onInsertText }) => {
  const {
    isInsertRuleDialogOpen,
    insertRuleType,
    setInsertRuleDialogOpen,
    recipients,
    currentRecipientIndex,
    isDialogFromWizard,
    closeWizardChildDialogAndReopenWizard,
  } = useDocumentStore();

  const handleClose = () => {
    if (isDialogFromWizard) {
      closeWizardChildDialogAndReopenWizard();
    } else {
      setInsertRuleDialogOpen(false);
    }
  };

  const currentRec = recipients[currentRecipientIndex] || recipients[0] || {};

  // Extract available field names
  const availableFields = useMemo(() => {
    const standard = ['FirstName', 'LastName', 'Company', 'Address1', 'City', 'State', 'ZipCode', 'Country', 'Email', 'Phone', 'JobTitle', 'Department'];
    const customKeys = Object.keys(currentRec).filter(
      (k) => !standard.map(s => s.toLowerCase()).includes(k.toLowerCase()) && k !== 'id' && k !== 'selected'
    );
    return [...standard, ...customKeys];
  }, [currentRec]);

  // IF...THEN...ELSE State
  const [fieldName, setFieldName] = useState('State');
  const [comparison, setComparison] = useState('Equal to');
  const [compareValue, setCompareValue] = useState('');
  const [thenText, setThenText] = useState('');
  const [elseText, setElseText] = useState('');

  // ASK / FILLIN State
  const [promptText, setPromptText] = useState('');
  const [bookmarkName, setBookmarkName] = useState('');
  const [defaultResponse, setDefaultResponse] = useState('');
  const [askOnce, setAskOnce] = useState(false);

  useEffect(() => {
    if (isInsertRuleDialogOpen) {
      if (availableFields.length > 0 && !availableFields.includes(fieldName)) {
        setFieldName(availableFields[0]);
      }
    }
  }, [isInsertRuleDialogOpen, availableFields]);

  if (!isInsertRuleDialogOpen) return null;

  const handleInsert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onInsertText) {
      setInsertRuleDialogOpen(false);
      return;
    }

    if (insertRuleType === 'if') {
      // Encode as readable token: «IF:Field == "val" ? "ThenText" : "ElseText"»
      // Sanitize delimiters
      const cleanField = fieldName.trim();
      const cleanVal = compareValue.replace(/"/g, "'");
      const cleanThen = thenText.replace(/"/g, "'");
      const cleanElse = elseText.replace(/"/g, "'");

      let opCode = '==';
      if (comparison === 'Not equal to') opCode = '!=';
      else if (comparison === 'Less than') opCode = '<';
      else if (comparison === 'Greater than') opCode = '>';
      else if (comparison === 'Less than or equal') opCode = '<=';
      else if (comparison === 'Greater than or equal') opCode = '>=';
      else if (comparison === 'is blank') opCode = 'is_blank';
      else if (comparison === 'is not blank') opCode = 'not_blank';

      const ruleToken = `«IF:${cleanField} ${opCode} "${cleanVal}" ? "${cleanThen}" : "${cleanElse}"»`;
      onInsertText(ruleToken);
    } else if (insertRuleType === 'ask') {
      const cleanBm = (bookmarkName.trim() || 'CustomVar').replace(/[^a-zA-Z0-9_]/g, '');
      const cleanPrompt = promptText.replace(/"/g, "'").trim() || 'Enter value';
      const cleanDef = defaultResponse.replace(/"/g, "'").trim();
      const ruleToken = `«ASK:${cleanBm} "${cleanPrompt}" "${cleanDef}"${askOnce ? ' \\o' : ''}»`;
      onInsertText(ruleToken);
    } else if (insertRuleType === 'fillin') {
      const cleanPrompt = promptText.replace(/"/g, "'").trim() || 'Enter response';
      const cleanDef = defaultResponse.replace(/"/g, "'").trim();
      const ruleToken = `«FILLIN:"${cleanPrompt}" "${cleanDef}"${askOnce ? ' \\o' : ''}»`;
      onInsertText(ruleToken);
    }

    handleClose();
  };

  const getTitle = () => {
    if (insertRuleType === 'ask') return 'Insert Word Field: ASK';
    if (insertRuleType === 'fillin') return 'Insert Word Field: FILL-IN';
    return 'Insert Word Field: IF...THEN...ELSE';
  };

  const getIcon = () => {
    if (insertRuleType === 'ask') return <MessageSquare className="w-4 h-4 text-brand-primary shrink-0" />;
    if (insertRuleType === 'fillin') return <HelpCircle className="w-4 h-4 text-brand-primary shrink-0" />;
    return <GitBranch className="w-4 h-4 text-brand-primary shrink-0" />;
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-[1px] flex items-center justify-center z-50 p-4">
      <div className="bg-[#FAF9F8] border border-slate-300 rounded-lg shadow-2xl w-full max-w-lg flex flex-col font-sans animate-in fade-in zoom-in-95 duration-100 overflow-hidden text-xs">
        {/* Title Bar */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-dialog-header-bg text-dialog-header-text border-b border-dialog-border select-none">
          <div className="flex items-center gap-2">
            {getIcon()}
            <h3 className="text-xs font-semibold tracking-wide text-dialog-header-text">{getTitle()}</h3>
            {isDialogFromWizard && (
              <span className="px-2 py-0.5 text-[10px] bg-blue-100 text-[#185ABD] dark:bg-blue-900/40 dark:text-blue-300 font-semibold rounded-full">
                Mail Merge Wizard
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="w-7 h-7 flex items-center justify-center rounded text-dialog-text-muted hover:text-dialog-text hover:bg-black/5 dark:hover:bg-white/10 transition cursor-pointer"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Dialog Form */}
        <form onSubmit={handleInsert} className="p-4 space-y-4 text-slate-700">
          {insertRuleType === 'if' ? (
            <>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                If the field condition is met, Word will print the text specified under "Insert this text"; otherwise it will print the "Otherwise insert this text".
              </p>

              {/* Condition Row */}
              <div className="grid grid-cols-3 gap-2 bg-white p-3 rounded-lg border border-slate-200">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Field name:</label>
                  <select
                    value={fieldName}
                    onChange={(e) => setFieldName(e.target.value)}
                    className="w-full border border-slate-300 rounded px-2 py-1.5 bg-white text-xs outline-none focus:border-[#185ABD]"
                  >
                    {availableFields.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Comparison:</label>
                  <select
                    value={comparison}
                    onChange={(e) => setComparison(e.target.value)}
                    className="w-full border border-slate-300 rounded px-2 py-1.5 bg-white text-xs outline-none focus:border-[#185ABD]"
                  >
                    <option value="Equal to">Equal to</option>
                    <option value="Not equal to">Not equal to</option>
                    <option value="Less than">Less than</option>
                    <option value="Greater than">Greater than</option>
                    <option value="Less than or equal">Less than or equal</option>
                    <option value="Greater than or equal">Greater than or equal</option>
                    <option value="is blank">is blank</option>
                    <option value="is not blank">is not blank</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Compare to:</label>
                  <input
                    type="text"
                    disabled={comparison === 'is blank' || comparison === 'is not blank'}
                    value={compareValue}
                    onChange={(e) => setCompareValue(e.target.value)}
                    placeholder={comparison === 'is blank' || comparison === 'is not blank' ? '(none)' : 'e.g. NY or 100'}
                    className="w-full border border-slate-300 rounded px-2 py-1.5 bg-white text-xs outline-none focus:border-[#185ABD] disabled:bg-slate-100 disabled:text-slate-400"
                  />
                </div>
              </div>

              {/* Then & Else Text Inputs */}
              <div className="space-y-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Insert this text (if condition is true):
                  </label>
                  <textarea
                    rows={2}
                    value={thenText}
                    onChange={(e) => setThenText(e.target.value)}
                    placeholder="e.g. Special state promotional discount included."
                    className="w-full border border-slate-300 rounded px-2.5 py-1.5 bg-white text-xs outline-none focus:border-[#185ABD] resize-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Otherwise insert this text (if condition is false):
                  </label>
                  <textarea
                    rows={2}
                    value={elseText}
                    onChange={(e) => setElseText(e.target.value)}
                    placeholder="e.g. Standard national rate applies."
                    className="w-full border border-slate-300 rounded px-2.5 py-1.5 bg-white text-xs outline-none focus:border-[#185ABD] resize-none"
                  />
                </div>
              </div>
            </>
          ) : (
            <>
              {insertRuleType === 'ask' && (
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Bookmark Name:</label>
                  <input
                    type="text"
                    value={bookmarkName}
                    onChange={(e) => setBookmarkName(e.target.value)}
                    placeholder="e.g. CustomInvoiceNote"
                    className="w-full border border-slate-300 rounded px-2.5 py-1.5 bg-white text-xs outline-none focus:border-[#185ABD]"
                    required
                  />
                </div>
              )}

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">Prompt text to display:</label>
                <input
                  type="text"
                  value={promptText}
                  onChange={(e) => setPromptText(e.target.value)}
                  placeholder="e.g. Please enter the current discount percentage:"
                  className="w-full border border-slate-300 rounded px-2.5 py-1.5 bg-white text-xs outline-none focus:border-[#185ABD]"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">Default response:</label>
                <input
                  type="text"
                  value={defaultResponse}
                  onChange={(e) => setDefaultResponse(e.target.value)}
                  placeholder="Optional default value"
                  className="w-full border border-slate-300 rounded px-2.5 py-1.5 bg-white text-xs outline-none focus:border-[#185ABD]"
                />
              </div>

              <label className="flex items-center gap-2 cursor-pointer pt-1 text-slate-600">
                <input
                  type="checkbox"
                  checked={askOnce}
                  onChange={(e) => setAskOnce(e.target.checked)}
                  className="accent-[#185ABD] rounded"
                />
                <span>Ask once (use the same response for all merged records)</span>
              </label>
            </>
          )}

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-1.5 bg-white border border-slate-300 text-slate-700 rounded text-xs font-medium hover:bg-slate-100 transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 bg-brand-primary text-white rounded text-xs font-semibold hover:bg-brand-primary-hover transition cursor-pointer shadow-xs flex items-center gap-1.5"
            >
              <Check className="w-3.5 h-3.5" />
              <span>OK</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
