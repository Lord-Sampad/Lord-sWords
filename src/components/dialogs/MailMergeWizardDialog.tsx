import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Mail,
  FileText,
  Tag,
  BookOpen,
  FolderOpen,
  Users,
  ChevronRight,
  ChevronLeft,
  Check,
  FileSpreadsheet,
  Printer,
  Sparkles,
  MapPin,
  MessageSquareQuote,
  Eye,
  Plus,
  SlidersHorizontal,
  Search,
  ShieldCheck,
  GitBranch,
  Send,
  Upload,
  Award,
  Filter,
} from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';
import { MailMergeType } from '../../types/document';

export interface MailMergeWizardDialogProps {
  onInsertMergeField?: (field: string) => void;
}

const STARTING_TEMPLATES = [
  {
    id: 'formal-letter',
    title: 'Formal Business Letter',
    desc: 'Includes AddressBlock, GreetingLine, body confirmation, and executive sign-off',
    html: `<p>«AddressBlock»</p><p><br></p><p>«GreetingLine»</p><p><br></p><p>Thank you for your valued partnership with our organization. We are writing to formally confirm our upcoming strategic review meeting scheduled for next month. Please review the enclosed agenda items and confirm availability with our executive office at your earliest convenience.</p><p><br></p><p>Sincerely,</p><p>Executive Director<br>Acme Global Enterprises</p>`,
  },
  {
    id: 'executive-notice',
    title: 'Official Executive Notice',
    desc: 'Formal corporate notice addressed to account contacts and regional branches',
    html: `<p><strong>CONFIDENTIAL &amp; OFFICIAL NOTICE</strong></p><p><br></p><p>Dear «Title» «LastName»,</p><p><br></p><p>This communication is to confirm that the operational review for <strong>«Company»</strong> has been successfully registered. Our team in <strong>«City»</strong>, <strong>«State»</strong> will coordinate with your representative to finalize the transition.</p><p><br></p><p>Best regards,<br>Operations Department</p>`,
  },
  {
    id: 'commercial-proposal',
    title: 'Commercial Proposal',
    desc: 'Personalized commercial offer letter with client details and date',
    html: `<p>Date: ${new Date().toLocaleDateString()}</p><p><br></p><p>Attn: «FirstName» «LastName»<br>«Company»<br>«Address1»<br>«City», «State» «ZipCode»</p><p><br></p><p>Dear «FirstName»,</p><p><br></p><p>We are delighted to submit our commercial proposal tailored specifically to the requirements of «Company». As discussed, our comprehensive suite offers significant operational efficiency and cost advantages.</p><p><br></p><p>Warm regards,<br>Business Development Team</p>`,
  },
  {
    id: 'appreciation-certificate',
    title: 'Commendation & Award Letter',
    desc: 'Recognition and award announcement highlighting achievement',
    html: `<p style="text-align: center;"><span style="font-size: 20px; font-weight: bold; color: #185ABD;">CERTIFICATE OF COMMENDATION</span></p><p style="text-align: center;"><br></p><p style="text-align: center;">Presented with highest honors to</p><p style="text-align: center;"><span style="font-size: 18px; font-weight: bold;">«FirstName» «LastName»</span></p><p style="text-align: center;"><br></p><p style="text-align: center;">in recognition of exceptional leadership and invaluable contributions to</p><p style="text-align: center;"><span style="font-size: 16px; font-weight: bold;">«Company»</span></p>`,
  },
];

