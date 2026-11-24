import React, { useState, useEffect } from 'react';
import { X, AlertCircle, CheckCircle2, ShieldCheck, Play, Check } from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';

export const CheckErrorsDialog: React.FC = () => {
  const {
    isCheckErrorsDialogOpen,
    setCheckErrorsDialogOpen,
    content,
    recipients,
    isDialogFromWizard,
    closeWizardChildDialogAndReopenWizard,
  } = useDocumentStore();

  const handleClose = () => {
    if (isDialogFromWizard) {
      closeWizardChildDialogAndReopenWizard();
    } else {
      setCheckErrorsDialogOpen(false);
    }
  };

  const [mode, setMode] = useState<'simulate' | 'pause' | 'report'>('simulate');
  const [testResult, setTestResult] = useState<{
    tested: boolean;
    hasErrors: boolean;
    fieldsFound: string[];
    missingFields: { recipient: string; field: string }[];
    totalRecords: number;
    activeRecords: number;
  } | null>(null);

  useEffect(() => {
    if (isCheckErrorsDialogOpen) {
      setTestResult(null);
    }
  }, [isCheckErrorsDialogOpen]);

  if (!isCheckErrorsDialogOpen) return null;

  const handleRunTest = () => {
    // Scan document for «FieldName» tokens
    const regex = /«([^»]+)»/g;
    const foundTokens = new Set<string>();
    let match: RegExpExecArray | null;
    while ((match = regex.exec(content)) !== null) {
      foundTokens.add(match[1]);
    }

    const fieldsFound = Array.from(foundTokens);
    const activeRecs = recipients.filter((r) => r.selected !== false);
    const missing: { recipient: string; field: string }[] = [];

    activeRecs.forEach((rec) => {
      const recName = `${rec.firstName || ''} ${rec.lastName || ''}`.trim() || rec.id;
      fieldsFound.forEach((field) => {
        // Handle special composite blocks
        if (field === 'AddressBlock') {
          if (!rec.address1 && !rec.city) {
            missing.push({ recipient: recName, field: 'AddressBlock (Address or City missing)' });
          }
        } else if (field === 'GreetingLine') {
          if (!rec.firstName && !rec.lastName) {
            missing.push({ recipient: recName, field: 'GreetingLine (First/Last Name missing)' });
          }
        } else {
          // Check standard keys
          const keyLower = field.toLowerCase().replace(/[^a-z0-9]/g, '');
          const matchingKey = Object.keys(rec).find(
            (k) => k.toLowerCase().replace(/[^a-z0-9]/g, '') === keyLower
          );
          if (!matchingKey || !rec[matchingKey]) {
            missing.push({ recipient: recName, field: `«${field}»` });
          }
        }
      });
    });

    setTestResult({
      tested: true,
      hasErrors: missing.length > 0,
      fieldsFound,
      missingFields: missing,
      totalRecords: recipients.length,
      activeRecords: activeRecs.length,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-[1px] flex items-center justify-center z-50 p-4">
      <div className="bg-[#FAF9F8] border border-slate-300 rounded-lg shadow-2xl w-full max-w-lg flex flex-col font-sans animate-in fade-in zoom-in-95 duration-100 overflow-hidden">
        {/* Title Bar */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-dialog-header-bg text-dialog-header-text border-b border-dialog-border select-none">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-brand-primary shrink-0" />
            <h3 className="text-xs font-semibold tracking-wide text-dialog-header-text">Checking and Reporting Errors</h3>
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

        <div className="p-4 space-y-4 text-xs text-slate-700 max-h-[75vh] overflow-y-auto">
          {/* Merge Execution Mode */}
          <fieldset className="border border-slate-200 rounded p-3 bg-white space-y-2.5">
            <legend className="px-1 text-[11px] font-semibold text-slate-600">Error reporting method</legend>

            {[
              {
                id: 'simulate',
                title: 'Simulate the merge and report errors in a summary dialog',
                desc: 'Validates all active recipient records against merge fields in the document without altering your text.',
              },
              {
                id: 'pause',
                title: 'Complete the merge, pausing to report each error as it occurs',
                desc: 'Halts processing when a blank or unmapped field is encountered and asks for user confirmation.',
              },
              {
                id: 'report',
                title: 'Complete the merge without pausing. Report errors in a new document',
                desc: 'Executes the full merge and writes any invalid record tokens to a summary log.',
              },
            ].map((item) => {
              const isSelected = mode === item.id;
              return (
                <label
                  key={item.id}
                  onClick={() => setMode(item.id as any)}
                  className={`flex items-start justify-between p-2.5 rounded-md border text-xs transition cursor-pointer ${
                    isSelected
                      ? 'border-[#185ABD] bg-blue-50/80 ring-1 ring-[#185ABD]/20 text-[#185ABD]'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <input
                      type="radio"
                      name="errorMode"
                      checked={isSelected}
                      onChange={() => setMode(item.id as any)}
                      className="accent-[#185ABD] mt-0.5"
                    />
                    <div>
                      <span className={`font-semibold block ${isSelected ? 'text-[#185ABD]' : 'text-slate-800'}`}>
                        {item.title}
                      </span>
                      <span className="text-slate-500 text-[11px]">
                        {item.desc}
                      </span>
                    </div>
                  </div>
                  {isSelected && <Check className="w-4 h-4 text-[#185ABD] shrink-0 mt-0.5 ml-2" />}
                </label>
              );
            })}
          </fieldset>

          {/* Test Merge Action Button */}
          <div className="flex justify-start">
            <button
              onClick={handleRunTest}
              className="px-3.5 py-1.5 bg-blue-50 border border-blue-300 text-[#185ABD] hover:bg-blue-100 rounded text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer shadow-2xs"
            >
              <Play className="w-3.5 h-3.5 fill-[#185ABD]" />
              <span>Simulate & Validate Merge Now</span>
            </button>
          </div>

          {/* Test Results Output */}
          {testResult && (
            <div className="space-y-2 border border-slate-200 rounded p-3 bg-white">
              <div className="flex items-center gap-2">
                {testResult.hasErrors ? (
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                )}
                <span className="font-semibold text-slate-800">
                  {testResult.hasErrors
                    ? `Found ${testResult.missingFields.length} potential issue(s)`
                    : 'Simulation Passed! All fields resolved successfully.'}
                </span>
              </div>

              <div className="text-[11px] text-slate-600 grid grid-cols-2 gap-2 pt-1 border-t border-slate-100">
                <div>
                  <span className="font-medium text-slate-700">Fields Detected: </span>
                  {testResult.fieldsFound.length > 0 ? (
                    <span className="font-mono text-[10px] text-blue-700">
                      {testResult.fieldsFound.join(', ')}
                    </span>
                  ) : (
                    <span className="italic text-slate-400">No merge fields in document</span>
                  )}
                </div>
                <div>
                  <span className="font-medium text-slate-700">Records Checked: </span>
                  <span>{testResult.activeRecords} of {testResult.totalRecords} active</span>
                </div>
              </div>

              {testResult.hasErrors && (
                <div className="mt-2 max-h-36 overflow-y-auto border border-amber-200 bg-amber-50/50 rounded p-2 space-y-1">
                  <div className="text-[10px] uppercase font-bold text-amber-800 tracking-wider">
                    Missing values detected:
                  </div>
                  {testResult.missingFields.map((item, idx) => (
                    <div key={idx} className="text-[11px] text-amber-900 flex items-center justify-between">
                      <span className="font-medium">{item.recipient}</span>
                      <span className="font-mono text-[10px] text-amber-700">{item.field}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-2 px-4 py-2.5 bg-slate-100 dark:bg-[#252526] border-t border-slate-200 dark:border-slate-700">
          <button
            onClick={() => {
              if (!testResult) handleRunTest();
              handleClose();
            }}
            className="px-4 py-1.5 bg-[#185ABD] dark:bg-[#2B2B2B] text-white dark:border-b dark:border-[#383838] text-white hover:bg-[#114A9B] rounded text-xs font-medium transition cursor-pointer shadow-2xs"
          >
            {isDialogFromWizard ? 'Done' : 'OK'}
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
  );
};
