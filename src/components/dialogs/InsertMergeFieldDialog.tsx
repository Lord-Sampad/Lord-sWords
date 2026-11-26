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
    recipientColumns,
    currentRecipientIndex,
    isDialogFromWizard,
    closeWizardChildDialogAndReopenWizard,
    content,
  } = useDocumentStore();

  const handleClose = () => {
    if (isDialogFromWizard) {
      closeWizardChildDialogAndReopenWizard();
    } else {
      setInsertMergeFieldDialogOpen(false);
    }
  };

  const [fieldCategory, setFieldCategory] = useState<'database' | 'address'>('database');
  const [selectedFieldId, setSelectedFieldId] = useState<string | null>(null);
  const [insertCount, setInsertCount] = useState(0);

  const currentRec = recipients[currentRecipientIndex] || recipients[0] || {};

  // Extract earlier merge fields from content
  const earlierDocFields = useMemo(() => {
    if (!content) return [];
    const found = new Set<string>();
    const r1 = /«([^»]+)»/g;
    let m;
    while ((m = r1.exec(content)) !== null) {
      const f = m[1].trim();
      if (
        !f.startsWith('IF:') &&
        !f.startsWith('ASK:') &&
        !f.startsWith('FILLIN:') &&
        !['NextRecord', 'MergeRecordNumber', 'MergeSequenceNumber', 'AddressBlock', 'GreetingLine'].includes(f)
      ) {
        found.add(f);
      }
    }
    const r2 = /data-merge-field="([^"]+)"/g;
    while ((m = r2.exec(content)) !== null) {
      const f = m[1].trim();
      if (!['NextRecord', 'MergeRecordNumber', 'MergeSequenceNumber', 'AddressBlock', 'GreetingLine'].includes(f)) {
        found.add(f);
      }
    }
    return Array.from(found);
  }, [content]);

  // Active database / mailing list fields based on recipientColumns, recipients, or earlierDocFields
  const databaseFields: MergeFieldOption[] = useMemo(() => {
    // 1. If recipientColumns explicitly defined:
    if (recipientColumns && recipientColumns.length > 0) {
      return recipientColumns.map((colId) => {
        const formatted = colId
          .replace(/([A-Z])/g, ' $1')
          .replace(/[_\-]+/g, ' ')
          .trim()
          .split(/\s+/)
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(' ');
        return {
          id: colId,
          label: formatted,
          placeholder: `«${colId}»`,
          getValue: (r: any) => (r && r[colId] !== undefined && r[colId] !== null ? String(r[colId]) : ''),
        };
      });
    }

    // 2. If recipients exist:
    if (recipients.length > 0) {
      const keys = new Set<string>();
      recipients.forEach((r) => {
        Object.keys(r).forEach((k) => {
          if (k !== 'id' && k !== 'selected' && typeof (r as any)[k] !== 'function') {
            keys.add(k);
          }
        });
      });
      return Array.from(keys).map((k) => ({
        id: k,
        label: k.charAt(0).toUpperCase() + k.slice(1).replace(/_/g, ' '),
        placeholder: `«${k}»`,
        getValue: (r: any) => (r && r[k] !== undefined && r[k] !== null ? String(r[k]) : ''),
      }));
    }

    // 3. If earlier doc fields exist:
    if (earlierDocFields.length > 0) {
      return earlierDocFields.map((f) => ({
        id: f,
        label: f.replace(/_/g, ' '),
        placeholder: `«${f}»`,
        getValue: (r: any) => (r && r[f] !== undefined && r[f] !== null ? String(r[f]) : ''),
      }));
    }

    // 4. Clean state fallback: provide standard reference fields
    return [
      { id: 'FirstName', label: 'First Name', placeholder: '«FirstName»', getValue: (r) => r.firstName || '' },
      { id: 'LastName', label: 'Last Name', placeholder: '«LastName»', getValue: (r) => r.lastName || '' },
      { id: 'Email', label: 'Email', placeholder: '«Email»', getValue: (r) => r.email || '' },
      { id: 'Company', label: 'Company', placeholder: '«Company»', getValue: (r) => r.company || '' },
      { id: 'Address1', label: 'Address', placeholder: '«Address1»', getValue: (r) => r.address1 || '' },
      { id: 'City', label: 'City', placeholder: '«City»', getValue: (r) => r.city || '' },
      { id: 'State', label: 'State', placeholder: '«State»', getValue: (r) => r.state || '' },
      { id: 'ZipCode', label: 'ZIP Code', placeholder: '«ZipCode»', getValue: (r) => r.zipCode || '' },
      { id: 'Phone', label: 'Phone', placeholder: '«Phone»', getValue: (r) => r.phone || '' },
    ];
  }, [recipientColumns, recipients, earlierDocFields]);

  const addressFields: MergeFieldOption[] = [
    { id: 'Courtesy_Title', label: 'Courtesy Title', placeholder: '«Courtesy_Title»', getValue: (r) => r.title || '' },
    { id: 'First_Name', label: 'First Name', placeholder: '«First_Name»', getValue: (r) => r.firstName || '' },
    { id: 'Last_Name', label: 'Last Name', placeholder: '«Last_Name»', getValue: (r) => r.lastName || '' },
    { id: 'Company_Name', label: 'Company Name', placeholder: '«Company_Name»', getValue: (r) => r.company || '' },
    { id: 'Address_Line_1', label: 'Address Line 1', placeholder: '«Address_Line_1»', getValue: (r) => r.address1 || '' },
    { id: 'City_Name', label: 'City Name', placeholder: '«City_Name»', getValue: (r) => r.city || '' },
    { id: 'State_Province', label: 'State / Province', placeholder: '«State_Province»', getValue: (r) => r.state || '' },
    { id: 'Postal_Code', label: 'Postal Code', placeholder: '«Postal_Code»', getValue: (r) => r.zipCode || '' },
    { id: 'Country_or_Region', label: 'Country / Region', placeholder: '«Country_or_Region»', getValue: (r) => r.country || '' },
    { id: 'Business_Phone', label: 'Business Phone', placeholder: '«Business_Phone»', getValue: (r) => r.phone || '' },
    { id: 'E_mail_Address', label: 'E-mail Address', placeholder: '«E_mail_Address»', getValue: (r) => r.email || '' },
  ];

  const activeFields = fieldCategory === 'database' ? databaseFields : addressFields;

  // Initialize selected field cleanly to first available item (or null if activeFields is empty)
  useEffect(() => {
    if (isInsertMergeFieldDialogOpen) {
      setInsertCount(0);
      if (activeFields.length > 0) {
        setSelectedFieldId(activeFields[0].id);
      } else {
        setSelectedFieldId(null);
      }
    }
  }, [isInsertMergeFieldDialogOpen, fieldCategory, activeFields]);

  const currentSelected = activeFields.find((f) => f.id === selectedFieldId) || activeFields[0];

  const handleInsert = (field?: MergeFieldOption) => {
    const target = field || currentSelected;
    if (target && onInsertText) {
      onInsertText(target.placeholder);
      setInsertCount((c) => c + 1);
    }
  };

  if (!isInsertMergeFieldDialogOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-[1px] flex items-center justify-center z-50 p-4">
      <div className="bg-[#FAF9F8] border border-slate-300 rounded-lg shadow-2xl w-full max-w-md flex flex-col font-sans animate-in fade-in zoom-in-95 duration-100 overflow-hidden text-xs">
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
              }}
              className={`p-2 rounded-lg border flex items-center justify-between transition cursor-pointer text-left ${
                fieldCategory === 'database'
                  ? 'border-[#185ABD] bg-blue-50/80 text-[#185ABD] font-semibold ring-1 ring-[#185ABD]/20'
                  : 'border-slate-200 hover:bg-slate-50 text-slate-700'
              }`}
            >
              <div className="flex items-center gap-1.5">
                <Database className="w-3.5 h-3.5 text-[#185ABD]" />
                <span>Mailing List Fields ({databaseFields.length})</span>
              </div>
              {fieldCategory === 'database' && <Check className="w-3.5 h-3.5 text-[#185ABD] shrink-0" />}
            </button>
            <button
              type="button"
              onClick={() => {
                setFieldCategory('address');
              }}
              className={`p-2 rounded-lg border flex items-center justify-between transition cursor-pointer text-left ${
                fieldCategory === 'address'
                  ? 'border-[#185ABD] bg-blue-50/80 text-[#185ABD] font-semibold ring-1 ring-[#185ABD]/20'
                  : 'border-slate-200 hover:bg-slate-50 text-slate-700'
              }`}
            >
              <div className="flex items-center gap-1.5">
                <Contact className="w-3.5 h-3.5 text-[#185ABD]" />
                <span>Address Fields ({addressFields.length})</span>
              </div>
              {fieldCategory === 'address' && <Check className="w-3.5 h-3.5 text-[#185ABD] shrink-0" />}
            </button>
          </div>

          {/* Fields List */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-[11px] font-semibold text-slate-600">
                Available Merge Fields:
              </label>
              {recipientColumns && recipientColumns.length > 0 && (
                <span className="text-[10px] text-blue-600 font-medium">Customized List</span>
              )}
            </div>
            <div className="h-48 border border-slate-300 dark:border-slate-700 rounded bg-white dark:bg-[#2A2A2A] text-slate-800 dark:text-slate-100 overflow-y-auto divide-y divide-slate-100">
              {activeFields.length === 0 ? (
                <div className="p-8 text-center text-slate-400">
                  <p className="font-semibold text-slate-600">No Fields Defined Yet</p>
                  <p className="text-[10px] text-slate-400 mt-1">
                    Open Recipient Editor to customize and add columns.
                  </p>
                </div>
              ) : (
                activeFields.map((field) => {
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
                })
              )}
            </div>
            <p className="text-[10px] text-slate-500 mt-1 italic">
              Double-click any field to insert it immediately into your document at the cursor.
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
              disabled={!currentSelected}
              className="px-4 py-1.5 bg-[#185ABD] hover:bg-[#114A9B] disabled:opacity-40 text-white rounded text-xs font-medium transition cursor-pointer shadow-2xs"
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