export const MailMergeWizardDialog: React.FC<MailMergeWizardDialogProps> = ({ onInsertMergeField }) => {
  const {
    isMailMergeWizardOpen,
    setMailMergeWizardOpen,
    mailMergeType,
    setMailMergeType,
    recipients,
    setRecipients,
    currentRecipientIndex,
    setCurrentRecipientIndex,
    nextRecipient,
    prevRecipient,
    isPreviewResultsActive,
    togglePreviewResults,
    setRecipientListOpen,
    openRecipientEditorFromWizard,
    openDialogFromWizard,
    savedMailMergeWizardState,
    clearSavedWizardState,
    setAddressBlockDialogOpen,
    setGreetingLineDialogOpen,
    setInsertMergeFieldDialogOpen,
    setFinishMergeDialogOpen,
    setEnvelopesLabelsOpen,
    setDataImportModalOpen,
    loadSampleContacts,
    recipientColumns,
    content,
    setContent,
  } = useDocumentStore();

  const [wizardStep, setWizardStep] = useState<number>(1);
  const [startingDocType, setStartingDocType] = useState<'current' | 'template' | 'existing'>('current');
  const [recipientSource, setRecipientSource] = useState<'existing' | 'outlook' | 'type'>('existing');
  const [lastInsertedField, setLastInsertedField] = useState<string | null>(null);
  const [jumpIndex, setJumpIndex] = useState<string>('');
  const [templateNotification, setTemplateNotification] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isMailMergeWizardOpen) {
      if (savedMailMergeWizardState) {
        setWizardStep(savedMailMergeWizardState.step);
        setStartingDocType(savedMailMergeWizardState.startingDocType);
        setRecipientSource(savedMailMergeWizardState.recipientSource);
      } else {
        setWizardStep(1);
      }
    }
  }, [isMailMergeWizardOpen, savedMailMergeWizardState]);

  // Merge fields detected earlier in document canvas
  const documentMergeFields = React.useMemo(() => {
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
    return Array.from(found);
  }, [content]);

  // Dynamic quick insert fields reflecting customized columns or actual recipient data
  const quickInsertFields = React.useMemo(() => {
    if (recipientColumns && recipientColumns.length > 0) {
      return recipientColumns.map((colId) => {
        const label = colId
          .replace(/([A-Z])/g, ' $1')
          .replace(/[_\-]+/g, ' ')
          .trim()
          .split(/\s+/)
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(' ');
        return { id: colId, label, placeholder: `«${colId}»` };
      });
    }

    if (recipients && recipients.length > 0) {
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
      }));
    }

    if (documentMergeFields.length > 0) {
      return documentMergeFields.map((f) => ({
        id: f,
        label: f.replace(/_/g, ' '),
        placeholder: `«${f}»`,
      }));
    }

    return [
      { id: 'FirstName', label: 'First Name', placeholder: '«FirstName»' },
      { id: 'LastName', label: 'Last Name', placeholder: '«LastName»' },
      { id: 'Email', label: 'Email', placeholder: '«Email»' },
      { id: 'Company', label: 'Company', placeholder: '«Company»' },
      { id: 'Address1', label: 'Address', placeholder: '«Address1»' },
      { id: 'City', label: 'City', placeholder: '«City»' },
      { id: 'State', label: 'State', placeholder: '«State»' },
      { id: 'ZipCode', label: 'ZIP', placeholder: '«ZipCode»' },
      { id: 'Phone', label: 'Phone', placeholder: '«Phone»' },
    ];
  }, [recipientColumns, recipients, documentMergeFields]);

  if (!isMailMergeWizardOpen) return null;

  const handleCloseWizard = () => {
    clearSavedWizardState();
    setMailMergeWizardOpen(false);
  };

  const handleOpenDialog = (
    dialog:
      | 'recipients'
      | 'dataImport'
      | 'addressBlock'
      | 'greetingLine'
      | 'insertMergeField'
      | 'envelopesLabels'
      | 'finishMerge'
      | 'matchFields'
      | 'findRecipient'
      | 'checkErrors'
      | 'insertRule',
    extraParam?: any
  ) => {
    openDialogFromWizard(
      dialog,
      {
        step: wizardStep,
        startingDocType,
        recipientSource,
      },
      extraParam
    );
  };

  const handleApplyTemplate = (templateHtml: string, title: string) => {
    setContent(templateHtml);
    setTemplateNotification(`Applied "${title}" template with merge fields into document.`);
    setTimeout(() => setTemplateNotification(null), 3500);
  };

  const handleLoadExistingFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const text = evt.target?.result as string;
      if (text) {
        const html = text.includes('<p>')
          ? text
          : text
              .split('\n')
              .map((line) => `<p>${line.trim() || '<br>'}</p>`)
              .join('');
        setContent(html);
        setTemplateNotification(`Loaded document "${file.name}" into editor canvas.`);
        setTimeout(() => setTemplateNotification(null), 3500);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleToggleExcludeCurrent = () => {
    if (!recipients || recipients.length === 0) return;
    const updated = recipients.map((r, i) => {
      if (i === currentRecipientIndex) {
        return { ...r, selected: r.selected === false ? true : false };
      }
      return r;
    });
    setRecipients(updated);
  };

  const handleJumpToRecord = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const num = parseInt(jumpIndex, 10);
    if (!isNaN(num) && num >= 1 && num <= recipients.length) {
      setCurrentRecipientIndex(num - 1);
      setJumpIndex('');
    }
  };

  const handleDirectInsert = (fieldPlaceholder: string) => {
    if (onInsertMergeField) {
      onInsertMergeField(fieldPlaceholder);
    }
    setLastInsertedField(fieldPlaceholder);
    setTimeout(() => setLastInsertedField(null), 2500);
  };

  const currentRec = recipients[currentRecipientIndex] || recipients[0];
  const hasRecipients = recipients && recipients.length > 0;

  // Load realistic sample contacts
  const handleLoadSampleContacts = () => {
    loadSampleContacts();
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-[1px] flex items-center justify-center z-50 p-4 select-none">
      <div className="bg-[#FAF9F8] border border-slate-300 rounded-lg shadow-2xl w-full max-w-2xl flex flex-col font-sans animate-in fade-in zoom-in-95 duration-150 overflow-hidden text-xs max-h-[90vh]">
        {/* Title Bar */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-dialog-header-bg text-dialog-header-text border-b border-dialog-border select-none">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-brand-primary shrink-0" />
            <h3 className="text-xs font-semibold tracking-wide text-dialog-header-text">
              Step-by-Step Mail Merge Wizard (Step {wizardStep} of 6)
            </h3>
          </div>
          <button
            onClick={handleCloseWizard}
            className="w-7 h-7 flex items-center justify-center rounded text-dialog-text-muted hover:text-dialog-text hover:bg-black/5 dark:hover:bg-white/10 transition cursor-pointer"
            title="Close Wizard"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Step Progress Tracker */}
        <div className="bg-slate-100 border-b border-slate-200 px-4 py-2 flex items-center justify-between text-[11px]">
          {[
            { num: 1, label: 'Doc Type' },
            { num: 2, label: 'Starting Doc' },
            { num: 3, label: 'Recipients' },
            { num: 4, label: 'Write Letter' },
            { num: 5, label: 'Preview' },
            { num: 6, label: 'Complete' },
          ].map((s) => {
            const isCurrent = wizardStep === s.num;
            const isDone = wizardStep > s.num;
            return (
              <button
                key={s.num}
                type="button"
                onClick={() => setWizardStep(s.num)}
                className={`flex items-center gap-1.5 px-2 py-1 rounded transition cursor-pointer ${
                  isCurrent
                    ? 'bg-brand-primary text-white font-semibold shadow-xs'
                    : isDone
                    ? 'text-brand-primary hover:bg-blue-50 font-medium'
                    : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-bold ${
                    isCurrent
                      ? 'bg-white text-brand-primary'
                      : isDone
                      ? 'bg-brand-primary/10 text-brand-primary'
                      : 'bg-slate-200 text-slate-500'
                  }`}
                >
                  {isDone ? '✓' : s.num}
                </div>
                <span>{s.label}</span>
              </button>
            );
          })}
        </div>

        {/* Wizard Step Body */}
        <div className="p-5 flex-1 overflow-y-auto space-y-4 text-slate-700 text-xs">
          {/* STEP 1: SELECT DOCUMENT TYPE */}
          {wizardStep === 1 && (
            <div className="space-y-3">
              <h4 className="font-semibold text-sm text-slate-800">Select Document Type</h4>
              <p className="text-slate-600">What type of document are you working on?</p>

              <div className="space-y-2 pt-1">
                {[
                  { id: 'letters', label: 'Letters', icon: FileText, desc: 'Send letters to a group of people. You can personalize the letter that each person receives.' },
                  { id: 'email', label: 'E-mail messages', icon: Mail, desc: 'Send email messages to a group of people. You can personalize the email message for each person.' },
                  { id: 'envelopes', label: 'Envelopes', icon: Tag, desc: 'Print addressed envelopes for a group mailing.' },
                  { id: 'labels', label: 'Labels', icon: Tag, desc: 'Print sheets of address labels or name badges for a mailing list.' },
                  { id: 'directory', label: 'Directory', icon: BookOpen, desc: 'Create a single document that contains a catalog, inventory, or printed address list.' },
                ].map((item) => {
                  const isSelected = mailMergeType === item.id;
                  const Icon = item.icon;
                  return (
                    <label
                      key={item.id}
                      onClick={() => {
                        setMailMergeType(item.id as MailMergeType);
                        if (item.id === 'envelopes') handleOpenDialog('envelopesLabels', 'envelopes');
                        if (item.id === 'labels') handleOpenDialog('envelopesLabels', 'labels');
                      }}
                      className={`flex items-start gap-3 p-3 rounded-lg border transition cursor-pointer ${
                        isSelected
                          ? 'border-[#185ABD] bg-blue-50/80 ring-1 ring-[#185ABD]/20'
                          : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="wizardDocType"
                        checked={isSelected}
                        onChange={() => setMailMergeType(item.id as MailMergeType)}
                        className="accent-[#185ABD] mt-1"
                      />
                      <div className="flex-1">
                        <div className="flex items-center gap-1.5 font-semibold text-slate-800">
                          <Icon className="w-4 h-4 text-brand-primary" />
                          <span>{item.label}</span>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5">{item.desc}</p>
                      </div>
                      {isSelected && <Check className="w-4 h-4 text-[#185ABD] shrink-0 mt-0.5" />}
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 2: SELECT STARTING DOCUMENT */}
          {wizardStep === 2 && (
            <div className="space-y-3">
              <h4 className="font-semibold text-sm text-slate-800">Select Starting Document</h4>
              <p className="text-slate-600">How do you want to set up your {mailMergeType}?</p>

              {templateNotification && (
                <div className="p-2.5 bg-emerald-50 border border-emerald-300 rounded text-emerald-800 text-xs font-medium flex items-center gap-2 animate-in fade-in duration-150">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{templateNotification}</span>
                </div>
              )}

              <div className="space-y-2 pt-1">
                <label
                  onClick={() => setStartingDocType('current')}
                  className={`flex items-start gap-3 p-3 rounded-lg border transition cursor-pointer ${
                    startingDocType === 'current'
                      ? 'border-[#185ABD] bg-blue-50/80 ring-1 ring-[#185ABD]/20'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="wizardStartDoc"
                    checked={startingDocType === 'current'}
                    onChange={() => setStartingDocType('current')}
                    className="accent-[#185ABD] mt-1"
                  />
                  <div className="flex-1">
                    <span className="font-semibold text-slate-800 block">Use the current document</span>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Start from the document currently open in the active editor canvas.
                    </p>
                  </div>
                  {startingDocType === 'current' && <Check className="w-4 h-4 text-[#185ABD] shrink-0 mt-0.5" />}
                </label>

                <div
                  className={`p-3 rounded-lg border transition ${
                    startingDocType === 'template'
                      ? 'border-[#185ABD] bg-blue-50/80 ring-1 ring-[#185ABD]/20'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <label
                    onClick={() => setStartingDocType('template')}
                    className="flex items-start gap-3 cursor-pointer"
                  >
                    <input
                      type="radio"
                      name="wizardStartDoc"
                      checked={startingDocType === 'template'}
                      onChange={() => setStartingDocType('template')}
                      className="accent-[#185ABD] mt-1"
                    />
                    <div className="flex-1">
                      <span className="font-semibold text-slate-800 block">Start from a template</span>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Select from ready-to-use business letters, notices, commercial proposals, or certificates.
                      </p>
                    </div>
                    {startingDocType === 'template' && <Check className="w-4 h-4 text-[#185ABD] shrink-0 mt-0.5" />}
                  </label>

                  {startingDocType === 'template' && (
                    <div className="mt-3 grid grid-cols-2 gap-2 pt-2 border-t border-blue-200/60">
                      {STARTING_TEMPLATES.map((tmpl) => (
                        <div
                          key={tmpl.id}
                          className="p-2.5 bg-white border border-slate-200 rounded-md hover:border-brand-primary flex flex-col justify-between gap-2 shadow-2xs"
                        >
                          <div>
                            <div className="font-semibold text-xs text-slate-800 flex items-center gap-1.5">
                              <Award className="w-3.5 h-3.5 text-brand-primary shrink-0" />
                              <span>{tmpl.title}</span>
                            </div>
                            <p className="text-[10px] text-slate-500 mt-1 leading-tight">{tmpl.desc}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleApplyTemplate(tmpl.html, tmpl.title)}
                            className="w-full py-1 bg-blue-50 hover:bg-[#185ABD] hover:text-white text-[#185ABD] border border-blue-200 rounded text-[11px] font-semibold transition cursor-pointer"
                          >
                            Use This Template
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div
                  className={`p-3 rounded-lg border transition ${
                    startingDocType === 'existing'
                      ? 'border-[#185ABD] bg-blue-50/80 ring-1 ring-[#185ABD]/20'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <label
                    onClick={() => setStartingDocType('existing')}
                    className="flex items-start gap-3 cursor-pointer"
                  >
                    <input
                      type="radio"
                      name="wizardStartDoc"
                      checked={startingDocType === 'existing'}
                      onChange={() => setStartingDocType('existing')}
                      className="accent-[#185ABD] mt-1"
                    />
                    <div className="flex-1">
                      <span className="font-semibold text-slate-800 block">Start from existing document</span>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Open an existing Word document or text file previously saved on disk.
                      </p>
                    </div>
                    {startingDocType === 'existing' && <Check className="w-4 h-4 text-[#185ABD] shrink-0 mt-0.5" />}
                  </label>

                  {startingDocType === 'existing' && (
                    <div className="mt-3 pt-2 border-t border-blue-200/60 flex items-center gap-3">
                      <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleLoadExistingFile}
                        accept=".docx,.html,.htm,.txt,.rtf"
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="px-3.5 py-1.5 bg-brand-primary hover:bg-brand-primary-hover text-white rounded font-medium text-xs flex items-center gap-1.5 shadow-2xs cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>Choose Document File...</span>
                      </button>
                      <span className="text-[11px] text-slate-500">Supports .docx, .html, .txt</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: SELECT RECIPIENTS */}
          {wizardStep === 3 && (
            <div className="space-y-3">
              <h4 className="font-semibold text-sm text-slate-800">Select Recipients</h4>
              <p className="text-slate-600">Choose where to obtain the list of people you want to send to:</p>

              <div className="space-y-2 pt-1">
                <label
                  onClick={() => setRecipientSource('existing')}
                  className={`flex items-start gap-3 p-3 rounded-lg border transition cursor-pointer ${
                    recipientSource === 'existing'
                      ? 'border-[#185ABD] bg-blue-50/80 ring-1 ring-[#185ABD]/20'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="wizardRecSource"
                    checked={recipientSource === 'existing'}
                    onChange={() => setRecipientSource('existing')}
                    className="accent-[#185ABD] mt-1"
                  />
                  <div className="flex-1">
                    <span className="font-semibold text-slate-800 block">Use an existing list / Spreadsheet</span>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Import names and addresses from Excel (.xlsx, .xls), CSV, TSV, or OpenDocument (.ods).
                    </p>
                    {recipientSource === 'existing' && (
                      <div className="mt-2.5 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleOpenDialog('dataImport', 'mailmerge')}
                          className="px-3 py-1.5 bg-[#107C41] hover:bg-[#0c6233] text-white rounded font-medium text-xs flex items-center gap-1.5 shadow-2xs cursor-pointer"
                        >
                          <FileSpreadsheet className="w-3.5 h-3.5" />
                          <span>Import Spreadsheet...</span>
                        </button>
                      </div>
                    )}
                  </div>
                </label>

                <label
                  onClick={() => setRecipientSource('outlook')}
                  className={`flex items-start gap-3 p-3 rounded-lg border transition cursor-pointer ${
                    recipientSource === 'outlook'
                      ? 'border-[#185ABD] bg-blue-50/80 ring-1 ring-[#185ABD]/20'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="wizardRecSource"
                    checked={recipientSource === 'outlook'}
                    onChange={() => setRecipientSource('outlook')}
                    className="accent-[#185ABD] mt-1"
                  />
                  <div className="flex-1">
                    <span className="font-semibold text-slate-800 block">Select from Outlook / Sample Contacts</span>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Use corporate address book contacts or load 8 pre-configured realistic executive profiles.
                    </p>
                    {recipientSource === 'outlook' && (
                      <div className="mt-2.5 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={handleLoadSampleContacts}
                          className="px-3 py-1.5 bg-brand-primary hover:bg-brand-primary-hover text-white rounded font-medium text-xs flex items-center gap-1.5 shadow-2xs cursor-pointer"
                        >
                          <Users className="w-3.5 h-3.5" />
                          <span>Load Sample Corporate Contacts</span>
                        </button>
                      </div>
                    )}
                  </div>
                </label>

                <label
                  onClick={() => setRecipientSource('type')}
                  className={`flex items-start gap-3 p-3 rounded-lg border transition cursor-pointer ${
                    recipientSource === 'type'
                      ? 'border-[#185ABD] bg-blue-50/80 ring-1 ring-[#185ABD]/20'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="wizardRecSource"
                    checked={recipientSource === 'type'}
                    onChange={() => setRecipientSource('type')}
                    className="accent-[#185ABD] mt-1"
                  />
                  <div className="flex-1">
                    <span className="font-semibold text-slate-800 block">Type a new list</span>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Manually type recipients, customize data columns, and save as a mailing list.
                    </p>
                    {recipientSource === 'type' && (
                      <div className="mt-2.5 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleOpenDialog('recipients')}
                          className="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 rounded font-medium text-xs flex items-center gap-1.5 shadow-2xs cursor-pointer"
                        >
                          <FolderOpen className="w-3.5 h-3.5 text-brand-primary" />
                          <span>Open Recipient Editor...</span>
                        </button>
                      </div>
                    )}
                  </div>
                </label>
              </div>

              {/* Status Box */}
              {hasRecipients ? (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg flex items-center justify-between text-emerald-900">
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600" />
                    <span className="font-semibold">
                      {recipients.length} Recipient{recipients.length > 1 ? 's' : ''} Loaded & Active
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleOpenDialog('recipients')}
                    className="text-xs text-emerald-700 hover:underline font-semibold cursor-pointer"
                  >
                    Edit recipient list...
                  </button>
                </div>
              ) : (
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-amber-900 text-xs">
                  No recipient list loaded yet. Choose one of the options above to proceed with the mail merge.
                </div>
              )}
            </div>
          )}

          {/* STEP 4: WRITE YOUR LETTER */}
          {wizardStep === 4 && (
            <div className="space-y-3.5">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-semibold text-sm text-slate-800">Write Your Letter</h4>
                  <p className="text-slate-600 leading-relaxed mt-0.5">
                    Click where you want recipient data in your document, then click any field below to insert it directly without a dialog:
                  </p>
                </div>
              </div>

              {/* Instant Notification */}
              {lastInsertedField && (
                <div className="p-2 bg-emerald-50 border border-emerald-300 rounded text-emerald-800 text-[11px] font-medium flex items-center justify-between animate-in fade-in duration-100">
                  <div className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Inserted <strong>{lastInsertedField}</strong> into document at cursor</span>
                  </div>
                  <span className="text-[10px] text-emerald-600">Ready for next</span>
                </div>
              )}

              {/* Direct Quick Insert Field Buttons (No Dialog Required) */}
              <div className="p-3 bg-white border border-slate-200 rounded-lg shadow-2xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-700 text-[11px] uppercase tracking-wider">
                    Quick Insert Merge Fields (Click to insert)
                  </span>
                  <span className="text-[10px] text-slate-400">Directly inserts into document canvas</span>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {quickInsertFields.map((field) => (
                    <button
                      key={field.id}
                      type="button"
                      onClick={() => handleDirectInsert(field.placeholder)}
                      className="px-2.5 py-1 bg-slate-50 hover:bg-blue-50 hover:border-brand-primary border border-slate-200 text-slate-700 hover:text-brand-primary rounded text-xs font-medium cursor-pointer transition shadow-2xs flex items-center gap-1"
                      title={`Click to insert ${field.placeholder} at cursor`}
                    >
                      <Plus className="w-3 h-3 text-slate-400" />
                      <span>{field.label}</span>
                    </button>
                  ))}
                </div>

                {/* Earlier Detected Document Fields */}
                {documentMergeFields.length > 0 && (
                  <div className="pt-2 border-t border-slate-100 space-y-1">
                    <div className="text-[10px] font-semibold text-blue-700 uppercase tracking-wider flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-blue-600" />
                      <span>Fields Given Earlier in Document ({documentMergeFields.length}):</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {documentMergeFields.map((field) => (
                        <button
                          key={field}
                          type="button"
                          onClick={() => handleDirectInsert(`«${field}»`)}
                          className="px-2.5 py-1 bg-blue-50/80 hover:bg-blue-100 border border-blue-200 text-blue-900 rounded text-xs font-medium cursor-pointer transition shadow-2xs flex items-center gap-1"
                          title={`Insert «${field}»`}
                        >
                          <Plus className="w-3 h-3 text-blue-500" />
                          <span>{field.replace(/_/g, ' ')}</span>
                          <span className="text-[9px] text-blue-600 font-mono">«{field}»</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Advanced Items & Dialogs */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => handleOpenDialog('addressBlock')}
                  className="p-3 bg-white border border-slate-200 rounded-lg hover:border-brand-primary hover:bg-blue-50/50 flex flex-col gap-1 text-left transition cursor-pointer shadow-2xs"
                >
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-brand-primary shrink-0" />
                    <span className="font-semibold text-slate-800">Address block...</span>
                  </div>
                  <span className="text-[10px] text-slate-500 leading-tight">Formatted postal address block</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleOpenDialog('greetingLine')}
                  className="p-3 bg-white border border-slate-200 rounded-lg hover:border-brand-primary hover:bg-blue-50/50 flex flex-col gap-1 text-left transition cursor-pointer shadow-2xs"
                >
                  <div className="flex items-center gap-2">
                    <MessageSquareQuote className="w-4 h-4 text-brand-primary shrink-0" />
                    <span className="font-semibold text-slate-800">Greeting line...</span>
                  </div>
                  <span className="text-[10px] text-slate-500 leading-tight">Personalized formal salutation</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleOpenDialog('insertMergeField')}
                  className="p-3 bg-white border border-slate-200 rounded-lg hover:border-brand-primary hover:bg-blue-50/50 flex flex-col gap-1 text-left transition cursor-pointer shadow-2xs"
                >
                  <div className="flex items-center gap-2">
                    <FolderOpen className="w-4 h-4 text-brand-primary shrink-0" />
                    <span className="font-semibold text-slate-800">More fields...</span>
                  </div>
                  <span className="text-[10px] text-slate-500 leading-tight">Full field catalog & match dialog</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleOpenDialog('insertRule', 'if')}
                  className="p-3 bg-white border border-slate-200 rounded-lg hover:border-brand-primary hover:bg-blue-50/50 flex flex-col gap-1 text-left transition cursor-pointer shadow-2xs"
                >
                  <div className="flex items-center gap-2">
                    <GitBranch className="w-4 h-4 text-brand-primary shrink-0" />
                    <span className="font-semibold text-slate-800">Insert Rule...</span>
                  </div>
                  <span className="text-[10px] text-slate-500 leading-tight">IF...THEN...ELSE, ASK, or FILL-IN rule</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleOpenDialog('matchFields')}
                  className="p-3 bg-white border border-slate-200 rounded-lg hover:border-brand-primary hover:bg-blue-50/50 flex flex-col gap-1 text-left transition cursor-pointer shadow-2xs sm:col-span-2"
                >
                  <div className="flex items-center gap-2">
                    <SlidersHorizontal className="w-4 h-4 text-brand-primary shrink-0" />
                    <span className="font-semibold text-slate-800">Match Fields...</span>
                  </div>
                  <span className="text-[10px] text-slate-500 leading-tight">Map recipient table columns to standard Word elements</span>
                </button>
              </div>
            </div>
          )}

          {/* STEP 5: PREVIEW YOUR LETTERS */}
          {wizardStep === 5 && (
            <div className="space-y-3">
              <h4 className="font-semibold text-sm text-slate-800">Preview Your Letters</h4>
              <p className="text-slate-600 leading-relaxed">
                One of the merged letters is previewed in your active document canvas. To preview another letter, click navigation buttons or search for a specific recipient:
              </p>

              {hasRecipients ? (
                <div className="bg-white p-4 rounded-lg border border-slate-200 space-y-3 shadow-2xs">
                  {/* Recipient Stepper & Jump Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-700">
                        Recipient: <span className="text-brand-primary">{currentRecipientIndex + 1} of {recipients.length}</span>
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={prevRecipient}
                          disabled={currentRecipientIndex === 0}
                          className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-xs font-semibold disabled:opacity-30 cursor-pointer"
                        >
                          ◀ Prev
                        </button>
                        <button
                          type="button"
                          onClick={nextRecipient}
                          disabled={currentRecipientIndex >= recipients.length - 1}
                          className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-xs font-semibold disabled:opacity-30 cursor-pointer"
                        >
                          Next ▶
                        </button>
                      </div>
                    </div>

                    {/* Jump to record */}
                    <form onSubmit={handleJumpToRecord} className="flex items-center gap-1.5">
                      <span className="text-[11px] text-slate-500">Go to record:</span>
                      <input
                        type="number"
                        min={1}
                        max={recipients.length}
                        value={jumpIndex}
                        onChange={(e) => setJumpIndex(e.target.value)}
                        placeholder="#"
                        className="w-14 border border-slate-300 rounded px-1.5 py-0.5 text-xs text-center font-mono outline-none focus:border-brand-primary"
                      />
                      <button
                        type="submit"
                        className="px-2 py-0.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-xs font-medium cursor-pointer"
                      >
                        Go
                      </button>
                    </form>
                  </div>

                  {/* Recipient Card with Exclude Toggle */}
                  {currentRec && (
                    <div className="p-3 bg-slate-50 rounded border border-slate-200 font-mono text-[11px] space-y-1.5">
                      <div className="flex items-center justify-between font-sans border-b border-slate-200 pb-1.5 mb-1.5">
                        <div className="flex items-center gap-1.5">
                          <label
                            onClick={handleToggleExcludeCurrent}
                            className="flex items-center gap-1.5 text-xs font-medium cursor-pointer select-none"
                          >
                            <input
                              type="checkbox"
                              checked={currentRec.selected !== false}
                              onChange={handleToggleExcludeCurrent}
                              className="accent-brand-primary"
                            />
                            <span className={currentRec.selected === false ? 'text-amber-700 font-semibold line-through' : 'text-slate-800'}>
                              {currentRec.selected === false ? 'Excluded from Merge' : 'Included in Merge'}
                            </span>
                          </label>
                        </div>
                        <span className="text-[10px] text-slate-500 font-sans">
                          {currentRec.selected === false ? 'Will be skipped during final output' : 'Will be merged'}
                        </span>
                      </div>

                      <div><strong>Name:</strong> {currentRec.title || ''} {currentRec.firstName || ''} {currentRec.lastName || ''}</div>
                      <div><strong>Company:</strong> {currentRec.company || '(none)'}</div>
                      <div><strong>Address:</strong> {currentRec.address1 || ''}, {currentRec.city || ''}, {currentRec.state || ''} {currentRec.zipCode || ''}</div>
                      <div><strong>Email:</strong> {currentRec.email || ''}</div>
                    </div>
                  )}

                  {/* Preview Toolbar */}
                  <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={togglePreviewResults}
                      className={`px-3 py-1.5 rounded text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
                        isPreviewResultsActive
                          ? 'bg-brand-primary text-white shadow-2xs'
                          : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>{isPreviewResultsActive ? 'Preview Results: ON' : 'Turn Preview Results ON'}</span>
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleOpenDialog('findRecipient')}
                        className="px-2.5 py-1.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 rounded text-xs font-medium flex items-center gap-1 cursor-pointer"
                      >
                        <Search className="w-3.5 h-3.5 text-brand-primary" />
                        <span>Find Recipient...</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleOpenDialog('checkErrors')}
                        className="px-2.5 py-1.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 rounded text-xs font-medium flex items-center gap-1 cursor-pointer"
                      >
                        <ShieldCheck className="w-3.5 h-3.5 text-brand-primary" />
                        <span>Check Errors...</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleOpenDialog('recipients')}
                        className="text-xs text-[#185ABD] hover:underline font-semibold cursor-pointer pl-1"
                      >
                        Edit Recipient List...
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-3 bg-amber-50 border border-amber-200 rounded text-amber-900 text-xs">
                  Please select recipients in Step 3 before previewing letters.
                </div>
              )}
            </div>
          )}

          {/* STEP 6: COMPLETE THE MERGE */}
          {wizardStep === 6 && (
            <div className="space-y-3">
              <h4 className="font-semibold text-sm text-slate-800">Complete the Merge</h4>
              <p className="text-slate-600 leading-relaxed">
                Mail Merge is ready to produce your documents. Select whether to print, generate individual editable documents, or send personalized emails:
              </p>

              <div className="space-y-2.5 pt-1">
                <div className="p-3.5 bg-white border border-slate-200 rounded-lg flex items-center justify-between shadow-2xs hover:border-brand-primary transition">
                  <div>
                    <span className="font-semibold text-slate-800 block text-xs">Print Documents...</span>
                    <span className="text-[11px] text-slate-500">Send personalized merged letters directly to your printer</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleOpenDialog('finishMerge', 'print')}
                    className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded font-semibold text-xs flex items-center gap-1.5 shadow-xs cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print...</span>
                  </button>
                </div>

                <div className="p-3.5 bg-white border border-slate-200 rounded-lg flex items-center justify-between shadow-2xs hover:border-brand-primary transition">
                  <div>
                    <span className="font-semibold text-slate-800 block text-xs">Edit Individual Letters...</span>
                    <span className="text-[11px] text-slate-500">Generate a new document tab with all personalized pages to review and customize</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleOpenDialog('finishMerge', 'edit')}
                    className="px-4 py-1.5 bg-brand-primary hover:bg-brand-primary-hover text-white rounded font-semibold text-xs flex items-center gap-1.5 shadow-xs cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Edit Letters...</span>
                  </button>
                </div>

                <div className="p-3.5 bg-white border border-slate-200 rounded-lg flex items-center justify-between shadow-2xs hover:border-brand-primary transition">
                  <div>
                    <span className="font-semibold text-slate-800 block text-xs">Send E-mail Messages...</span>
                    <span className="text-[11px] text-slate-500">Dispatch personalized email messages to all active recipients</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleOpenDialog('finishMerge', 'email')}
                    className="px-4 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded font-semibold text-xs flex items-center gap-1.5 shadow-xs cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Send Email...</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Wizard Footer Navigation */}
        <div className="flex items-center justify-between px-5 py-3 bg-slate-100 border-t border-slate-200">
          <div>
            {wizardStep > 1 && (
              <button
                type="button"
                onClick={() => setWizardStep((s) => Math.max(1, s - 1))}
                className="px-3 py-1.5 bg-white border border-slate-300 text-slate-700 rounded text-xs font-medium hover:bg-slate-50 transition cursor-pointer flex items-center gap-1"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Previous: Step {wizardStep - 1}</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCloseWizard}
              className="px-3.5 py-1.5 bg-white border border-slate-300 text-slate-700 rounded text-xs font-medium hover:bg-slate-50 transition cursor-pointer"
            >
              Close
            </button>
            {wizardStep < 6 && (
              <button
                type="button"
                onClick={() => setWizardStep((s) => Math.min(6, s + 1))}
                className="px-4 py-1.5 bg-brand-primary text-white rounded text-xs font-semibold hover:bg-brand-primary-hover transition cursor-pointer shadow-xs flex items-center gap-1"
              >
                <span>Next: Step {wizardStep + 1}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
