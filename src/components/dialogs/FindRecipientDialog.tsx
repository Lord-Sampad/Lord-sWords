import React, { useState, useEffect } from 'react';
import { X, Search, ChevronRight, ChevronLeft, Check } from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';

export const FindRecipientDialog: React.FC = () => {
  const {
    isFindRecipientDialogOpen,
    setFindRecipientDialogOpen,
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
      setFindRecipientDialogOpen(false);
    }
  };

  const [searchTerm, setSearchTerm] = useState('');
  const [searchFieldMode, setSearchFieldMode] = useState<'all' | 'specific'>('all');
  const [specificField, setSpecificField] = useState('lastName');
  const [matchCase, setMatchCase] = useState(false);
  const [matchWholeWord, setMatchWholeWord] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ text: string; isError?: boolean } | null>(null);

  useEffect(() => {
    if (isFindRecipientDialogOpen) {
      setStatusMessage(null);
    }
  }, [isFindRecipientDialogOpen]);

  if (!isFindRecipientDialogOpen) return null;

  const searchColumns = [
    { id: 'firstName', label: 'First Name' },
    { id: 'lastName', label: 'Last Name' },
    { id: 'company', label: 'Company' },
    { id: 'email', label: 'Email' },
    { id: 'city', label: 'City' },
    { id: 'state', label: 'State' },
    { id: 'jobTitle', label: 'Job Title' },
  ];

  const testMatch = (rec: any): boolean => {
    if (!searchTerm.trim()) return false;
    const term = matchCase ? searchTerm : searchTerm.toLowerCase();

    const checkValue = (val: any): boolean => {
      if (!val) return false;
      const str = matchCase ? String(val) : String(val).toLowerCase();
      if (matchWholeWord) {
        const regex = new RegExp(`\\b${term}\\b`, matchCase ? '' : 'i');
        return regex.test(str);
      }
      return str.includes(term);
    };

    if (searchFieldMode === 'specific') {
      return checkValue(rec[specificField]);
    } else {
      return Object.entries(rec).some(([k, v]) => {
        if (k === 'id' || k === 'selected') return false;
        return checkValue(v);
      });
    }
  };

  const handleFindNext = () => {
    if (!searchTerm.trim() || recipients.length === 0) {
      setStatusMessage({ text: 'Please enter a search term.', isError: true });
      return;
    }

    const n = recipients.length;
    // Search forward from currentRecipientIndex + 1, wrapping around
    for (let offset = 1; offset <= n; offset++) {
      const idx = (currentRecipientIndex + offset) % n;
      if (testMatch(recipients[idx])) {
        setCurrentRecipientIndex(idx);
        setStatusMessage({
          text: `Found at record ${idx + 1} of ${n}: ${recipients[idx].firstName} ${recipients[idx].lastName} (${recipients[idx].company || recipients[idx].city || ''})`,
          isError: false,
        });
        return;
      }
    }

    setStatusMessage({ text: `No matches found for "${searchTerm}".`, isError: true });
  };

  const handleFindPrev = () => {
    if (!searchTerm.trim() || recipients.length === 0) {
      setStatusMessage({ text: 'Please enter a search term.', isError: true });
      return;
    }

    const n = recipients.length;
    // Search backward from currentRecipientIndex - 1, wrapping around
    for (let offset = 1; offset <= n; offset++) {
      const idx = (currentRecipientIndex - offset + n) % n;
      if (testMatch(recipients[idx])) {
        setCurrentRecipientIndex(idx);
        setStatusMessage({
          text: `Found at record ${idx + 1} of ${n}: ${recipients[idx].firstName} ${recipients[idx].lastName} (${recipients[idx].company || recipients[idx].city || ''})`,
          isError: false,
        });
        return;
      }
    }

    setStatusMessage({ text: `No matches found for "${searchTerm}".`, isError: true });
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-[1px] flex items-center justify-center z-50 p-4">
      <div className="bg-[#FAF9F8] border border-slate-300 rounded-lg shadow-2xl w-full max-w-md flex flex-col font-sans animate-in fade-in zoom-in-95 duration-100 overflow-hidden">
        {/* Title Bar */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-dialog-header-bg text-dialog-header-text border-b border-dialog-border select-none">
          <div className="flex items-center gap-2">
            <Search className="w-4 h-4 text-brand-primary shrink-0" />
            <h3 className="text-xs font-semibold tracking-wide text-dialog-header-text">Find Recipient</h3>
            {isDialogFromWizard && (
              <span className="px-2 py-0.5 text-[10px] bg-blue-100 text-[#185ABD] dark:bg-blue-900/40 dark:text-blue-300 font-semibold rounded-full">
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

        <div className="p-4 space-y-3.5 text-xs text-slate-700">
          {/* Find Input */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              Find:
            </label>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleFindNext();
              }}
              placeholder="Enter name, email, company, or city..."
              autoFocus
              className="w-full border border-slate-300 rounded px-2.5 py-1.5 bg-white dark:bg-[#202020] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-[#383838] text-xs text-slate-800 focus:outline-none focus:border-[#185ABD]"
            />
          </div>

          {/* Search Scope */}
          <fieldset className="border border-slate-200 rounded p-2.5 bg-white space-y-2">
            <legend className="px-1 text-[11px] font-semibold text-slate-600">Search</legend>
            <div className="grid grid-cols-1 gap-2">
              <label
                onClick={() => setSearchFieldMode('all')}
                className={`flex items-center justify-between p-2 rounded border cursor-pointer transition ${
                  searchFieldMode === 'all'
                    ? 'border-[#185ABD] bg-blue-50/80 text-[#185ABD] font-semibold ring-1 ring-[#185ABD]/20'
                    : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                }`}
              >
                <div className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="searchFieldMode"
                    checked={searchFieldMode === 'all'}
                    onChange={() => setSearchFieldMode('all')}
                    className="accent-[#185ABD]"
                  />
                  <span>All fields</span>
                </div>
                {searchFieldMode === 'all' && <Check className="w-3.5 h-3.5 text-[#185ABD] shrink-0" />}
              </label>

              <div
                className={`p-2 rounded border transition ${
                  searchFieldMode === 'specific'
                    ? 'border-[#185ABD] bg-blue-50/80 text-[#185ABD] font-semibold ring-1 ring-[#185ABD]/20'
                    : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    onClick={() => setSearchFieldMode('specific')}
                    className="flex items-center gap-2 cursor-pointer font-medium"
                  >
                    <input
                      type="radio"
                      name="searchFieldMode"
                      checked={searchFieldMode === 'specific'}
                      onChange={() => setSearchFieldMode('specific')}
                      className="accent-[#185ABD]"
                    />
                    <span>This specific field:</span>
                  </label>
                  {searchFieldMode === 'specific' && <Check className="w-3.5 h-3.5 text-[#185ABD] shrink-0" />}
                </div>
                <select
                  disabled={searchFieldMode !== 'specific'}
                  value={specificField}
                  onChange={(e) => setSpecificField(e.target.value)}
                  className="w-full border border-slate-300 rounded px-2 py-1 bg-white dark:bg-[#202020] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-[#383838] text-xs disabled:bg-slate-100 disabled:text-slate-400 focus:outline-none focus:border-[#185ABD]"
                >
                  {searchColumns.map((col) => (
                    <option key={col.id} value={col.id}>
                      {col.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </fieldset>

          {/* Options */}
          <div className="flex items-center gap-4 pt-1">
            <label className="flex items-center gap-2 cursor-pointer text-slate-700">
              <input
                type="checkbox"
                checked={matchCase}
                onChange={(e) => setMatchCase(e.target.checked)}
                className="accent-[#185ABD] rounded"
              />
              <span>Match case</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer text-slate-700">
              <input
                type="checkbox"
                checked={matchWholeWord}
                onChange={(e) => setMatchWholeWord(e.target.checked)}
                className="accent-[#185ABD] rounded"
              />
              <span>Match whole word</span>
            </label>
          </div>

          {/* Status Message */}
          {statusMessage && (
            <div
              className={`p-2 rounded text-xs border ${
                statusMessage.isError
                  ? 'bg-rose-50 text-rose-700 border-rose-200'
                  : 'bg-blue-50 text-[#185ABD] border-blue-200 font-medium'
              }`}
            >
              {statusMessage.text}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-slate-100 dark:bg-[#252526] border-t border-slate-200 dark:border-slate-700">
          <span className="text-[10px] text-slate-500 font-mono">
            {recipients.length > 0 ? `Active: Record ${currentRecipientIndex + 1} of ${recipients.length}` : "Active: No recipients loaded"}
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={handleFindPrev}
              disabled={recipients.length === 0 || !searchTerm.trim()}
              className="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed text-slate-700 rounded text-xs font-medium transition cursor-pointer shadow-2xs flex items-center gap-1 dark:bg-[#2A2A2A] dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Find Prev</span>
            </button>
            <button
              onClick={handleFindNext}
              disabled={recipients.length === 0 || !searchTerm.trim()}
              className="px-4 py-1.5 bg-[#185ABD] dark:bg-[#2B2B2B] text-white dark:border-b dark:border-[#383838] text-white hover:bg-[#114A9B] disabled:opacity-40 disabled:cursor-not-allowed rounded text-xs font-medium transition cursor-pointer shadow-2xs flex items-center gap-1"
            >
              <span>Find Next</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
            {isDialogFromWizard ? (
              <button
                onClick={handleClose}
                className="px-4 py-1.5 bg-[#185ABD] text-white hover:bg-[#114A9B] rounded text-xs font-medium transition cursor-pointer shadow-2xs"
              >
                Done
              </button>
            ) : (
              <button
                onClick={handleClose}
                className="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 rounded text-xs font-medium transition cursor-pointer shadow-2xs dark:bg-[#2A2A2A] dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                Cancel
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
