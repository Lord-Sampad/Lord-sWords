import React, { useState, useEffect } from 'react';
import { X, ChevronLeft, ChevronRight, MapPin, Check } from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';

interface AddressBlockDialogProps {
  onInsertText?: (text: string) => void;
}

export const AddressBlockDialog: React.FC<AddressBlockDialogProps> = ({ onInsertText }) => {
  const {
    isAddressBlockDialogOpen,
    setAddressBlockDialogOpen,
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
      setAddressBlockDialogOpen(false);
    }
  };

  const [nameFormat, setNameFormat] = useState<'formal' | 'firstLast' | 'first' | 'initialLast'>('formal');
  const [includeCompany, setIncludeCompany] = useState(true);
  const [includePostal, setIncludePostal] = useState(true);
  const [countryRule, setCountryRule] = useState<'always' | 'never' | 'different'>('always');
  const [formatCountry, setFormatCountry] = useState(true);
  const [previewIndex, setPreviewIndex] = useState(currentRecipientIndex || 0);

  useEffect(() => {
    if (isAddressBlockDialogOpen) {
      setPreviewIndex(currentRecipientIndex || 0);
    }
  }, [isAddressBlockDialogOpen, currentRecipientIndex]);

  if (!isAddressBlockDialogOpen) return null;

  const hasRecipients = recipients && recipients.length > 0;
  const validIndex = hasRecipients ? Math.min(Math.max(0, previewIndex), recipients.length - 1) : 0;
  const rec = hasRecipients ? recipients[validIndex] : null;

  // Compute formatted recipient name
  const formattedName = (() => {
    if (!rec) return '';
    switch (nameFormat) {
      case 'formal':
        return `${rec.title ? rec.title + ' ' : ''}${rec.firstName || ''} ${rec.lastName || ''}`.trim();
      case 'firstLast':
        return `${rec.firstName || ''} ${rec.lastName || ''}`.trim();
      case 'first':
        return rec.firstName || '';
      case 'initialLast':
        return `${rec.firstName ? rec.firstName[0] + '. ' : ''}${rec.lastName || ''}`.trim();
    }
  })();

  const handleInsert = () => {
    if (onInsertText) {
      onInsertText('«AddressBlock»');
    }
    handleClose();
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-[1px] flex items-center justify-center z-50 p-4">
      <div className="bg-[#FAF9F8] border border-slate-300 rounded-lg shadow-2xl w-full max-w-xl flex flex-col font-sans animate-in fade-in zoom-in-95 duration-100 overflow-hidden">
        {/* Title Bar */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-dialog-header-bg text-dialog-header-text border-b border-dialog-border select-none">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-brand-primary shrink-0" />
            <h3 className="text-xs font-semibold tracking-wide text-dialog-header-text">Insert Address Block</h3>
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

        {/* Dialog Body */}
        <div className="p-4 space-y-3.5 text-xs text-slate-700">
          {/* Format Options */}
          <fieldset className="border border-slate-200 rounded p-3 bg-white space-y-2.5">
            <legend className="px-1 font-semibold text-slate-800 text-[11px]">
              Specify address elements
            </legend>

            {/* Recipient's name format */}
            <div className="space-y-1">
              <span className="font-medium text-slate-700 block">Insert recipient's name in this format:</span>
              <div className="grid grid-cols-2 gap-1.5 pl-1">
                {[
                  { id: 'formal', label: 'Dr. Joshua Randall Jr.' },
                  { id: 'firstLast', label: 'Joshua Randall' },
                  { id: 'first', label: 'Joshua' },
                  { id: 'initialLast', label: 'J. Randall' },
                ].map((item) => {
                  const isSelected = nameFormat === item.id;
                  return (
                    <label
                      key={item.id}
                      onClick={() => setNameFormat(item.id as any)}
                      className={`flex items-center justify-between p-1.5 rounded-md border text-xs transition cursor-pointer ${
                        isSelected
                          ? 'border-[#185ABD] bg-blue-50/80 text-[#185ABD] font-semibold ring-1 ring-[#185ABD]/20'
                          : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="nameFormat"
                          checked={isSelected}
                          onChange={() => setNameFormat(item.id as any)}
                          className="accent-[#185ABD]"
                        />
                        <span>{item.label}</span>
                      </div>
                      {isSelected && <Check className="w-3.5 h-3.5 text-[#185ABD]" />}
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-slate-100 pt-2 space-y-2">
              {/* Insert company name */}
              <label className="flex items-center gap-2 cursor-pointer text-slate-600">
                <input
                  type="checkbox"
                  checked={includeCompany}
                  onChange={(e) => setIncludeCompany(e.target.checked)}
                  className="accent-[#185ABD] rounded"
                />
                <span>Insert company name</span>
              </label>

              {/* Insert postal address */}
              <div className="space-y-1.5">
                <label className="flex items-center gap-2 cursor-pointer text-slate-600">
                  <input
                    type="checkbox"
                    checked={includePostal}
                    onChange={(e) => setIncludePostal(e.target.checked)}
                    className="accent-[#185ABD] rounded"
                  />
                  <span>Insert postal address</span>
                </label>

                {includePostal && (
                  <div className="ml-5 space-y-1 text-slate-600">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="countryRule"
                        checked={countryRule === 'never'}
                        onChange={() => setCountryRule('never')}
                        className="accent-[#185ABD]"
                      />
                      <span>Never include the country/region in the address</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="countryRule"
                        checked={countryRule === 'always'}
                        onChange={() => setCountryRule('always')}
                        className="accent-[#185ABD]"
                      />
                      <span>Always include the country/region in the address</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="countryRule"
                        checked={countryRule === 'different'}
                        onChange={() => setCountryRule('different')}
                        className="accent-[#185ABD]"
                      />
                      <span>Only include the country/region if different from United States</span>
                    </label>
                  </div>
                )}
              </div>

              {/* Destination country formatting */}
              <div>
                <label className="flex items-center gap-2 cursor-pointer text-slate-600">
                  <input
                    type="checkbox"
                    checked={formatCountry}
                    onChange={(e) => setFormatCountry(e.target.checked)}
                    className="accent-[#185ABD] rounded"
                  />
                  <span>Format address according to the destination country/region</span>
                </label>
              </div>
            </div>
          </fieldset>

          {/* Preview Section */}
          <fieldset className="border border-slate-200 rounded p-3 bg-white">
            <div className="flex items-center justify-between mb-2">
              <legend className="px-1 text-[11px] font-semibold text-slate-600">Preview</legend>
              {hasRecipients ? (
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
              ) : (
                <span className="text-[10px] text-slate-400 font-mono">0 of 0 recipients</span>
              )}
            </div>

            <div className="bg-[#FAF9F8] border border-slate-200 rounded p-3 font-sans text-xs leading-relaxed text-slate-800 min-h-[90px] flex flex-col justify-center">
              {rec ? (
                <>
                  <div className="font-semibold">{formattedName}</div>
                  {includeCompany && rec.company && <div className="text-slate-600">{rec.company}</div>}
                  {includePostal && (
                    <>
                      {rec.address1 && <div>{rec.address1}</div>}
                      {(rec.city || rec.state || rec.zipCode) && (
                        <div>
                          {rec.city || ''}{rec.city && rec.state ? ', ' : ''}{rec.state || ''} {rec.zipCode || ''}
                        </div>
                      )}
                      {countryRule !== 'never' && (countryRule === 'always' || rec.country !== 'United States') && rec.country && (
                        <div className="text-slate-600 uppercase text-[11px] tracking-wide mt-0.5">
                          {rec.country}
                        </div>
                      )}
                    </>
                  )}
                </>
              ) : (
                <div className="text-slate-400 italic text-center py-2">
                  No recipient list loaded. (Address block placeholder &laquo;AddressBlock&raquo; will be inserted into the document).
                </div>
              )}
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
