import React, { useRef, useMemo } from 'react';
import { ChevronDown, Check, FileSpreadsheet } from 'lucide-react';
import { useDocumentStore } from '../../../store/documentStore';
import { useShallow } from 'zustand/react/shallow';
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
import { MinimalistThemeIcon } from '../../icons/MinimalistThemeIcon';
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
    recipientColumns,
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
    setMailMergeWizardOpen,
    setInsertRuleDialogOpen,
    loadSampleContacts,
    showMessageBox,
    setContent,
    content,
  } = useDocumentStore(
    useShallow((s) => ({
      mailMergeType: s.mailMergeType,
      setMailMergeType: s.setMailMergeType,
      recipients: s.recipients,
      setRecipients: s.setRecipients,
      recipientColumns: s.recipientColumns,
      currentRecipientIndex: s.currentRecipientIndex,
      setCurrentRecipientIndex: s.setCurrentRecipientIndex,
      nextRecipient: s.nextRecipient,
      prevRecipient: s.prevRecipient,
      firstRecipient: s.firstRecipient,
      lastRecipient: s.lastRecipient,
      isPreviewResultsActive: s.isPreviewResultsActive,
      togglePreviewResults: s.togglePreviewResults,
      isMergeFieldHighlighted: s.isMergeFieldHighlighted,
      toggleMergeFieldHighlight: s.toggleMergeFieldHighlight,
      setEnvelopesLabelsOpen: s.setEnvelopesLabelsOpen,
      setRecipientListOpen: s.setRecipientListOpen,
      setAddressBlockDialogOpen: s.setAddressBlockDialogOpen,
      setGreetingLineDialogOpen: s.setGreetingLineDialogOpen,
      setInsertMergeFieldDialogOpen: s.setInsertMergeFieldDialogOpen,
      setMatchFieldsDialogOpen: s.setMatchFieldsDialogOpen,
      setFindRecipientDialogOpen: s.setFindRecipientDialogOpen,
      setCheckErrorsDialogOpen: s.setCheckErrorsDialogOpen,
      setFinishMergeDialogOpen: s.setFinishMergeDialogOpen,
      setMailMergeWizardOpen: s.setMailMergeWizardOpen,
      setInsertRuleDialogOpen: s.setInsertRuleDialogOpen,
      loadSampleContacts: s.loadSampleContacts,
      showMessageBox: s.showMessageBox,
      setContent: s.setContent,
      content: s.content,
    }))
  );

  const fileInputRef = useRef<HTMLInputElement>(null);
  const hasRecipients = Boolean(recipients && recipients.length > 0);

  // Quick merge fields available for direct insertion
  const standardFields = [
    { id: 'Title', label: 'Title (Mr./Ms.)', placeholder: '«Title»' },
    { id: 'FirstName', label: 'First Name', placeholder: '«FirstName»' },
    { id: 'LastName', label: 'Last Name', placeholder: '«LastName»' },
    { id: 'Company', label: 'Company Name', placeholder: '«Company»' },
    { id: 'Address1', label: 'Address Line 1', placeholder: '«Address1»' },
    { id: 'City', label: 'City', placeholder: '«City»' },
    { id: 'State', label: 'State', placeholder: '«State»' },
    { id: 'ZipCode', label: 'ZIP Code', placeholder: '«ZipCode»' },
    { id: 'Email', label: 'Email Address', placeholder: '«Email»' },
    { id: 'Phone', label: 'Phone Number', placeholder: '«Phone»' },
    { id: 'JobTitle', label: 'Job Title', placeholder: '«JobTitle»' },
    { id: 'Department', label: 'Department', placeholder: '«Department»' },
  ];

  // Merge fields detected earlier in the current document canvas
  const documentMergeFields = useMemo(() => {
    if (!content) return [];
    const found = new Set<string>();
    const standardNormalized = new Set([
      'title', 'firstname', 'lastname', 'company', 'address1', 'city', 'state', 'zipcode', 'country', 'email', 'phone', 'department', 'jobtitle'
    ]);
    const r1 = /«([^»]+)»/g;
    let m;
    while ((m = r1.exec(content)) !== null) {
      const f = m[1].trim();
      const norm = f.toLowerCase().replace(/[^a-z0-9]/g, '');
      if (
        !f.startsWith('IF:') && !f.startsWith('ASK:') && !f.startsWith('FILLIN:') &&
        !['NextRecord', 'MergeRecordNumber', 'MergeSequenceNumber', 'AddressBlock', 'GreetingLine'].includes(f) &&
        !standardNormalized.has(norm)
      ) {
        found.add(f);
      }
    }
    const r2 = /data-merge-field="([^"]+)"/g;
    while ((m = r2.exec(content)) !== null) {
      const f = m[1].trim();
      const norm = f.toLowerCase().replace(/[^a-z0-9]/g, '');
      if (
        !['NextRecord', 'MergeRecordNumber', 'MergeSequenceNumber', 'AddressBlock', 'GreetingLine'].includes(f) &&
        !standardNormalized.has(norm)
      ) {
        found.add(f);
      }
    }
    return Array.from(found).map((f) => ({
      id: f,
      label: f.replace(/_/g, ' '),
      placeholder: `«${f}»`,
    }));
  }, [content]);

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

  // Active recipient list fields customized by user
  const activeRecipientListFields: { id: string; label: string; placeholder: string }[] = useMemo(() => {
    if (recipientColumns && recipientColumns.length > 0) {
      return recipientColumns.map((colId: string) => {
        const label = colId
          .replace(/([A-Z])/g, ' $1')
          .replace(/[_\-]+/g, ' ')
          .trim()
          .split(/\s+/)
          .map((w: string) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(' ');
        return {
          id: colId,
          label,
          placeholder: `«${colId}»`,
        };
      });
    }
    return [];
  }, [recipientColumns]);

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

  const handleUpdateLabels = () => {
    if (!hasRecipients || mailMergeType !== 'labels') return;
    const currentHtml = useDocumentStore.getState().content || '';

    const parser = new DOMParser();
    const doc = parser.parseFromString(currentHtml, 'text/html');
    const table = doc.querySelector('table');

    if (table) {
      const cells = Array.from(table.querySelectorAll('td, th'));
      if (cells.length > 0) {
        let firstCellHtml = cells[0].innerHTML;
        firstCellHtml = firstCellHtml
          .replace(/«NextRecord»/g, '')
          .replace(/<span[^>]*data-merge-rule="NextRecord"[^>]*>.*?<\/span>/gi, '')
          .trim();

        if (!firstCellHtml || firstCellHtml === '<p></p>') {
          firstCellHtml = '«FirstName» «LastName»<br/>«Company»<br/>«Address1»<br/>«City», «State» «ZipCode»';
          cells[0].innerHTML = firstCellHtml;
        }

        const nextRecordToken = `<span class="docx-merge-field docx-rule-next" data-merge-rule="NextRecord" style="background-color: rgba(220, 230, 242, 0.75); color: #3b82f6; padding: 1px 4px; border-radius: 2px;">«NextRecord»</span><br/>`;

        for (let i = 1; i < cells.length; i++) {
          cells[i].innerHTML = `${nextRecordToken}${firstCellHtml}`;
        }

        setContent(doc.body.innerHTML, true);
        showMessageBox({
          title: 'Update Labels',
          message: `Replicated label layout to ${cells.length - 1} additional label cells with «NextRecord» rules.`,
          type: 'info',
        });
        return;
      }
    }

    // No existing table: create 3x10 Avery 5160 labels table
    let baseContent = currentHtml.replace(/<p><\/p>/g, '').trim();
    if (!baseContent) {
      baseContent = '«FirstName» «LastName»<br/>«Company»<br/>«Address1»<br/>«City», «State» «ZipCode»';
    }

    const tableRows: string[] = [];
    const nextRecordToken = `<span class="docx-merge-field docx-rule-next" data-merge-rule="NextRecord" style="background-color: rgba(220, 230, 242, 0.75); color: #3b82f6; padding: 1px 4px; border-radius: 2px;">«NextRecord»</span><br/>`;

    for (let r = 0; r < 10; r++) {
      const cells: string[] = [];
      for (let c = 0; c < 3; c++) {
        const isFirst = r === 0 && c === 0;
        const cellContent = isFirst ? baseContent : `${nextRecordToken}${baseContent}`;
        cells.push(`<td style="border: 1px dashed #CBD5E1; padding: 12px; width: 33.3%; height: 80px; font-size: 11px; vertical-align: top;">${cellContent}</td>`);
      }
      tableRows.push(`<tr>${cells.join('')}</tr>`);
    }

    const labelSheetHtml = `<p><strong>Mailing Labels Sheet (Avery 5160):</strong></p><table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">${tableRows.join('')}</table><p></p>`;
    setContent(labelSheetHtml, true);
    showMessageBox({
      title: 'Update Labels',
      message: 'Created a 30-label sheet layout and replicated merge fields across all cells with «NextRecord» rules.',
      type: 'info',
    });
  };

  return (
    <div className="flex items-center gap-1 h-full max-w-full overflow-visible select-none py-0.5">
      {/* Hidden File Input for CSV / List Import */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv,.txt,.json"
        className="hidden"
        onChange={handleCsvImport}
      />

      {/* ================= GROUP 1: CREATE ================= */}
      <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] pr-2 shrink-0">
        <div className="flex flex-col justify-center gap-1 h-[68px] w-[86px]">
          {/* Envelopes */}
          <button
            onClick={() => setEnvelopesLabelsOpen(true, 'envelopes')}
            className="flex items-center gap-1.5 px-1.5 py-1 rounded hover:bg-slate-200 text-slate-700 transition cursor-pointer select-none group w-full text-left"
            title="Envelopes: Create and print envelopes"
          >
            <div className="w-[18px] h-[18px] flex items-center justify-center shrink-0 [&>svg]:w-[18px] [&>svg]:h-[18px]">
              <MinimalistThemeIcon iconId="mail_envelopes" fallback={<EnvelopesRibbonIcon />} />
            </div>
            <span className="text-[11px] font-medium leading-tight">Envelopes</span>
          </button>

          {/* Labels */}
          <button
            onClick={() => setEnvelopesLabelsOpen(true, 'labels')}
            className="flex items-center gap-1.5 px-1.5 py-1 rounded hover:bg-slate-200 text-slate-700 transition cursor-pointer select-none group w-full text-left"
            title="Labels: Create and print sheets of mailing labels or name badges"
          >
            <div className="w-[18px] h-[18px] flex items-center justify-center shrink-0 [&>svg]:w-[18px] [&>svg]:h-[18px]">
              <MinimalistThemeIcon iconId="mail_labels" fallback={<LabelsRibbonIcon />} />
            </div>
            <span className="text-[11px] font-medium leading-tight">Labels</span>
          </button>
        </div>
        <span className="text-[10px] text-slate-400 font-medium select-none mt-auto">Create</span>
      </div>

      {/* ================= GROUP 2: START MAIL MERGE ================= */}
      <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] pr-2 shrink-0">
        <div className="flex items-center gap-1 h-[68px]">
          {/* Start Mail Merge Split Button */}
          <div className="relative flex flex-col items-center min-w-[56px] h-[64px] rounded transition select-none group">
            {/* Primary Action Button: Directly starts the Mail Merge Wizard */}
            <button
              onClick={() => {
                closeAllMenus();
                setMailMergeWizardOpen(true);
              }}
              className="flex flex-col items-center justify-center pt-1 px-1 pb-0.5 w-full hover:bg-slate-200 rounded-t transition cursor-pointer"
              title="Start Mail Merge: Launch the Step-by-Step Mail Merge Wizard"
            >
              <MinimalistThemeIcon iconId="mail_start_merge" fallback={<StartMailMergeRibbonIcon />} />
              <span className="text-[10px] font-medium leading-tight mt-0.5 text-slate-700 text-center">Start Merge</span>
            </button>

            {/* Dropdown Chevron Button: Opens Document Type Menu */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleMenu('startMailMerge');
              }}
              className={`flex items-center justify-center w-full py-0.5 rounded-b hover:bg-slate-200 transition cursor-pointer text-slate-500 hover:text-slate-700 ${
                activeMenu === 'startMailMerge' ? 'bg-[#D2D0CE] text-[#185ABD]' : ''
              }`}
              title="Start Mail Merge Options: Select document type (Letters, Envelopes, Labels, etc.)"
            >
              <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
            </button>

            {activeMenu === 'startMailMerge' && (
              <div className="absolute top-full left-0 mt-1 w-64 bg-white dark:bg-[#252526] border border-slate-300 dark:border-slate-700 rounded shadow-xl z-50 py-1 text-slate-700 dark:text-slate-200 text-xs animate-in fade-in zoom-in-95 duration-100">
                <div className="px-3 py-1 font-semibold text-slate-400 dark:text-slate-400 text-[10px] uppercase tracking-wider">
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
                    className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-700/60 flex items-center justify-between cursor-pointer"
                  >
                    <span>{item.label}</span>
                    {mailMergeType === item.id && <Check className="w-3.5 h-3.5 text-[#185ABD] dark:text-blue-400" />}
                  </button>
                ))}
                <div className="border-t border-slate-200 dark:border-slate-700 my-1" />
                <button
                  onClick={() => {
                    closeAllMenus();
                    setMailMergeWizardOpen(true);
                  }}
                  className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-700/60 text-[#185ABD] dark:text-blue-400 font-medium cursor-pointer"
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
              className={`flex flex-col items-center justify-center p-1 min-w-[56px] h-[64px] rounded transition cursor-pointer select-none ${
                activeMenu === 'selectRecipients' ? 'bg-[#D2D0CE] text-[#185ABD]' : 'hover:bg-slate-200 text-slate-700'
              }`}
              title="Select Recipients: Choose the list of people you want to send the document to"
            >
              <MinimalistThemeIcon iconId="mail_select_recipients" fallback={<SelectRecipientsRibbonIcon />} />
              <div className="flex items-center gap-0.5 mt-0.5">
                <span className="text-[10px] font-medium leading-tight text-center">Recipients</span>
                <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
              </div>
            </button>

            {activeMenu === 'selectRecipients' && (
              <div className="absolute top-full left-0 mt-1 w-64 bg-white dark:bg-[#252526] border border-slate-300 dark:border-slate-700 rounded shadow-xl z-50 py-1 text-slate-700 dark:text-slate-200 text-xs animate-in fade-in zoom-in-95 duration-100">
                <button
                  onClick={() => {
                    closeAllMenus();
                    setRecipientListOpen(true);
                  }}
                  className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-700/60 flex items-center gap-2 cursor-pointer"
                >
                  <span>Type a New List...</span>
                </button>
                <button
                  onClick={() => {
                    closeAllMenus();
                    useDocumentStore.getState().setDataImportModalOpen(true, 'mailmerge');
                  }}
                  className="w-full text-left px-3 py-1.5 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 font-medium flex items-center gap-2 cursor-pointer"
                >
                  <FileSpreadsheet className="w-4 h-4 text-[#107C41]" />
                  <span>Import Spreadsheet (Excel, CSV, ODS)...</span>
                </button>
                <button
                  onClick={() => {
                    closeAllMenus();
                    fileInputRef.current?.click();
                  }}
                  className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-700/60 flex items-center gap-2 text-slate-500 dark:text-slate-400 cursor-pointer"
                >
                  <span className="text-[11px]">Quick Raw CSV Import...</span>
                </button>
                <button
                  onClick={() => {
                    closeAllMenus();
                    loadSampleContacts();
                    showMessageBox({
                      title: 'Outlook Contacts Loaded',
                      message: 'Loaded 8 corporate executive contacts into your Mail Merge recipient list.',
                      type: 'info',
                    });
                  }}
                  className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-700/60 flex items-center gap-2 cursor-pointer"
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
            className={`flex flex-col items-center justify-center p-1 min-w-[56px] h-[64px] rounded select-none transition ${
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
            <MinimalistThemeIcon iconId="mail_edit_recipients" fallback={<EditRecipientListRibbonIcon />} />
            <span className="text-[10px] mt-0.5 font-medium leading-tight text-center">Edit List</span>
          </button>
        </div>
        <span className="text-[10px] text-slate-400 font-medium select-none mt-auto">Start Mail Merge</span>
      </div>

      {/* ================= GROUP 3: WRITE & INSERT FIELDS (COMPACT 3-ROW WORD LAYOUT) ================= */}
      <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] pr-2 shrink-0">
        <div className="flex items-center gap-1.5 h-[68px]">
          {/* Column 1: Compact Stacked (Highlight, Address Block, Greeting Line) */}
          <div className="flex flex-col justify-between h-[64px] py-0.5">
            {/* Highlight Merge Fields Toggle */}
            <button
              onClick={() => hasRecipients && toggleMergeFieldHighlight()}
              disabled={!hasRecipients}
              className={`flex items-center gap-1 px-1.5 py-0.5 rounded select-none transition text-[11px] ${
                !hasRecipients
                  ? 'opacity-40 text-slate-400 cursor-not-allowed hover:bg-transparent'
                  : isMergeFieldHighlighted
                  ? 'bg-[#D2D0CE] text-[#185ABD] border border-[#A19F9D] shadow-2xs font-semibold cursor-pointer'
                  : 'hover:bg-slate-200 text-slate-700 cursor-pointer'
              }`}
              title={
                hasRecipients
                  ? 'Highlight Merge Fields: Shade the merge fields in the document so it is easy to see what will be replaced'
                  : 'No recipient list found.'
              }
            >
              <div className="w-[15px] h-[15px] flex items-center justify-center shrink-0 [&>svg]:w-[15px] [&>svg]:h-[15px]">
                <MinimalistThemeIcon
                  iconId="mail_highlight_fields"
                  active={hasRecipients && isMergeFieldHighlighted}
                  fallback={<HighlightMergeFieldsRibbonIcon active={hasRecipients && isMergeFieldHighlighted} />}
                />
              </div>
              <span className="truncate">Highlight Fields</span>
            </button>

            {/* Address Block */}
            <button
              onClick={() => hasRecipients && setAddressBlockDialogOpen(true)}
              disabled={!hasRecipients}
              className={`flex items-center gap-1 px-1.5 py-0.5 rounded select-none transition text-[11px] ${
                hasRecipients
                  ? 'hover:bg-slate-200 text-slate-700 cursor-pointer'
                  : 'opacity-40 text-slate-400 cursor-not-allowed hover:bg-transparent'
              }`}
              title={hasRecipients ? 'Address Block: Add a formal postal address to your document' : 'No recipient list found.'}
            >
              <div className="w-[15px] h-[15px] flex items-center justify-center shrink-0 [&>svg]:w-[15px] [&>svg]:h-[15px]">
                <MinimalistThemeIcon iconId="mail_address_block" fallback={<AddressBlockRibbonIcon />} />
              </div>
              <span className="truncate">Address Block</span>
            </button>

            {/* Greeting Line */}
            <button
              onClick={() => hasRecipients && setGreetingLineDialogOpen(true)}
              disabled={!hasRecipients}
              className={`flex items-center gap-1 px-1.5 py-0.5 rounded select-none transition text-[11px] ${
                hasRecipients
                  ? 'hover:bg-slate-200 text-slate-700 cursor-pointer'
                  : 'opacity-40 text-slate-400 cursor-not-allowed hover:bg-transparent'
              }`}
              title={hasRecipients ? 'Greeting Line: Add a personalized greeting to your document' : 'No recipient list found.'}
            >
              <div className="w-[15px] h-[15px] flex items-center justify-center shrink-0 [&>svg]:w-[15px] [&>svg]:h-[15px]">
                <MinimalistThemeIcon iconId="mail_greeting_line" fallback={<GreetingLineRibbonIcon />} />
              </div>
              <span className="truncate">Greeting Line</span>
            </button>
          </div>

          {/* Column 2: Large Center Star Button - Insert Merge Field */}
          <div className="relative">
            <button
              onClick={() => toggleMenu('insertMergeField')}
              className={`flex flex-col items-center justify-center p-1 min-w-[56px] h-[64px] rounded select-none transition ${
                activeMenu === 'insertMergeField'
                  ? 'bg-[#D2D0CE] text-[#185ABD] cursor-pointer'
                  : 'hover:bg-slate-200 text-slate-700 cursor-pointer'
              }`}
              title="Insert Merge Field: Add any merge field to your document at the cursor without needing a dialog"
            >
              <MinimalistThemeIcon iconId="mail_insert_field" fallback={<InsertMergeFieldRibbonIcon />} />
              <div className="flex items-center gap-0.5 mt-0.5">
                <span className="text-[10px] font-medium leading-tight text-center">Insert Field</span>
                <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
              </div>
            </button>

            {activeMenu === 'insertMergeField' && (
              <div className="absolute top-full left-0 mt-1 w-60 bg-white dark:bg-[#1E1E1E] border border-slate-300 dark:border-slate-700 rounded shadow-xl z-50 py-1 text-slate-700 dark:text-slate-200 text-xs animate-in fade-in zoom-in-95 duration-100 max-h-80 overflow-y-auto">
                {activeRecipientListFields.length > 0 ? (
                  <>
                    <div className="px-3 py-1 font-semibold text-[#185ABD] dark:text-blue-400 text-[10px] uppercase tracking-wider flex items-center justify-between">
                      <span>Mailing List Fields ({activeRecipientListFields.length})</span>
                      <span className="text-[9px] font-normal normal-case text-slate-400">Click to insert</span>
                    </div>
                    {activeRecipientListFields.map((field: { id: string; label: string; placeholder: string }) => (
                      <button
                        key={field.id}
                        onClick={() => {
                          onInsertMergeField(field.placeholder);
                          closeAllMenus();
                        }}
                        className="w-full text-left px-3 py-1.5 hover:bg-blue-50 dark:hover:bg-blue-950/40 flex items-center justify-between cursor-pointer font-sans"
                      >
                        <span className="font-medium text-slate-800 dark:text-slate-100">{field.label}</span>
                        <span className="text-[10px] text-brand-primary font-mono">{field.placeholder}</span>
                      </button>
                    ))}
                  </>
                ) : (
                  <>
                    <div className="px-3 py-1 font-semibold text-slate-400 dark:text-slate-500 text-[10px] uppercase tracking-wider flex items-center justify-between">
                      <span>Standard Fields</span>
                      <span className="text-[9px] font-normal normal-case text-slate-400">Click to insert</span>
                    </div>
                    {standardFields.map((field) => (
                      <button
                        key={field.id}
                        onClick={() => {
                          onInsertMergeField(field.placeholder);
                          closeAllMenus();
                        }}
                        className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-[#2A2A2A] flex items-center justify-between cursor-pointer font-sans"
                      >
                        <span>{field.label}</span>
                        <span className="text-[10px] text-brand-primary font-mono">{field.placeholder}</span>
                      </button>
                    ))}
                  </>
                )}

                {/* Earlier Fields Detected in Document */}
                {documentMergeFields.length > 0 && (
                  <>
                    <div className="px-3 pt-2 pb-0.5 font-semibold text-blue-600 dark:text-blue-400 text-[10px] uppercase tracking-wider border-t border-slate-200 dark:border-slate-700 mt-1 flex items-center justify-between">
                      <span>Document Fields (Earlier)</span>
                      <span className="text-[9px] font-normal normal-case text-blue-500">{documentMergeFields.length} found</span>
                    </div>
                    {documentMergeFields.map((field) => (
                      <button
                        key={field.id}
                        onClick={() => {
                          onInsertMergeField(field.placeholder);
                          closeAllMenus();
                        }}
                        className="w-full text-left px-3 py-1.5 hover:bg-blue-50 dark:hover:bg-blue-950/40 flex items-center justify-between cursor-pointer font-sans text-blue-900 dark:text-blue-200"
                      >
                        <span className="font-medium">{field.label}</span>
                        <span className="text-[10px] text-blue-600 dark:text-blue-400 font-mono">{field.placeholder}</span>
                      </button>
                    ))}
                  </>
                )}

                {/* Spreadsheet Custom Fields */}
                {customMergeFields.length > 0 && (
                  <>
                    <div className="px-3 pt-2 pb-0.5 font-semibold text-emerald-600 dark:text-emerald-400 text-[10px] uppercase tracking-wider border-t border-slate-200 dark:border-slate-700 mt-1 flex items-center gap-1">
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
                        className="w-full text-left px-3 py-1.5 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 flex items-center justify-between cursor-pointer font-sans text-emerald-900 dark:text-emerald-200"
                      >
                        <span className="font-medium">{field.label}</span>
                        <span className="text-[10px] text-emerald-600 font-mono">{field.placeholder}</span>
                      </button>
                    ))}
                  </>
                )}
                <div className="border-t border-slate-200 dark:border-slate-700 my-1" />
                <button
                  onClick={() => {
                    closeAllMenus();
                    setInsertMergeFieldDialogOpen(true);
                  }}
                  className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-[#2A2A2A] text-brand-primary font-medium cursor-pointer"
                >
                  More Fields...
                </button>
              </div>
            )}
          </div>

          {/* Column 3: Stacked Actions (Rules, Match Fields, Update Labels) */}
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
                <div className="w-[14px] h-[14px] flex items-center justify-center shrink-0 [&>svg]:w-[14px] [&>svg]:h-[14px]">
                  <MinimalistThemeIcon iconId="mail_rules" fallback={<RulesRibbonIcon />} />
                </div>
                <span>Rules</span>
                <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
              </button>

              {hasRecipients && activeMenu === 'rulesMenu' && (
                <div className="absolute top-full left-0 mt-1 w-52 bg-white dark:bg-[#252526] border border-slate-300 dark:border-slate-700 rounded shadow-xl z-50 py-1 text-slate-700 dark:text-slate-200 text-xs animate-in fade-in zoom-in-95 duration-100">
                  <button
                    onClick={() => {
                      closeAllMenus();
                      setInsertRuleDialogOpen(true, 'if');
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-700/60 cursor-pointer font-medium text-slate-800 dark:text-slate-100"
                  >
                    If...Then...Else...
                  </button>
                  <button
                    onClick={() => {
                      closeAllMenus();
                      setInsertRuleDialogOpen(true, 'ask');
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-700/60 cursor-pointer"
                  >
                    Ask...
                  </button>
                  <button
                    onClick={() => {
                      closeAllMenus();
                      setInsertRuleDialogOpen(true, 'fillin');
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-700/60 cursor-pointer"
                  >
                    Fill-in...
                  </button>
                  <div className="border-t border-slate-200 dark:border-slate-700 my-1" />
                  <button
                    onClick={() => {
                      onInsertMergeField('«NextRecord»');
                      closeAllMenus();
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-700/60 cursor-pointer"
                  >
                    Next Record
                  </button>
                  <button
                    onClick={() => {
                      onInsertMergeField('«MergeRecordNumber»');
                      closeAllMenus();
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-700/60 cursor-pointer"
                  >
                    Merge Record #
                  </button>
                  <button
                    onClick={() => {
                      onInsertMergeField('«MergeSequenceNumber»');
                      closeAllMenus();
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-700/60 cursor-pointer"
                  >
                    Merge Sequence #
                  </button>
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
              <div className="w-[14px] h-[14px] flex items-center justify-center shrink-0 [&>svg]:w-[14px] [&>svg]:h-[14px]">
                <MinimalistThemeIcon iconId="mail_match_fields" fallback={<MatchFieldsRibbonIcon />} />
              </div>
              <span>Match Fields</span>
            </button>

            {/* Update Labels */}
            <button
              onClick={handleUpdateLabels}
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
              <div className="w-[14px] h-[14px] flex items-center justify-center shrink-0 [&>svg]:w-[14px] [&>svg]:h-[14px]">
                <MinimalistThemeIcon iconId="mail_update_labels" fallback={<UpdateLabelsRibbonIcon />} />
              </div>
              <span>Update Labels</span>
            </button>
          </div>
        </div>
        <span className="text-[10px] text-slate-400 font-medium select-none mt-auto">Write & Insert Fields</span>
      </div>

      {/* ================= GROUP 4: PREVIEW RESULTS (COMPACT NAVIGATOR) ================= */}
      <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] pr-2 shrink-0">
        <div className="flex items-center gap-1.5 h-[68px]">
          {/* Large Preview Results Toggle Button */}
          <button
            onClick={() => hasRecipients && togglePreviewResults()}
            disabled={!hasRecipients}
            className={`flex flex-col items-center justify-center p-1 min-w-[50px] h-[64px] rounded select-none transition ${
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
            <MinimalistThemeIcon
              iconId="mail_preview_results"
              active={hasRecipients && isPreviewResultsActive}
              fallback={<PreviewResultsRibbonIcon active={hasRecipients && isPreviewResultsActive} />}
            />
            <span className="text-[10px] mt-0.5 font-medium leading-tight text-center">Preview</span>
          </button>

          {/* Record Navigator controls: |< < [1] > >| */}
          <div className="flex flex-col items-center justify-center gap-0.5">
            <div className={`flex items-center gap-0.5 bg-white border border-slate-300 rounded px-1 py-0.5 shadow-2xs ${!hasRecipients ? 'opacity-40' : ''}`}>
              <button
                onClick={firstRecipient}
                disabled={!hasRecipients || currentRecipientIndex === 0}
                className="p-0.5 hover:bg-slate-100 rounded disabled:opacity-30 disabled:pointer-events-none cursor-pointer text-slate-700"
                title="First Record"
              >
                <span className="text-[9px] font-bold">|◀</span>
              </button>
              <button
                onClick={prevRecipient}
                disabled={!hasRecipients || currentRecipientIndex === 0}
                className="p-0.5 hover:bg-slate-100 rounded disabled:opacity-30 disabled:pointer-events-none cursor-pointer text-slate-700"
                title="Previous Record"
              >
                <span className="text-[9px] font-bold">◀</span>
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
                className="w-9 text-center font-mono text-[11px] border border-slate-200 rounded py-0.5 focus:outline-none focus:border-[#185ABD] disabled:bg-slate-100 disabled:text-slate-400"
                title="Go to Record"
              />

              <button
                onClick={nextRecipient}
                disabled={!hasRecipients || currentRecipientIndex >= recipients.length - 1}
                className="p-0.5 hover:bg-slate-100 rounded disabled:opacity-30 disabled:pointer-events-none cursor-pointer text-slate-700"
                title="Next Record"
              >
                <span className="text-[9px] font-bold">▶</span>
              </button>
              <button
                onClick={lastRecipient}
                disabled={!hasRecipients || currentRecipientIndex >= recipients.length - 1}
                className="p-0.5 hover:bg-slate-100 rounded disabled:opacity-30 disabled:pointer-events-none cursor-pointer text-slate-700"
                title="Last Record"
              >
                <span className="text-[9px] font-bold">▶|</span>
              </button>
            </div>
            <span className="text-[9px] text-slate-500 font-mono truncate max-w-[125px] text-center">
              {hasRecipients
                ? `${recipients[currentRecipientIndex]?.firstName || 'Record'} (${currentRecipientIndex + 1}/${recipients.length})`
                : 'No recipients'}
            </span>
          </div>

          {/* Stacked Actions: Find Recipient & Check for Errors */}
          <div className="flex flex-col justify-between h-[64px] py-1 border-l border-slate-200 pl-1.5">
            <button
              onClick={() => hasRecipients && setFindRecipientDialogOpen(true)}
              disabled={!hasRecipients}
              className={`flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] select-none transition ${
                hasRecipients
                  ? 'hover:bg-slate-200 text-slate-700 cursor-pointer'
                  : 'opacity-40 text-slate-400 cursor-not-allowed hover:bg-transparent'
              }`}
              title={hasRecipients ? 'Find Recipient: Search for a specific recipient' : 'No recipient list found.'}
            >
              <div className="w-[14px] h-[14px] flex items-center justify-center shrink-0 [&>svg]:w-[14px] [&>svg]:h-[14px]">
                <MinimalistThemeIcon iconId="mail_find_recipient" fallback={<FindRecipientRibbonIcon />} />
              </div>
              <span>Find Recipient</span>
            </button>
            <button
              onClick={() => hasRecipients && setCheckErrorsDialogOpen(true)}
              disabled={!hasRecipients}
              className={`flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] select-none transition ${
                hasRecipients
                  ? 'hover:bg-slate-200 text-slate-700 cursor-pointer'
                  : 'opacity-40 text-slate-400 cursor-not-allowed hover:bg-transparent'
              }`}
              title={hasRecipients ? 'Check for Errors: Test and complete the mail merge while reporting any issues' : 'No recipient list found.'}
            >
              <div className="w-[14px] h-[14px] flex items-center justify-center shrink-0 [&>svg]:w-[14px] [&>svg]:h-[14px]">
                <MinimalistThemeIcon iconId="mail_check_errors" fallback={<CheckErrorsRibbonIcon />} />
              </div>
              <span>Check Errors</span>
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
              className={`flex flex-col items-center justify-center p-1 min-w-[56px] h-[64px] rounded select-none transition ${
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
              <MinimalistThemeIcon iconId="mail_finish_merge" fallback={<FinishMergeRibbonIcon />} />
              <div className="flex items-center gap-0.5 mt-0.5">
                <span className="text-[10px] font-medium leading-tight text-center">Finish & Merge</span>
                <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
              </div>
            </button>

            {hasRecipients && activeMenu === 'finishMerge' && (
              <div className="absolute top-full right-0 mt-1 w-64 bg-white dark:bg-[#252526] border border-slate-300 dark:border-slate-700 rounded shadow-xl z-50 py-1 text-slate-700 dark:text-slate-200 text-xs animate-in fade-in zoom-in-95 duration-100">
                <button
                  onClick={() => {
                    closeAllMenus();
                    setFinishMergeDialogOpen(true, 'edit');
                  }}
                  className="w-full text-left px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-700/60 flex items-center gap-2 cursor-pointer"
                >
                  <div className="w-4 h-4 rounded bg-blue-100 text-[#185ABD] dark:bg-blue-900/60 dark:text-blue-300 flex items-center justify-center font-bold text-[10px]">
                    1
                  </div>
                  <div>
                    <div className="font-semibold text-slate-800 dark:text-slate-100">Edit Individual Documents...</div>
                    <div className="text-[10px] text-slate-400 dark:text-slate-400">Generate a new document containing all merged copies</div>
                  </div>
                </button>
                <button
                  onClick={() => {
                    closeAllMenus();
                    setFinishMergeDialogOpen(true, 'print');
                  }}
                  className="w-full text-left px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-700/60 flex items-center gap-2 cursor-pointer"
                >
                  <div className="w-4 h-4 rounded bg-emerald-100 text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300 flex items-center justify-center font-bold text-[10px]">
                    2
                  </div>
                  <div>
                    <div className="font-semibold text-slate-800 dark:text-slate-100">Print Documents...</div>
                    <div className="text-[10px] text-slate-400 dark:text-slate-400">Send merged copies directly to printer or PDF</div>
                  </div>
                </button>
                <button
                  onClick={() => {
                    closeAllMenus();
                    setFinishMergeDialogOpen(true, 'email');
                  }}
                  className="w-full text-left px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-700/60 flex items-center gap-2 cursor-pointer"
                >
                  <div className="w-4 h-4 rounded bg-violet-100 text-violet-700 dark:bg-violet-900/60 dark:text-violet-300 flex items-center justify-center font-bold text-[10px]">
                    3
                  </div>
                  <div>
                    <div className="font-semibold text-slate-800 dark:text-slate-100">Send Email Messages...</div>
                    <div className="text-[10px] text-slate-400 dark:text-slate-400">Deliver personalized emails to recipients</div>
                  </div>
                </button>
                <button
                  data-testid="mailings-finish-batch-menu-item"
                  onClick={() => {
                    closeAllMenus();
                    setFinishMergeDialogOpen(true, 'batch');
                  }}
                  className="w-full text-left px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-700/60 flex items-center gap-2 cursor-pointer border-t border-slate-100 dark:border-slate-700/60"
                >
                  <div className="w-4 h-4 rounded bg-amber-100 text-amber-700 dark:bg-amber-900/60 dark:text-amber-300 flex items-center justify-center font-bold text-[10px]">
                    4
                  </div>
                  <div>
                    <div className="font-semibold text-slate-800 dark:text-slate-100">Batch Export (.docx + .pdf)...</div>
                    <div className="text-[10px] text-slate-400 dark:text-slate-400">Export organized folders &amp; email-ready bundles</div>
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
