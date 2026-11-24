import React, { useState, useEffect, useMemo } from 'react';
import { X, Database, Contact, Plus, Check } from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';

interface InsertMergeFieldDialogProps {
  onInsertText?: (text: string) => void;
}

interface MergeFieldOption {
  id: string;
  label: string;
  placeholder: string;
  getValue: (rec: any) => string;
}

export const InsertMergeFieldDialog: React.FC<InsertMergeFieldDialogProps> = ({ onInsertText }) => {
  const {
    isInsertMergeFieldDialogOpen,
    setInsertMergeFieldDialogOpen,
    setMatchFieldsDialogOpen,
    recipients,
    currentRecipientIndex,
    isDialogFromWizard,
    closeWizardChildDialogAndReopenWizard,
  } = useDocumentStore();

  const handleClose = () => {
    if (isDialogFromWizard) {
      closeWizardChildDialogAndReopenWizard();
    } else {
      setInsertMergeFieldDialogOpen(false);
    }
  };

  const [fieldCategory, setFieldCategory] = useState<'database' | 'address'>('database');
  const [selectedFieldId, setSelectedFieldId] = useState<string>('FirstName');
  const [insertCount, setInsertCount] = useState(0);

  useEffect(() => {
    if (isInsertMergeFieldDialogOpen) {
      setInsertCount(0);
      setSelectedFieldId(fieldCategory === 'database' ? 'FirstName' : 'First_Name');
    }
  }, [isInsertMergeFieldDialogOpen, fieldCategory]);

  const currentRec = recipients[currentRecipientIndex] || recipients[0] || {};

  const baseDatabaseFields: MergeFieldOption[] = [
    { id: 'Title', label: 'Title', placeholder: '«Title»', getValue: (r) => r.title || '' },
    { id: 'FirstName', label: 'FirstName', placeholder: '«FirstName»', getValue: (r) => r.firstName || '' },
    { id: 'LastName', label: 'LastName', placeholder: '«LastName»', getValue: (r) => r.lastName || '' },
    { id: 'Company', label: 'Company', placeholder: '«Company»', getValue: (r) => r.company || '' },
    { id: 'Address1', label: 'Address1', placeholder: '«Address1»', getValue: (r) => r.address1 || '' },
    { id: 'City', label: 'City', placeholder: '«City»', getValue: (r) => r.city || '' },
    { id: 'State', label: 'State', placeholder: '«State»', getValue: (r) => r.state || '' },
    { id: 'ZipCode', label: 'ZipCode', placeholder: '«ZipCode»', getValue: (r) => r.zipCode || '' },
    { id: 'Country', label: 'Country', placeholder: '«Country»', getValue: (r) => r.country || '' },
    { id: 'Email', label: 'Email', placeholder: '«Email»', getValue: (r) => r.email || '' },
    { id: 'Phone', label: 'Phone', placeholder: '«Phone»', getValue: (r) => r.phone || '' },
    { id: 'Department', label: 'Department', placeholder: '«Department»', getValue: (r) => r.department || '' },
    { id: 'JobTitle', label: 'JobTitle', placeholder: '«JobTitle»', getValue: (r) => r.jobTitle || '' },
  ];

  const customFieldOptions: MergeFieldOption[] = useMemo(() => {
    const standardKeySet = new Set([
      'id', 'selected', 'title', 'firstName', 'lastName', 'company',
      'address1', 'city', 'state', 'zipCode', 'country', 'email',
      'phone', 'department', 'jobTitle',
    ]);
    return Object.keys(currentRec)
      .filter((k) => !standardKeySet.has(k) && typeof currentRec[k] !== 'object' && typeof currentRec[k] !== 'function')
      .map((k) => ({
        id: k,
        label: `${k.charAt(0).toUpperCase() + k.slice(1).replace(/_/g, ' ')} (Imported)`,
        placeholder: `«${k}»`,
        getValue: (r: any) => (r[k] !== undefined && r[k] !== null ? String(r[k]) : ''),
      }));
  }, [currentRec]);

  const databaseFields: MergeFieldOption[] = useMemo(() => {
    return [...baseDatabaseFields, ...customFieldOptions];
  }, [customFieldOptions]);

  const addressFields: MergeFieldOption[] = [
    { id: 'Courtesy_Title', label: 'Courtesy_Title', placeholder: '«Courtesy_Title»', getValue: (r) => r.title || '' },
    { id: 'First_Name', label: 'First_Name', placeholder: '«First_Name»', getValue: (r) => r.firstName || '' },
    { id: 'Last_Name', label: 'Last_Name', placeholder: '«Last_Name»', getValue: (r) => r.lastName || '' },
    { id: 'Company_Name', label: 'Company_Name', placeholder: '«Company_Name»', getValue: (r) => r.company || '' },
    { id: 'Address_Line_1', label: 'Address_Line_1', placeholder: '«Address_Line_1»', getValue: (r) => r.address1 || '' },
    { id: 'City_Name', label: 'City_Name', placeholder: '«City_Name»', getValue: (r) => r.city || '' },
    { id: 'State_Province', label: 'State_Province', placeholder: '«State_Province»', getValue: (r) => r.state || '' },
    { id: 'Postal_Code', label: 'Postal_Code', placeholder: '«Postal_Code»', getValue: (r) => r.zipCode || '' },
    { id: 'Country_or_Region', label: 'Country_or_Region', placeholder: '«Country_or_Region»', getValue: (r) => r.country || '' },
    { id: 'Business_Phone', label: 'Business_Phone', placeholder: '«Business_Phone»', getValue: (r) => r.phone || '' },
    { id: 'E_mail_Address', label: 'E_mail_Address', placeholder: '«E_mail_Address»', getValue: (r) => r.email || '' },
  ];

  const activeFields = fieldCategory === 'database' ? databaseFields : addressFields;
  const currentSelected = activeFields.find((f) => f.id === selectedFieldId) || activeFields[0];

  const handleInsert = (field: MergeFieldOption) => {
    if (onInsertText) {
      onInsertText(field.placeholder);
      setInsertCount((c) => c + 1);
    }
  };

  if (!isInsertMergeFieldDialogOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-[1px] flex items-center justify-center z-50 p-4">
      <div className="bg-[#FAF9F8] border border-slate-300 rounded-lg shadow-2xl w-full max-w-md flex flex-col font-sans animate-in fade-in zoom-in-95 duration-100 overflow-hidden">
        {/* Title Bar */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-dialog-header-bg text-dialog-header-text border-b border-dialog-border select-none">
          <div className="flex items-center gap-2">
            <Plus className="w-4 h-4 text-brand-primary shrink-0" />
            <h3 className="text-xs font-semibold tracking-wide text-dialog-header-text">Insert Merge Field</h3>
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

        <div className="p-4 space-y-3 text-xs text-slate-700">
          {/* Category Radios */}
          <div className="grid grid-cols-2 gap-2 pb-1 border-b border-slate-200">
            <button
              type="button"
              onClick={() => {
                setFieldCategory('database');
                setSelectedFieldId('FirstName');
              }}
              className={`p-2 rounded-lg border flex items-center justify-between transition cursor-pointer text-left ${
                fieldCategory === 'database'
                  ? 'border-[#185ABD] bg-blue-50/80 text-[#185ABD] font-semibold ring-1 ring-[#185ABD]/20'
                  : 'border-slate-200 hover:bg-slate-50 text-slate-700'
              }`}
            >
              <div className="flex items-center gap-1.5">
                <Database className="w-3.5 h-3.5 text-[#185ABD]" />
                <span>Database Fields</span>
              </div>
              {fieldCategory === 'database' && <Check className="w-3.5 h-3.5 text-[#185ABD] shrink-0" />}
            </button>
            <button
              type="button"
              onClick={() => {
                setFieldCategory('address');
                setSelectedFieldId('First_Name');
              }}
              className={`p-2 rounded-lg border flex items-center justify-between transition cursor-pointer text-left ${
                fieldCategory === 'address'
                  ? 'border-[#185ABD] bg-blue-50/80 text-[#185ABD] font-semibold ring-1 ring-[#185ABD]/20'
                  : 'border-slate-200 hover:bg-slate-50 text-slate-700'
              }`}
            >
              <div className="flex items-center gap-1.5">
                <Contact className="w-3.5 h-3.5 text-[#185ABD]" />
                <span>Address Fields</span>
              </div>
              {fieldCategory === 'address' && <Check className="w-3.5 h-3.5 text-[#185ABD] shrink-0" />}
            </button>
          </div>

          {/* Fields List */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              Fields:
            </label>
            <div className="h-48 border border-slate-300 dark:border-slate-700 rounded bg-white dark:bg-[#2A2A2A] text-slate-800 dark:text-slate-100 overflow-y-auto divide-y divide-slate-100">
              {activeFields.map((field) => {
                const isSelected = field.id === selectedFieldId;
                const sampleVal = field.getValue(currentRec);
                return (
                  <div
                    key={field.id}
                    onClick={() => setSelectedFieldId(field.id)}
                    onDoubleClick={() => handleInsert(field)}
                    className={`px-3 py-1.5 flex items-center justify-between cursor-pointer select-none transition ${
                      isSelected
                        ? 'bg-[#185ABD] text-white font-medium'
                        : 'hover:bg-slate-100 text-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      {isSelected && <Check className="w-3.5 h-3.5 text-white shrink-0" />}
                      <span className="font-medium">{field.label}</span>
                    </div>
                    <span
                      className={`text-[10px] font-mono truncate max-w-[150px] ${
                        isSelected ? 'text-blue-100' : 'text-slate-400'
                      }`}
                    >
                      {sampleVal ? `(${sampleVal})` : field.placeholder}
                    </span>
                  </div>
                );
              })}
            </div>
            <p className="text-[10px] text-slate-500 mt-1 italic">
              Double-click any field to insert it immediately into your document.
            </p>
          </div>

          {/* Selected Field Preview */}
          {currentSelected && (
            <div className="bg-white border border-slate-200 rounded p-2.5 flex items-center justify-between">
              <div>
                <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">
                  {recipients.length > 0 ? `Preview with Record #${currentRecipientIndex + 1}` : 'Field Preview'}
                </div>
                <div className="font-medium text-slate-800 text-xs">
                  {recipients.length > 0 ? (
                    currentSelected.getValue(currentRec) || <span className="text-slate-400 italic">(Empty in current record)</span>
                  ) : (
                    <span className="text-slate-400 italic">(No recipient list loaded)</span>
                  )}
                </div>
              </div>
              <div className="font-mono text-xs text-[#185ABD] bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                {currentSelected.placeholder}
              </div>
            </div>
          )}

          {insertCount > 0 && (
            <div className="text-[11px] text-emerald-700 bg-emerald-50 border border-emerald-200 rounded px-2.5 py-1 text-center font-medium">
              Inserted {insertCount} field{insertCount > 1 ? 's' : ''} into document
            </div>
          )}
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
              onClick={() => handleInsert(currentSelected)}
              className="px-4 py-1.5 bg-[#185ABD] dark:bg-[#2B2B2B] text-white dark:border-b dark:border-[#383838] text-white hover:bg-[#114A9B] rounded text-xs font-medium transition cursor-pointer shadow-2xs"
            >
              Insert
            </button>
            <button
              onClick={handleClose}
              className="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 rounded text-xs font-medium transition cursor-pointer shadow-2xs dark:bg-[#2A2A2A] dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
