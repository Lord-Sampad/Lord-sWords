import React, { useRef, useMemo } from 'react';
import { ChevronDown, Check, FileSpreadsheet } from 'lucide-react';
import { useDocumentStore } from '../../../store/documentStore';
import {
  EnvelopesRibbonIcon,
  LabelsRibbonIcon,
  StartMailMergeRibbonIcon,
  SelectRecipientsRibbonIcon,
  EditRecipientListRibbonIcon,
  HighlightMergeFieldsRibbonIcon,
  AddressBlockRibbonIcon,
  GreetingLineRibbonIcon,
  InsertMergeFieldRibbonIcon,
  RulesRibbonIcon,
  MatchFieldsRibbonIcon,
  UpdateLabelsRibbonIcon,
  PreviewResultsRibbonIcon,
  FindRecipientRibbonIcon,
  CheckErrorsRibbonIcon,
  FinishMergeRibbonIcon,
} from '../../icons';
import { MailMergeType } from '../../../types/document';

export interface MailingsTabProps {
  activeMenu: string | null;
  toggleMenu: (menu: string) => void;
  closeAllMenus: () => void;
  onInsertMergeField: (fieldName: string) => void;
}

export const MailingsTab: React.FC<MailingsTabProps> = React.memo(({
  activeMenu,
  toggleMenu,
  closeAllMenus,
  onInsertMergeField,
}) => {
  const {
    mailMergeType,
    setMailMergeType,
    recipients,
    setRecipients,
    currentRecipientIndex,
    setCurrentRecipientIndex,
    nextRecipient,
    prevRecipient,
    firstRecipient,
    lastRecipient,
    isPreviewResultsActive,
    togglePreviewResults,
    isMergeFieldHighlighted,
    toggleMergeFieldHighlight,
    setEnvelopesLabelsOpen,
    setRecipientListOpen,
    setAddressBlockDialogOpen,
    setGreetingLineDialogOpen,
    setInsertMergeFieldDialogOpen,
    setMatchFieldsDialogOpen,
    setFindRecipientDialogOpen,
    setCheckErrorsDialogOpen,
    setFinishMergeDialogOpen,
  } = useDocumentStore();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const hasRecipients = Boolean(recipients && recipients.length > 0);

  // Quick merge fields available for direct insertion
  const standardFields = [
    { id: 'FirstName', label: 'First Name', placeholder: '«FirstName»' },
    { id: 'LastName', label: 'Last Name', placeholder: '«LastName»' },
    { id: 'Company', label: 'Company Name', placeholder: '«Company»' },
    { id: 'Address1', label: 'Address Line 1', placeholder: '«Address1»' },
    { id: 'City', label: 'City', placeholder: '«City»' },
    { id: 'State', label: 'State', placeholder: '«State»' },
    { id: 'ZipCode', label: 'ZIP Code', placeholder: '«ZipCode»' },
    { id: 'Email', label: 'Email Address', placeholder: '«Email»' },
    { id: 'Phone', label: 'Phone Number', placeholder: '«Phone»' },
  ];

  // Dynamic custom columns detected from imported spreadsheet or custom data
  const customMergeFields = useMemo(() => {
    if (!recipients || recipients.length === 0) return [];
    const sample = recipients[0];
    const standardKeys = new Set([
      'id', 'selected', 'title', 'firstName', 'lastName', 'company',
      'address1', 'city', 'state', 'zipCode', 'country', 'email',
      'phone', 'department', 'jobTitle'
    ]);
    return Object.keys(sample)
      .filter((k) => !standardKeys.has(k) && typeof sample[k] !== 'object' && typeof sample[k] !== 'function')
      .map((k) => ({
        id: k,
        label: k.charAt(0).toUpperCase() + k.slice(1).replace(/_/g, ' '),
        placeholder: `«${k}»`,
      }));
  }, [recipients]);

  // Handle CSV Import
  const handleCsvImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (!text) return;

      const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
      if (lines.length < 2) return;

      const headers = lines[0].split(',').map((h) => h.trim().replace(/^["']|["']$/g, ''));
      const newRecipients = lines.slice(1).map((line, idx) => {
        const values = line.split(',').map((v) => v.trim().replace(/^["']|["']$/g, ''));
        const obj: any = { id: `import-${Date.now()}-${idx}`, selected: true };
        headers.forEach((h, i) => {
          const val = values[i] || '';
          const lowerH = h.toLowerCase().replace(/[^a-z]/g, '');
          if (lowerH.includes('first')) obj.firstName = val;
          else if (lowerH.includes('last')) obj.lastName = val;
          else if (lowerH.includes('comp')) obj.company = val;
          else if (lowerH.includes('addr')) obj.address1 = val;
          else if (lowerH.includes('city')) obj.city = val;
          else if (lowerH.includes('state')) obj.state = val;
          else if (lowerH.includes('zip') || lowerH.includes('post')) obj.zipCode = val;
          else if (lowerH.includes('mail')) obj.email = val;
          else if (lowerH.includes('phone')) obj.phone = val;
          else if (lowerH.includes('title')) obj.title = val;
        });
        if (!obj.firstName) obj.firstName = values[0] || 'Recipient';
        if (!obj.lastName) obj.lastName = values[1] || '';
        return obj;
      });

      if (newRecipients.length > 0) {
        setRecipients(newRecipients);
        setCurrentRecipientIndex(0);
        closeAllMenus();
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="flex items-center gap-1.5 h-full">
      {/* Hidden File Input for CSV / List Import */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv,.txt,.json"
        className="hidden"
        onChange={handleCsvImport}
      />

      {/* ================= GROUP 1: CREATE ================= */}
      <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] pr-2.5 shrink-0">
        <div className="flex items-center gap-1 h-[68px]">
          {/* Envelopes */}
          <button
            onClick={() => setEnvelopesLabelsOpen(true, 'envelopes')}
            className="flex flex-col items-center justify-center p-1.5 min-w-[54px] h-[64px] rounded hover:bg-slate-200 text-slate-700 transition cursor-pointer select-none group"
            title="Envelopes: Create and print envelopes"
          >
            <EnvelopesRibbonIcon />
            <span className="text-[10px] mt-1 font-medium leading-tight">Envelopes</span>
          </button>

          {/* Labels */}
          <button
            onClick={() => setEnvelopesLabelsOpen(true, 'labels')}
            className="flex flex-col items-center justify-center p-1.5 min-w-[50px] h-[64px] rounded hover:bg-slate-200 text-slate-700 transition cursor-pointer select-none group"
            title="Labels: Create and print sheets of mailing labels or name badges"
          >
            <LabelsRibbonIcon />
            <span className="text-[10px] mt-1 font-medium leading-tight">Labels</span>
          </button>
        </div>
        <span className="text-[10px] text-slate-400 font-medium select-none mt-auto">Create</span>
      </div>

      {/* ================= GROUP 2: START MAIL MERGE ================= */}
      <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] pr-2.5 shrink-0">
        <div className="flex items-center gap-1 h-[68px]">
          {/* Start Mail Merge Dropdown */}
          <div className="relative">
            <button
              onClick={() => toggleMenu('startMailMerge')}
              className={`flex flex-col items-center justify-center p-1.5 min-w-[62px] h-[64px] rounded transition cursor-pointer select-none ${
                activeMenu === 'startMailMerge' ? 'bg-[#D2D0CE] text-[#185ABD]' : 'hover:bg-slate-200 text-slate-700'
              }`}
              title="Start Mail Merge: Create a form letter, email, envelopes, or labels to send to multiple people"
            >
              <StartMailMergeRibbonIcon />
              <div className="flex items-center gap-0.5 mt-1">
                <span className="text-[10px] font-medium leading-tight">Start Mail Merge</span>
                <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
              </div>
            </button>

            {activeMenu === 'startMailMerge' && (
              <div className="absolute top-full left-0 mt-1 w-64 bg-white border border-slate-300 rounded shadow-xl z-50 py-1 text-slate-700 text-xs animate-in fade-in zoom-in-95 duration-100">
                <div className="px-3 py-1 font-semibold text-slate-400 text-[10px] uppercase tracking-wider">
                  Select Document Type
                </div>
                {(
                  [
                    { id: 'letters', label: 'Letters' },
                    { id: 'email', label: 'E-mail Messages' },
                    { id: 'envelopes', label: 'Envelopes...' },
                    { id: 'labels', label: 'Labels...' },
                    { id: 'directory', label: 'Directory' },
                    { id: 'normal', label: 'Normal Word Document' },
                  ] as { id: MailMergeType; label: string }[]
                ).map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setMailMergeType(item.id);
                      if (item.id === 'envelopes') setEnvelopesLabelsOpen(true, 'envelopes');
                      else if (item.id === 'labels') setEnvelopesLabelsOpen(true, 'labels');
                      closeAllMenus();
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-slate-100 flex items-center justify-between cursor-pointer"
                  >
                    <span>{item.label}</span>
                    {mailMergeType === item.id && <Check className="w-3.5 h-3.5 text-[#185ABD]" />}
                  </button>
                ))}
                <div className="border-t border-slate-200 my-1" />
                <button
                  onClick={() => {
                    closeAllMenus();
                    setRecipientListOpen(true);
                  }}
                  className="w-full text-left px-3 py-1.5 hover:bg-slate-100 text-[#185ABD] font-medium cursor-pointer"
                >
                  Step-by-Step Mail Merge Wizard...
                </button>
              </div>
            )}
          </div>

          {/* Select Recipients Dropdown */}
          <div className="relative">
            <button
              onClick={() => toggleMenu('selectRecipients')}
              className={`flex flex-col items-center justify-center p-1.5 min-w-[62px] h-[64px] rounded transition cursor-pointer select-none ${
                activeMenu === 'selectRecipients' ? 'bg-[#D2D0CE] text-[#185ABD]' : 'hover:bg-slate-200 text-slate-700'
              }`}
              title="Select Recipients: Choose the list of people you want to send the document to"
            >
              <SelectRecipientsRibbonIcon />
              <div className="flex items-center gap-0.5 mt-1">
                <span className="text-[10px] font-medium leading-tight">Select Recipients</span>
                <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
              </div>
            </button>

            {activeMenu === 'selectRecipients' && (
              <div className="absolute top-full left-0 mt-1 w-64 bg-white border border-slate-300 rounded shadow-xl z-50 py-1 text-slate-700 text-xs animate-in fade-in zoom-in-95 duration-100">
                <button
                  onClick={() => {
                    closeAllMenus();
                    setRecipientListOpen(true);
                  }}
                  className="w-full text-left px-3 py-1.5 hover:bg-slate-100 flex items-center gap-2 cursor-pointer"
                >
                  <span>Type a New List...</span>
                </button>
                <button
                  onClick={() => {
                    closeAllMenus();
                    useDocumentStore.getState().setDataImportModalOpen(true, 'mailmerge');
                  }}
                  className="w-full text-left px-3 py-1.5 hover:bg-emerald-50 text-emerald-800 font-medium flex items-center gap-2 cursor-pointer"
                >
                  <FileSpreadsheet className="w-4 h-4 text-[#107C41]" />
                  <span>Import Spreadsheet (Excel, CSV, ODS)...</span>
                </button>
                <button
                  onClick={() => {
                    closeAllMenus();
                    fileInputRef.current?.click();
                  }}
                  className="w-full text-left px-3 py-1.5 hover:bg-slate-100 flex items-center gap-2 text-slate-500 cursor-pointer"
                >
                  <span className="text-[11px]">Quick Raw CSV Import...</span>
                </button>
                <button
                  onClick={() => {
                    closeAllMenus();
                    setRecipientListOpen(true);
                  }}
                  className="w-full text-left px-3 py-1.5 hover:bg-slate-100 flex items-center gap-2 cursor-pointer"
                >
                  <span>Choose from Outlook Contacts...</span>
                </button>
              </div>
            )}
          </div>

          {/* Edit Recipient List */}
          <button
            onClick={() => hasRecipients && setRecipientListOpen(true)}
            disabled={!hasRecipients}
            className={`flex flex-col items-center justify-center p-1.5 min-w-[62px] h-[64px] rounded select-none transition ${
              hasRecipients
                ? 'hover:bg-slate-200 text-slate-700 cursor-pointer'
                : 'opacity-40 text-slate-400 cursor-not-allowed hover:bg-transparent'
            }`}
            title={
              hasRecipients
                ? 'Edit Recipient List: Make changes to your list of recipients or pick specific recipients to receive the mailing'
                : 'No recipient list found. Use Select Recipients to add recipients.'
            }
          >
            <EditRecipientListRibbonIcon />
            <span className="text-[10px] mt-1 font-medium leading-tight text-center">Edit Recipient List</span>
          </button>
        </div>
        <span className="text-[10px] text-slate-400 font-medium select-none mt-auto">Start Mail Merge</span>
      </div>

      {/* ================= GROUP 3: WRITE & INSERT FIELDS ================= */}
      <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] pr-2.5 shrink-0">
        <div className="flex items-center gap-1.5 h-[68px]">
          {/* Highlight Merge Fields Toggle */}
          <button
            onClick={() => hasRecipients && toggleMergeFieldHighlight()}
            disabled={!hasRecipients}
            className={`flex flex-col items-center justify-center p-1.5 min-w-[54px] h-[64px] rounded select-none transition ${
              !hasRecipients
                ? 'opacity-40 text-slate-400 cursor-not-allowed hover:bg-transparent'
                : isMergeFieldHighlighted
                ? 'bg-[#D2D0CE] text-[#185ABD] border border-[#A19F9D] shadow-2xs cursor-pointer'
                : 'hover:bg-slate-200 text-slate-700 cursor-pointer'
            }`}
            title={
              hasRecipients
                ? 'Highlight Merge Fields: Shade the merge fields in the document so it is easy to see what will be replaced'
                : 'No recipient list found.'
            }
          >
            <HighlightMergeFieldsRibbonIcon active={hasRecipients && isMergeFieldHighlighted} />
            <span className="text-[10px] mt-1 font-medium leading-tight text-center">Highlight Merge Fields</span>
          </button>

          {/* Address Block */}
          <button
            onClick={() => hasRecipients && setAddressBlockDialogOpen(true)}
            disabled={!hasRecipients}
            className={`flex flex-col items-center justify-center p-1.5 min-w-[50px] h-[64px] rounded select-none transition ${
              hasRecipients
                ? 'hover:bg-slate-200 text-slate-700 cursor-pointer'
                : 'opacity-40 text-slate-400 cursor-not-allowed hover:bg-transparent'
            }`}
            title={hasRecipients ? 'Address Block: Add a formal postal address to your document' : 'No recipient list found.'}
          >
            <AddressBlockRibbonIcon />
            <span className="text-[10px] mt-1 font-medium leading-tight text-center">Address Block</span>
          </button>

          {/* Greeting Line */}
          <button
            onClick={() => hasRecipients && setGreetingLineDialogOpen(true)}
            disabled={!hasRecipients}
            className={`flex flex-col items-center justify-center p-1.5 min-w-[50px] h-[64px] rounded select-none transition ${
              hasRecipients
                ? 'hover:bg-slate-200 text-slate-700 cursor-pointer'
                : 'opacity-40 text-slate-400 cursor-not-allowed hover:bg-transparent'
            }`}
            title={hasRecipients ? 'Greeting Line: Add a personalized greeting to your document' : 'No recipient list found.'}
          >
            <GreetingLineRibbonIcon />
            <span className="text-[10px] mt-1 font-medium leading-tight text-center">Greeting Line</span>
          </button>

          {/* Insert Merge Field Dropdown */}
          <div className="relative">
            <button
              onClick={() => hasRecipients && toggleMenu('insertMergeField')}
              disabled={!hasRecipients}
              className={`flex flex-col items-center justify-center p-1.5 min-w-[62px] h-[64px] rounded select-none transition ${
                !hasRecipients
                  ? 'opacity-40 text-slate-400 cursor-not-allowed hover:bg-transparent'
                  : activeMenu === 'insertMergeField'
                  ? 'bg-[#D2D0CE] text-[#185ABD] cursor-pointer'
                  : 'hover:bg-slate-200 text-slate-700 cursor-pointer'
              }`}
              title={
                hasRecipients
                  ? 'Insert Merge Field: Add any field from your recipient list to the document, such as Last Name, Work Phone, or Company'
                  : 'No recipient list found.'
              }
            >
              <InsertMergeFieldRibbonIcon />
              <div className="flex items-center gap-0.5 mt-1">
                <span className="text-[10px] font-medium leading-tight">Insert Merge Field</span>
                <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
              </div>
            </button>

            {hasRecipients && activeMenu === 'insertMergeField' && (
              <div className="absolute top-full left-0 mt-1 w-56 bg-white border border-slate-300 rounded shadow-xl z-50 py-1 text-slate-700 text-xs animate-in fade-in zoom-in-95 duration-100 max-h-72 overflow-y-auto">
                <div className="px-3 py-1 font-semibold text-slate-400 text-[10px] uppercase tracking-wider">
                  Available Merge Fields
                </div>
                {standardFields.map((field) => (
                  <button
                    key={field.id}
                    onClick={() => {
                      onInsertMergeField(field.placeholder);
                      closeAllMenus();
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-slate-100 flex items-center justify-between cursor-pointer font-sans"
                  >
                    <span>{field.label}</span>
                    <span className="text-[10px] text-slate-400 font-mono">{field.placeholder}</span>
                  </button>
                ))}

                {customMergeFields.length > 0 && (
                  <>
                    <div className="px-3 pt-2 pb-0.5 font-semibold text-emerald-600 text-[10px] uppercase tracking-wider border-t border-slate-100 mt-1 flex items-center gap-1">
                      <FileSpreadsheet className="w-3 h-3 text-[#107C41]" />
                      <span>Spreadsheet Fields</span>
                    </div>
                    {customMergeFields.map((field) => (
                      <button
                        key={field.id}
                        onClick={() => {
                          onInsertMergeField(field.placeholder);
                          closeAllMenus();
                        }}
                        className="w-full text-left px-3 py-1.5 hover:bg-emerald-50 flex items-center justify-between cursor-pointer font-sans text-emerald-900"
                      >
                        <span className="font-medium">{field.label}</span>
                        <span className="text-[10px] text-emerald-600 font-mono">{field.placeholder}</span>
                      </button>
                    ))}
                  </>
                )}
                <div className="border-t border-slate-200 my-1" />
                <button
                  onClick={() => {
                    closeAllMenus();
                    setInsertMergeFieldDialogOpen(true);
                  }}
                  className="w-full text-left px-3 py-1.5 hover:bg-slate-100 text-[#185ABD] font-medium cursor-pointer"
                >
                  More Fields...
                </button>
              </div>
            )}
          </div>

          {/* Small Stacked Actions on Right */}
          <div className="flex flex-col justify-between h-[64px] py-0.5 border-l border-slate-200 pl-1.5">
            {/* Rules Dropdown */}
            <div className="relative">
              <button
                onClick={() => hasRecipients && toggleMenu('rulesMenu')}
                disabled={!hasRecipients}
                className={`flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] select-none transition ${
                  hasRecipients
                    ? 'hover:bg-slate-200 text-slate-700 cursor-pointer'
                    : 'opacity-40 text-slate-400 cursor-not-allowed hover:bg-transparent'
                }`}
                title={hasRecipients ? 'Rules: Specify decision-making rules for the mail merge' : 'No recipient list found.'}
              >
                <RulesRibbonIcon />
                <span>Rules</span>
                <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
              </button>

              {hasRecipients && activeMenu === 'rulesMenu' && (
                <div className="absolute top-full left-0 mt-1 w-48 bg-white border border-slate-300 rounded shadow-xl z-50 py-1 text-slate-700 text-xs">
                  {['Ask...', 'Fill-in...', 'If...Then...Else...', 'Merge Record #', 'Next Record', 'Set Bookmark...'].map((rule) => (
                    <button
                      key={rule}
                      onClick={() => {
                        onInsertMergeField(`«${rule.replace(/\W/g, '')}»`);
                        closeAllMenus();
                      }}
                      className="w-full text-left px-3 py-1 hover:bg-slate-100 cursor-pointer"
                    >
                      {rule}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Match Fields */}
            <button
              onClick={() => hasRecipients && setMatchFieldsDialogOpen(true)}
              disabled={!hasRecipients}
              className={`flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] select-none transition ${
                hasRecipients
                  ? 'hover:bg-slate-200 text-slate-700 cursor-pointer'
                  : 'opacity-40 text-slate-400 cursor-not-allowed hover:bg-transparent'
              }`}
              title={hasRecipients ? 'Match Fields: Tells Word the meaning of different fields in your recipient list' : 'No recipient list found.'}
            >
              <MatchFieldsRibbonIcon />
              <span>Match Fields</span>
            </button>

            {/* Update Labels */}
            <button
              onClick={() => {
                if (!hasRecipients || mailMergeType !== 'labels') return;
                useDocumentStore.getState().showMessageBox({ title: 'Mail Merge', message: 'Labels have been updated across the page with current merge fields.', type: 'info' });
              }}
              disabled={!hasRecipients || mailMergeType !== 'labels'}
              className={`flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] select-none transition ${
                hasRecipients && mailMergeType === 'labels'
                  ? 'hover:bg-slate-200 text-slate-700 cursor-pointer'
                  : 'opacity-40 text-slate-400 cursor-not-allowed hover:bg-transparent'
              }`}
              title={
                !hasRecipients
                  ? 'No recipient list found.'
                  : mailMergeType !== 'labels'
                  ? 'Only active when document type is set to Labels'
                  : 'Update Labels: Copy the layout of the first label to all other labels on the page'
              }
            >
              <UpdateLabelsRibbonIcon />
              <span>Update Labels</span>
            </button>
          </div>
        </div>
        <span className="text-[10px] text-slate-400 font-medium select-none mt-auto">Write & Insert Fields</span>
      </div>

      {/* ================= GROUP 4: PREVIEW RESULTS ================= */}
      <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] pr-2.5 shrink-0">
        <div className="flex items-center gap-2 h-[68px]">
          {/* Large Preview Results Toggle Button */}
          <button
            onClick={() => hasRecipients && togglePreviewResults()}
            disabled={!hasRecipients}
            className={`flex flex-col items-center justify-center p-1.5 min-w-[54px] h-[64px] rounded select-none transition ${
              !hasRecipients
                ? 'opacity-40 text-slate-400 cursor-not-allowed hover:bg-transparent'
                : isPreviewResultsActive
                ? 'bg-[#D2D0CE] text-[#185ABD] border border-[#A19F9D] shadow-2xs font-semibold cursor-pointer'
                : 'hover:bg-slate-200 text-slate-700 cursor-pointer'
            }`}
            title={
              hasRecipients
                ? 'Preview Results: Replace merge fields with actual data from your recipient list to see how it looks'
                : 'No recipient list found.'
            }
          >
            <PreviewResultsRibbonIcon active={hasRecipients && isPreviewResultsActive} />
            <span className="text-[10px] mt-1 font-medium leading-tight text-center">Preview Results</span>
          </button>

          {/* Record Navigator controls: |< < [1] > >| */}
          <div className="flex flex-col items-center justify-center gap-1">
            <div className={`flex items-center gap-1 bg-white border border-slate-300 rounded px-1 py-0.5 shadow-2xs ${!hasRecipients ? 'opacity-40' : ''}`}>
              <button
                onClick={firstRecipient}
                disabled={!hasRecipients || currentRecipientIndex === 0}
                className="p-1 hover:bg-slate-100 rounded disabled:opacity-30 disabled:pointer-events-none cursor-pointer text-slate-700"
                title="First Record"
              >
                <span className="text-[10px] font-bold">|◀</span>
              </button>
              <button
                onClick={prevRecipient}
                disabled={!hasRecipients || currentRecipientIndex === 0}
                className="p-1 hover:bg-slate-100 rounded disabled:opacity-30 disabled:pointer-events-none cursor-pointer text-slate-700"
                title="Previous Record"
              >
                <span className="text-[10px] font-bold">◀</span>
              </button>

              <input
                type="number"
                disabled={!hasRecipients}
                min={1}
                max={Math.max(1, recipients.length)}
                value={hasRecipients ? currentRecipientIndex + 1 : ''}
                placeholder={hasRecipients ? '1' : '0'}
                onChange={(e) => {
                  const val = parseInt(e.target.value, 10);
                  if (!isNaN(val)) {
                    setCurrentRecipientIndex(Math.max(0, Math.min(recipients.length - 1, val - 1)));
                  }
                }}
                className="w-10 text-center font-mono text-xs border border-slate-200 rounded py-0.5 focus:outline-none focus:border-[#185ABD] disabled:bg-slate-100 disabled:text-slate-400"
                title="Go to Record"
              />

              <button
                onClick={nextRecipient}
                disabled={!hasRecipients || currentRecipientIndex >= recipients.length - 1}
                className="p-1 hover:bg-slate-100 rounded disabled:opacity-30 disabled:pointer-events-none cursor-pointer text-slate-700"
                title="Next Record"
              >
                <span className="text-[10px] font-bold">▶</span>
              </button>
              <button
                onClick={lastRecipient}
                disabled={!hasRecipients || currentRecipientIndex >= recipients.length - 1}
                className="p-1 hover:bg-slate-100 rounded disabled:opacity-30 disabled:pointer-events-none cursor-pointer text-slate-700"
                title="Last Record"
              >
                <span className="text-[10px] font-bold">▶|</span>
              </button>
            </div>
            <span className="text-[9px] text-slate-500 font-mono">
              {hasRecipients
                ? `${recipients[currentRecipientIndex]?.firstName || 'Record'} ${recipients[currentRecipientIndex]?.lastName || ''} (${currentRecipientIndex + 1} of ${recipients.length})`
                : 'No recipients loaded'}
            </span>
          </div>

          {/* Stacked Actions: Find Recipient & Check for Errors */}
          <div className="flex flex-col justify-between h-[64px] py-1 border-l border-slate-200 pl-1.5">
            <button
              onClick={() => hasRecipients && setFindRecipientDialogOpen(true)}
              disabled={!hasRecipients}
              className={`flex items-center gap-1.5 px-1.5 py-0.5 rounded text-[11px] select-none transition ${
                hasRecipients
                  ? 'hover:bg-slate-200 text-slate-700 cursor-pointer'
                  : 'opacity-40 text-slate-400 cursor-not-allowed hover:bg-transparent'
              }`}
              title={hasRecipients ? 'Find Recipient: Search for a specific recipient' : 'No recipient list found.'}
            >
              <FindRecipientRibbonIcon />
              <span>Find Recipient</span>
            </button>
            <button
              onClick={() => hasRecipients && setCheckErrorsDialogOpen(true)}
              disabled={!hasRecipients}
              className={`flex items-center gap-1.5 px-1.5 py-0.5 rounded text-[11px] select-none transition ${
                hasRecipients
                  ? 'hover:bg-slate-200 text-slate-700 cursor-pointer'
                  : 'opacity-40 text-slate-400 cursor-not-allowed hover:bg-transparent'
              }`}
              title={hasRecipients ? 'Check for Errors: Test and complete the mail merge while reporting any issues' : 'No recipient list found.'}
            >
              <CheckErrorsRibbonIcon />
              <span>Check for Errors</span>
            </button>
          </div>
        </div>
        <span className="text-[10px] text-slate-400 font-medium select-none mt-auto">Preview Results</span>
      </div>

      {/* ================= GROUP 5: FINISH ================= */}
      <div className="flex flex-col items-center justify-between h-full pr-1 shrink-0">
        <div className="flex items-center gap-1 h-[68px]">
          {/* Finish & Merge Split Button */}
          <div className="relative">
            <button
              onClick={() => hasRecipients && toggleMenu('finishMerge')}
              disabled={!hasRecipients}
              className={`flex flex-col items-center justify-center p-1.5 min-w-[62px] h-[64px] rounded select-none transition ${
                !hasRecipients
                  ? 'opacity-40 text-slate-400 cursor-not-allowed hover:bg-transparent'
                  : activeMenu === 'finishMerge'
                  ? 'bg-[#D2D0CE] text-[#185ABD] cursor-pointer'
                  : 'hover:bg-slate-200 text-slate-700 cursor-pointer'
              }`}
              title={
                hasRecipients
                  ? 'Finish & Merge: Complete the mail merge. You can edit individual letters, print them, or send them by email.'
                  : 'No recipient list found.'
              }
            >
              <FinishMergeRibbonIcon />
              <div className="flex items-center gap-0.5 mt-1">
                <span className="text-[10px] font-medium leading-tight">Finish & Merge</span>
                <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
              </div>
            </button>

            {hasRecipients && activeMenu === 'finishMerge' && (
              <div className="absolute top-full right-0 mt-1 w-64 bg-white border border-slate-300 rounded shadow-xl z-50 py-1 text-slate-700 text-xs animate-in fade-in zoom-in-95 duration-100">
                <button
                  onClick={() => {
                    closeAllMenus();
                    setFinishMergeDialogOpen(true, 'edit');
                  }}
                  className="w-full text-left px-3 py-2 hover:bg-slate-100 flex items-center gap-2 cursor-pointer"
                >
                  <div className="w-4 h-4 rounded bg-blue-100 text-[#185ABD] flex items-center justify-center font-bold text-[10px]">
                    1
                  </div>
                  <div>
                    <div className="font-semibold text-slate-800">Edit Individual Documents...</div>
                    <div className="text-[10px] text-slate-400">Generate a combined multi-page document</div>
                  </div>
                </button>
                <button
                  onClick={() => {
                    closeAllMenus();
                    setFinishMergeDialogOpen(true, 'print');
                  }}
                  className="w-full text-left px-3 py-2 hover:bg-slate-100 flex items-center gap-2 cursor-pointer"
                >
                  <div className="w-4 h-4 rounded bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-[10px]">
                    2
                  </div>
                  <div>
                    <div className="font-semibold text-slate-800">Print Documents...</div>
                    <div className="text-[10px] text-slate-400">Send all merged documents to the printer</div>
                  </div>
                </button>
                <button
                  onClick={() => {
                    closeAllMenus();
                    setFinishMergeDialogOpen(true, 'email');
                  }}
                  className="w-full text-left px-3 py-2 hover:bg-slate-100 flex items-center gap-2 cursor-pointer"
                >
                  <div className="w-4 h-4 rounded bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-[10px]">
                    3
                  </div>
                  <div>
                    <div className="font-semibold text-slate-800">Send Email Messages...</div>
                    <div className="text-[10px] text-slate-400">Deliver personalized emails to recipients</div>
                  </div>
                </button>
              </div>
            )}
          </div>
        </div>
        <span className="text-[10px] text-slate-400 font-medium select-none mt-auto">Finish</span>
      </div>
    </div>
  );
});

MailingsTab.displayName = 'MailingsTab';
