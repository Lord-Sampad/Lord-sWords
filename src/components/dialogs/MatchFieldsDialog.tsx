import React, { useState } from 'react';
import { X, SlidersHorizontal, Check } from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';

interface StandardFieldDef {
  key: string;
  label: string;
  requiredFor: 'Address Block' | 'Greeting Line' | 'Optional';
  defaultMatch: string;
}

const STANDARD_FIELDS: StandardFieldDef[] = [
  { key: 'Title', label: 'Courtesy Title', requiredFor: 'Greeting Line', defaultMatch: 'title' },
  { key: 'FirstName', label: 'First Name', requiredFor: 'Address Block', defaultMatch: 'firstName' },
  { key: 'MiddleName', label: 'Middle Name', requiredFor: 'Optional', defaultMatch: '' },
  { key: 'LastName', label: 'Last Name', requiredFor: 'Address Block', defaultMatch: 'lastName' },
  { key: 'Suffix', label: 'Suffix', requiredFor: 'Optional', defaultMatch: '' },
  { key: 'Company', label: 'Company', requiredFor: 'Address Block', defaultMatch: 'company' },
  { key: 'Address1', label: 'Address 1', requiredFor: 'Address Block', defaultMatch: 'address1' },
  { key: 'Address2', label: 'Address 2', requiredFor: 'Optional', defaultMatch: '' },
  { key: 'City', label: 'City', requiredFor: 'Address Block', defaultMatch: 'city' },
  { key: 'State', label: 'State / Province', requiredFor: 'Address Block', defaultMatch: 'state' },
  { key: 'ZipCode', label: 'Postal Code', requiredFor: 'Address Block', defaultMatch: 'zipCode' },
  { key: 'Country', label: 'Country / Region', requiredFor: 'Address Block', defaultMatch: 'country' },
  { key: 'Email', label: 'E-mail Address', requiredFor: 'Optional', defaultMatch: 'email' },
  { key: 'Phone', label: 'Business Phone', requiredFor: 'Optional', defaultMatch: 'phone' },
  { key: 'JobTitle', label: 'Job Title', requiredFor: 'Optional', defaultMatch: 'jobTitle' },
  { key: 'Department', label: 'Department', requiredFor: 'Optional', defaultMatch: 'department' },
];

export const MatchFieldsDialog: React.FC = () => {
  const {
    isMatchFieldsDialogOpen,
    setMatchFieldsDialogOpen,
    fieldMappings,
    setFieldMappings,
    recipients,
    isDialogFromWizard,
    closeWizardChildDialogAndReopenWizard,
  } = useDocumentStore();

  const handleClose = () => {
    if (isDialogFromWizard) {
      closeWizardChildDialogAndReopenWizard();
    } else {
      setMatchFieldsDialogOpen(false);
    }
  };

  // Extract all available columns from recipients
  const availableColumns = React.useMemo(() => {
    const keys = new Set<string>();
    recipients.forEach((rec) => {
      Object.keys(rec).forEach((k) => {
        if (k !== 'id' && k !== 'selected') keys.add(k);
      });
    });
    return Array.from(keys);
  }, [recipients]);

  const [localMappings, setLocalMappings] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    STANDARD_FIELDS.forEach((f) => {
      initial[f.key] = fieldMappings[f.key] || f.defaultMatch;
    });
    return initial;
  });

  React.useEffect(() => {
    if (isMatchFieldsDialogOpen) {
      const initial: Record<string, string> = {};
      STANDARD_FIELDS.forEach((f) => {
        initial[f.key] = fieldMappings[f.key] || f.defaultMatch;
      });
      setLocalMappings(initial);
    }
  }, [isMatchFieldsDialogOpen, fieldMappings]);

  const [rememberMatching, setRememberMatching] = useState(true);

  if (!isMatchFieldsDialogOpen) return null;

  const handleSave = () => {
    setFieldMappings(localMappings);
    handleClose();
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-[1px] flex items-center justify-center z-50 p-4">
      <div className="bg-[#FAF9F8] border border-slate-300 rounded-lg shadow-2xl w-full max-w-2xl flex flex-col font-sans animate-in fade-in zoom-in-95 duration-100 overflow-hidden">
        {/* Title Bar */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-dialog-header-bg text-dialog-header-text border-b border-dialog-border select-none">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-brand-primary shrink-0" />
            <h3 className="text-xs font-semibold tracking-wide text-dialog-header-text">Match Fields</h3>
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

        <div className="p-4 space-y-3 text-xs text-slate-700 max-h-[70vh] overflow-y-auto">
          <p className="text-slate-600 leading-relaxed">
            In order to use address blocks or greeting lines, Word needs to know which fields in your recipient list
            correspond to the standard required elements.
          </p>

          {/* Mappings Table */}
          <div className="border border-slate-300 dark:border-slate-700 rounded bg-white dark:bg-[#2A2A2A] text-slate-800 dark:text-slate-100 overflow-hidden shadow-2xs">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-200 text-slate-600 font-semibold text-[11px]">
                  <th className="py-2 px-3 w-1/3">Standard Word Field</th>
                  <th className="py-2 px-3 w-1/4">Used By</th>
                  <th className="py-2 px-3 w-5/12">Matched from Recipient List</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {STANDARD_FIELDS.map((field) => {
                  const currentValue = localMappings[field.key] || '';
                  const isMatched = currentValue !== '' && currentValue !== '(not matched)';

                  return (
                    <tr
                      key={field.key}
                      className={`transition ${
                        isMatched
                          ? 'bg-blue-50/50 font-medium border-l-2 border-l-[#185ABD]'
                          : 'hover:bg-slate-50'
                      }`}
                    >
                      <td className="py-2 px-3 font-medium text-slate-800 flex items-center gap-1.5">
                        {isMatched ? (
                          <Check className="w-3.5 h-3.5 text-[#185ABD] shrink-0" />
                        ) : (
                          <div className="w-3.5 h-3.5 shrink-0" />
                        )}
                        <span>{field.label}</span>
                      </td>
                      <td className="py-2 px-3">
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${
                            field.requiredFor === 'Address Block'
                              ? 'bg-blue-100 text-blue-700'
                              : field.requiredFor === 'Greeting Line'
                              ? 'bg-purple-100 text-purple-700'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {field.requiredFor}
                        </span>
                      </td>
                      <td className="py-1.5 px-3">
                        <select
                          value={currentValue}
                          onChange={(e) =>
                            setLocalMappings((prev) => ({
                              ...prev,
                              [field.key]: e.target.value,
                            }))
                          }
                          className={`w-full border rounded px-2 py-1 text-xs focus:outline-none ${
                            isMatched
                              ? 'border-[#185ABD] bg-white font-medium text-[#185ABD] ring-1 ring-[#185ABD]/20'
                              : 'border-slate-300 bg-white text-slate-800 focus:border-[#185ABD]'
                          }`}
                        >
                          <option value="">(not matched)</option>
                          {availableColumns.map((col) => (
                            <option key={col} value={col}>
                              {col}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <label className="flex items-center gap-2 cursor-pointer text-slate-700 pt-1">
            <input
              type="checkbox"
              checked={rememberMatching}
              onChange={(e) => setRememberMatching(e.target.checked)}
              className="accent-[#185ABD] rounded"
            />
            <span>Remember this matching for this set of data sources on this computer</span>
          </label>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-2 px-4 py-2.5 bg-slate-100 dark:bg-[#252526] border-t border-slate-200 dark:border-slate-700">
          <button
            onClick={handleSave}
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
  );
};
