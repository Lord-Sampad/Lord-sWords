import React, { useState } from 'react';
import { X, AlertCircle, CheckCircle2, ShieldCheck, Play } from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';

export const CheckErrorsDialog: React.FC = () => {
  const {
    isCheckErrorsDialogOpen,
    setCheckErrorsDialogOpen,
    content,
    recipients,
  } = useDocumentStore();

  const [mode, setMode] = useState<'simulate' | 'pause' | 'report'>('simulate');
  const [testResult, setTestResult] = useState<{
    tested: boolean;
    hasErrors: boolean;
    fieldsFound: string[];
    missingFields: { recipient: string; field: string }[];
    totalRecords: number;
    activeRecords: number;
  } | null>(null);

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
        <div className="flex items-center justify-between px-4 py-2.5 bg-white border-b border-slate-200 dark:bg-[#1E1E1E] dark:border-slate-700">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded bg-[#185ABD] text-white flex items-center justify-center shadow-2xs">
              <ShieldCheck className="w-3.5 h-3.5" />
            </div>
            <h3 className="text-sm font-semibold text-slate-800">Checking and Reporting Errors</h3>
          </div>
          <button
            onClick={() => setCheckErrorsDialogOpen(false)}
            className="text-slate-400 hover:text-slate-600 p-1 rounded hover:bg-slate-100 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-4 text-xs text-slate-700 max-h-[75vh] overflow-y-auto">
          {/* Merge Execution Mode */}
          <fieldset className="border border-slate-200 rounded p-3 bg-white space-y-2.5">
            <legend className="px-1 text-[11px] font-semibold text-slate-600">Error reporting method</legend>

            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="radio"
                name="errorMode"
                checked={mode === 'simulate'}
                onChange={() => setMode('simulate')}
                className="accent-[#185ABD] mt-0.5"
              />
              <div>
                <span className="font-semibold text-slate-800 block">
                  Simulate the merge and report errors in a summary dialog
                </span>
                <span className="text-slate-500 text-[11px]">
                  Validates all active recipient records against merge fields in the document without altering your text.
                </span>
              </div>
            </label>

            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="radio"
                name="errorMode"
                checked={mode === 'pause'}
                onChange={() => setMode('pause')}
                className="accent-[#185ABD] mt-0.5"
              />
              <div>
                <span className="font-semibold text-slate-800 block">
                  Complete the merge, pausing to report each error as it occurs
                </span>
                <span className="text-slate-500 text-[11px]">
                  Halts processing when a blank or unmapped field is encountered and asks for user confirmation.
                </span>
              </div>
            </label>

            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="radio"
                name="errorMode"
                checked={mode === 'report'}
                onChange={() => setMode('report')}
                className="accent-[#185ABD] mt-0.5"
              />
              <div>
                <span className="font-semibold text-slate-800 block">
                  Complete the merge without pausing. Report errors in a new document
                </span>
                <span className="text-slate-500 text-[11px]">
                  Executes the full merge and writes any invalid record tokens to a summary log.
                </span>
              </div>
            </label>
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
              setCheckErrorsDialogOpen(false);
            }}
            className="px-4 py-1.5 bg-[#185ABD] dark:bg-[#2B2B2B] text-white dark:border-b dark:border-[#383838] text-white hover:bg-[#114A9B] rounded text-xs font-medium transition cursor-pointer shadow-2xs"
          >
            OK
          </button>
          <button
            onClick={() => setCheckErrorsDialogOpen(false)}
            className="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 rounded text-xs font-medium transition cursor-pointer shadow-2xs dark:bg-[#2A2A2A] dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
