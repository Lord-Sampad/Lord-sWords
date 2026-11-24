import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  X,
  Users,
  Search,
  Plus,
  Trash2,
  Download,
  Upload,
  CheckSquare,
  Square,
  Filter,
  Check,
  Edit2,
  ArrowUpDown,
  ChevronUp,
  ChevronDown,
  AlertTriangle,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { useDocumentStore, SAMPLE_CORPORATE_CONTACTS } from '../../store/documentStore';
import { RecipientItem } from '../../types/document';

type FilterCategory = 'all' | 'selected' | 'unselected' | 'missing-email' | 'missing-address' | 'duplicates';
type SortOrder = 'asc' | 'desc' | null;

export const MailMergeRecipientsDialog: React.FC = () => {
  const {
    isRecipientListOpen,
    setRecipientListOpen,
    recipients,
    setRecipients,
    isRecipientEditorFromWizard,
    isDialogFromWizard,
    closeWizardChildDialogAndReopenWizard,
    content,
  } = useDocumentStore();

  // Local working copy so changes can be discarded on Cancel and committed on Done
  const [draftRecipients, setDraftRecipients] = useState<RecipientItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<FilterCategory>('all');
  const [sortField, setSortField] = useState<string | null>(null);
  const [sortOrder, setSortOrder] = useState<SortOrder>(null);

  // Inline editing state
  const [editingRowId, setEditingRowId] = useState<string | null>(null);
  const [editRowData, setEditRowData] = useState<Record<string, any>>({});

  // New entry form state
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newFirstName, setNewFirstName] = useState('');
  const [newLastName, setNewLastName] = useState('');
  const [newCompany, setNewCompany] = useState('');
  const [newAddress, setNewAddress] = useState('');
  const [newCity, setNewCity] = useState('');
  const [newState, setNewState] = useState('');
  const [newZip, setNewZip] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newCustomValues, setNewCustomValues] = useState<Record<string, string>>({});

  // Custom field creation modal/prompt
  const [isAddingCustomField, setIsAddingCustomField] = useState(false);
  const [newCustomFieldName, setNewCustomFieldName] = useState('');
  const [userAddedFields, setUserAddedFields] = useState<string[]>([]);

  // Hidden file input for CSV import
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // 1. Extract any merge fields given earlier in the document canvas
  const earlierDocFields = useMemo(() => {
    if (!content) return [];
    const found = new Set<string>();
    const standardNormalized = new Set([
      'title', 'firstname', 'lastname', 'company', 'address1', 'address2',
      'city', 'state', 'zipcode', 'country', 'email', 'phone', 'department', 'jobtitle',
    ]);

    const r1 = /«([^»]+)»/g;
    let m;
    while ((m = r1.exec(content)) !== null) {
      const f = m[1].trim();
      const norm = f.toLowerCase().replace(/[^a-z0-9]/g, '');
      if (
        !f.startsWith('IF:') &&
        !f.startsWith('ASK:') &&
        !f.startsWith('FILLIN:') &&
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

  // Combined custom fields from earlier document content, draft recipients, and user additions
  const activeCustomFields = useMemo(() => {
    const set = new Set<string>(earlierDocFields);
    userAddedFields.forEach((f) => set.add(f));

    // Also inspect existing recipients for non-standard keys
    const standardKeys = new Set([
      'id', 'selected', 'title', 'firstName', 'lastName', 'company',
      'address1', 'address2', 'city', 'state', 'zipCode', 'country', 'email',
      'phone', 'department', 'jobTitle',
    ]);

    draftRecipients.forEach((r) => {
      Object.keys(r).forEach((k) => {
        if (!standardKeys.has(k) && typeof (r as any)[k] !== 'object' && typeof (r as any)[k] !== 'function') {
          set.add(k);
        }
      });
    });

    return Array.from(set);
  }, [earlierDocFields, userAddedFields, draftRecipients]);

  // Initialize draft when dialog opens
  useEffect(() => {
    if (isRecipientListOpen) {
      setDraftRecipients(recipients.map((r) => ({ ...r, selected: r.selected !== false })));
      setSearchQuery('');
      setFilterCategory('all');
      setSortField(null);
      setSortOrder(null);
      setEditingRowId(null);
      setIsAddingNew(false);
      setIsAddingCustomField(false);
      setNewCustomValues({});
    }
  }, [isRecipientListOpen, recipients]);

  // Duplicate detection mapping: group by normalized email or normalized name
  const duplicateIdSet = useMemo(() => {
    const emailCounts = new Map<string, string[]>();
    const nameCounts = new Map<string, string[]>();

    draftRecipients.forEach((r) => {
      if (r.email && r.email.trim()) {
        const normEmail = r.email.trim().toLowerCase();
        const existing = emailCounts.get(normEmail) || [];
        existing.push(r.id);
        emailCounts.set(normEmail, existing);
      }
      const fullName = `${r.firstName || ''} ${r.lastName || ''}`.trim().toLowerCase();
      if (fullName) {
        const existing = nameCounts.get(fullName) || [];
        existing.push(r.id);
        nameCounts.set(fullName, existing);
      }
    });

    const dupes = new Set<string>();
    emailCounts.forEach((ids) => {
      if (ids.length > 1) {
        ids.forEach((id) => dupes.add(id));
      }
    });
    nameCounts.forEach((ids) => {
      if (ids.length > 1) {
        ids.forEach((id) => dupes.add(id));
      }
    });

    return dupes;
  }, [draftRecipients]);

  if (!isRecipientListOpen) return null;

  // Filter & Search
  const filteredRecipients = draftRecipients.filter((r) => {
    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      let match =
        (r.firstName && r.firstName.toLowerCase().includes(q)) ||
        (r.lastName && r.lastName.toLowerCase().includes(q)) ||
        (r.company && r.company.toLowerCase().includes(q)) ||
        (r.address1 && r.address1.toLowerCase().includes(q)) ||
        (r.city && r.city.toLowerCase().includes(q)) ||
        (r.state && r.state.toLowerCase().includes(q)) ||
        (r.zipCode && r.zipCode.toLowerCase().includes(q)) ||
        (r.email && r.email.toLowerCase().includes(q)) ||
        (r.phone && r.phone.toLowerCase().includes(q));

      if (!match) {
        // Also search any custom / earlier merge fields
        for (const field of activeCustomFields) {
          const val = (r as any)[field];
          if (val && String(val).toLowerCase().includes(q)) {
            match = true;
            break;
          }
        }
      }
      if (!match) return false;
    }

    // Category filter
    switch (filterCategory) {
      case 'selected':
        return r.selected !== false;
      case 'unselected':
        return r.selected === false;
      case 'missing-email':
        return !r.email || !r.email.trim();
      case 'missing-address':
        return !r.address1 || !r.address1.trim();
      case 'duplicates':
        return duplicateIdSet.has(r.id);
      case 'all':
      default:
        return true;
    }
  });

  // Sorting
  const sortedRecipients = [...filteredRecipients].sort((a, b) => {
    if (!sortField || !sortOrder) return 0;
    const valA = ((a as any)[sortField] || '').toString().toLowerCase();
    const valB = ((b as any)[sortField] || '').toString().toLowerCase();
    if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
    if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
    return 0;
  });

  const handleHeaderSort = (field: string) => {
    if (sortField !== field) {
      setSortField(field);
      setSortOrder('asc');
    } else if (sortOrder === 'asc') {
      setSortOrder('desc');
    } else {
      setSortField(null);
      setSortOrder(null);
    }
  };

  const toggleSelectRecipient = (id: string) => {
    setDraftRecipients((prev) =>
      prev.map((r) => (r.id === id ? { ...r, selected: !(r.selected !== false) } : r))
    );
  };

  const handleSelectAll = (select: boolean) => {
    const visibleIds = new Set(filteredRecipients.map((r) => r.id));
    setDraftRecipients((prev) =>
      prev.map((r) => (visibleIds.has(r.id) ? { ...r, selected: select } : r))
    );
  };

  const handleInvertSelection = () => {
    const visibleIds = new Set(filteredRecipients.map((r) => r.id));
    setDraftRecipients((prev) =>
      prev.map((r) => (visibleIds.has(r.id) ? { ...r, selected: !(r.selected !== false) } : r))
    );
  };

  const handleDeleteRecipient = (id: string) => {
    setDraftRecipients((prev) => prev.filter((r) => r.id !== id));
    if (editingRowId === id) {
      setEditingRowId(null);
    }
  };

  // Start inline editing
  const handleStartInlineEdit = (rec: RecipientItem) => {
    setEditingRowId(rec.id);
    setEditRowData({ ...rec });
  };

  // Save inline edit
  const handleSaveInlineEdit = () => {
    if (!editingRowId) return;
    setDraftRecipients((prev) =>
      prev.map((r) => (r.id === editingRowId ? ({ ...r, ...editRowData } as RecipientItem) : r))
    );
    setEditingRowId(null);
    setEditRowData({});
  };

  // Cancel inline edit
  const handleCancelInlineEdit = () => {
    setEditingRowId(null);
    setEditRowData({});
  };

  // Add new recipient submit
  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFirstName.trim()) return;

    const newRec: any = {
      id: `rec-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      title: newTitle.trim() || undefined,
      firstName: newFirstName.trim(),
      lastName: newLastName.trim(),
      company: newCompany.trim() || undefined,
      address1: newAddress.trim() || undefined,
      city: newCity.trim() || undefined,
      state: newState.trim() || undefined,
      zipCode: newZip.trim() || undefined,
      email: newEmail.trim() || undefined,
      phone: newPhone.trim() || undefined,
      selected: true,
      ...newCustomValues,
    };

    setDraftRecipients((prev) => [newRec, ...prev]);

    // Reset inputs
    setNewTitle('');
    setNewFirstName('');
    setNewLastName('');
    setNewCompany('');
    setNewAddress('');
    setNewCity('');
    setNewState('');
    setNewZip('');
    setNewEmail('');
    setNewPhone('');
    setNewCustomValues({});
    setIsAddingNew(false);
  };

  // Handle adding a user-defined custom field column
  const handleAddCustomField = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = newCustomFieldName.trim().replace(/[^a-zA-Z0-9_]/g, '');
    if (!cleanName) return;

    if (!userAddedFields.includes(cleanName) && !activeCustomFields.includes(cleanName)) {
      setUserAddedFields((prev) => [...prev, cleanName]);
    }
    setNewCustomFieldName('');
    setIsAddingCustomField(false);
  };

  // Remove duplicates keeping first instance
  const handleRemoveDuplicates = () => {
    const seenEmails = new Set<string>();
    const seenNames = new Set<string>();
    const deduped: RecipientItem[] = [];

    draftRecipients.forEach((r) => {
      const email = (r.email || '').trim().toLowerCase();
      const name = `${r.firstName || ''} ${r.lastName || ''}`.trim().toLowerCase();

      const hasDupEmail = email && seenEmails.has(email);
      const hasDupName = name && seenNames.has(name);

      if (!hasDupEmail && !hasDupName) {
        if (email) seenEmails.add(email);
        if (name) seenNames.add(name);
        deduped.push(r);
      }
    });

    setDraftRecipients(deduped);
    if (filterCategory === 'duplicates') {
      setFilterCategory('all');
    }
  };

  // Load sample contacts
  const handleLoadSampleData = () => {
    setDraftRecipients(SAMPLE_CORPORATE_CONTACTS.map((r) => ({ ...r, selected: true })));
  };

  // Export CSV (includes all standard + custom earlier fields)
  const handleExportCsv = () => {
    const headers = [
      'Title',
      'First Name',
      'Last Name',
      'Company',
      'Address 1',
      'City',
      'State',
      'ZIP Code',
      'Email',
      'Phone',
      ...activeCustomFields,
    ];

    const rows = draftRecipients.map((r) => {
      const standardVals = [
        `"${(r.title || '').replace(/"/g, '""')}"`,
        `"${(r.firstName || '').replace(/"/g, '""')}"`,
        `"${(r.lastName || '').replace(/"/g, '""')}"`,
        `"${(r.company || '').replace(/"/g, '""')}"`,
        `"${(r.address1 || '').replace(/"/g, '""')}"`,
        `"${(r.city || '').replace(/"/g, '""')}"`,
        `"${(r.state || '').replace(/"/g, '""')}"`,
        `"${(r.zipCode || '').replace(/"/g, '""')}"`,
        `"${(r.email || '').replace(/"/g, '""')}"`,
        `"${(r.phone || '').replace(/"/g, '""')}"`,
      ];
      const customVals = activeCustomFields.map((f) => `"${(String((r as any)[f] || '')).replace(/"/g, '""')}"`);
      return [...standardVals, ...customVals];
    });

    const csvContent = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'MailMergeRecipients.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // CSV Import parser
  const handleCsvFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        if (!text) return;

        const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
        if (lines.length < 2) return;

        const parseLine = (line: string): string[] => {
          const cells: string[] = [];
          let cur = '';
          let inQuotes = false;
          for (let i = 0; i < line.length; i++) {
            const ch = line[i];
            if (ch === '"') {
              if (inQuotes && line[i + 1] === '"') {
                cur += '"';
                i++;
              } else {
                inQuotes = !inQuotes;
              }
            } else if (ch === ',' && !inQuotes) {
              cells.push(cur.trim());
              cur = '';
            } else {
              cur += ch;
            }
          }
          cells.push(cur.trim());
          return cells;
        };

        const rawHeaders = parseLine(lines[0]);
        const normalizedHeaders = rawHeaders.map((h) => h.toLowerCase().replace(/[\s_-]/g, ''));
        const newRecords: any[] = [];

        for (let i = 1; i < lines.length; i++) {
          const cells = parseLine(lines[i]);
          if (cells.length === 0 || cells.every((c) => !c)) continue;

          const rec: any = {
            id: `csv-${Date.now()}-${i}-${Math.random().toString(36).substring(2, 5)}`,
            selected: true,
          };

          rawHeaders.forEach((header, idx) => {
            const val = cells[idx] || '';
            const normH = normalizedHeaders[idx];
            if (!val) return;

            if (normH.includes('first')) rec.firstName = val;
            else if (normH.includes('last')) rec.lastName = val;
            else if (normH.includes('name') && !rec.firstName) {
              const parts = val.split(' ');
              rec.firstName = parts[0];
              rec.lastName = parts.slice(1).join(' ');
            } else if (normH.includes('comp') || normH.includes('org')) rec.company = val;
            else if (normH.includes('addr')) rec.address1 = val;
            else if (normH.includes('city')) rec.city = val;
            else if (normH.includes('state')) rec.state = val;
            else if (normH.includes('zip') || normH.includes('postal')) rec.zipCode = val;
            else if (normH.includes('mail')) rec.email = val;
            else if (normH.includes('phone') || normH.includes('tel')) rec.phone = val;
            else if (normH.includes('title')) rec.title = val;
            else {
              // Custom field column
              const cleanKey = header.replace(/[^a-zA-Z0-9_]/g, '');
              if (cleanKey) rec[cleanKey] = val;
            }
          });

          if (rec.firstName || rec.lastName || rec.email || rec.company) {
            newRecords.push({
              firstName: rec.firstName || 'Contact',
              lastName: rec.lastName || '',
              company: rec.company,
              address1: rec.address1,
              city: rec.city,
              state: rec.state,
              zipCode: rec.zipCode,
              email: rec.email,
              phone: rec.phone,
              title: rec.title,
              selected: true,
              ...rec,
            });
          }
        }

        if (newRecords.length > 0) {
          setDraftRecipients((prev) => [...prev, ...newRecords]);
        }
      } catch (err) {
        console.error('Failed to parse CSV', err);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // Close & coordinate with Mail Merge Wizard
  const handleDone = () => {
    setRecipients(draftRecipients);
    setRecipientListOpen(false);

    if (isRecipientEditorFromWizard || isDialogFromWizard) {
      closeWizardChildDialogAndReopenWizard();
    }
  };

  const handleCancel = () => {
    setRecipientListOpen(false);

    if (isRecipientEditorFromWizard || isDialogFromWizard) {
      closeWizardChildDialogAndReopenWizard();
    }
  };

  const selectedCount = draftRecipients.filter((r) => r.selected !== false).length;
  const isAllVisibleSelected =
    filteredRecipients.length > 0 && filteredRecipients.every((r) => r.selected !== false);

  const renderSortIndicator = (field: string) => {
    if (sortField !== field) {
      return (
        <ArrowUpDown className="w-3 h-3 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity ml-1 inline shrink-0" />
      );
    }
    return sortOrder === 'asc' ? (
      <ChevronUp className="w-3.5 h-3.5 text-brand-primary inline ml-1 shrink-0 font-bold" />
    ) : (
      <ChevronDown className="w-3.5 h-3.5 text-brand-primary inline ml-1 shrink-0 font-bold" />
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs select-none p-4">
      {/* Fixed size container: 940px width x 640px height */}
      <div className="bg-[#FAF9F8] dark:bg-[#1E1E1E] border border-dialog-border rounded-lg shadow-2xl w-[940px] h-[640px] max-w-[95vw] max-h-[92vh] flex flex-col font-sans text-xs animate-in zoom-in-95 duration-150 overflow-hidden">
        {/* Title Bar */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-dialog-header-bg text-dialog-header-text border-b border-dialog-border select-none shrink-0">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-brand-primary shrink-0" />
            <h3 className="text-xs font-semibold tracking-wide text-dialog-header-text">
              Mail Merge Recipients
            </h3>
            {(isRecipientEditorFromWizard || isDialogFromWizard) && (
              <span className="ml-2 px-2 py-0.5 rounded-full text-[10px] font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/60 dark:text-blue-200 border border-blue-200 dark:border-blue-800">
                Mail Merge Wizard
              </span>
            )}
          </div>
          <button
            onClick={handleCancel}
            className="w-7 h-7 flex items-center justify-center rounded text-dialog-text-muted hover:text-dialog-text hover:bg-black/5 dark:hover:bg-white/10 transition cursor-pointer"
            title="Cancel and Return"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Top Controls & Search Bar */}
        <div className="p-3 bg-white dark:bg-[#252526] border-b border-dialog-border flex items-center justify-between gap-3 shrink-0">
          {/* Search Box */}
          <div className="relative flex-1 max-w-xs">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search recipients by any field..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-7 py-1 bg-slate-50 border border-slate-300 rounded text-xs focus:outline-none focus:border-brand-primary focus:bg-white dark:bg-[#1E1E1E] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-[#3C3C3C] transition"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* Filter Dropdown */}
          <div className="flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value as FilterCategory)}
              className="py-1 px-2 bg-slate-50 border border-slate-300 rounded text-xs focus:outline-none focus:border-brand-primary dark:bg-[#1E1E1E] text-slate-800 dark:text-slate-200 dark:border-[#3C3C3C] cursor-pointer"
            >
              <option value="all">All Records ({draftRecipients.length})</option>
              <option value="selected">Selected ({selectedCount})</option>
              <option value="unselected">Unselected ({draftRecipients.length - selectedCount})</option>
              <option value="missing-email">Missing Email</option>
              <option value="missing-address">Missing Address</option>
              <option value="duplicates">Duplicates ({duplicateIdSet.size})</option>
            </select>
          </div>

          {/* Quick Selection & Action Buttons */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleSelectAll(true)}
              className="flex items-center gap-1 px-2 py-1 bg-white hover:bg-slate-50 border border-slate-300 rounded text-slate-700 cursor-pointer shadow-2xs dark:bg-[#2A2A2A] dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-700"
              title="Select all visible recipients"
            >
              <CheckSquare className="w-3.5 h-3.5 text-brand-primary" />
              <span>Select All</span>
            </button>
            <button
              type="button"
              onClick={() => handleSelectAll(false)}
              className="flex items-center gap-1 px-2 py-1 bg-white hover:bg-slate-50 border border-slate-300 rounded text-slate-700 cursor-pointer shadow-2xs dark:bg-[#2A2A2A] dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-700"
              title="Clear all visible selections"
            >
              <Square className="w-3.5 h-3.5 text-slate-400" />
              <span>Clear</span>
            </button>
            <button
              type="button"
              onClick={handleInvertSelection}
              className="flex items-center gap-1 px-2 py-1 bg-white hover:bg-slate-50 border border-slate-300 rounded text-slate-700 cursor-pointer shadow-2xs dark:bg-[#2A2A2A] dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-700"
              title="Invert current selections"
            >
              <RotateCcw className="w-3 h-3 text-slate-500" />
              <span>Invert</span>
            </button>
            <button
              type="button"
              onClick={() => setIsAddingNew(!isAddingNew)}
              className={`flex items-center gap-1 px-2.5 py-1 rounded font-medium cursor-pointer shadow-2xs transition ${
                isAddingNew
                  ? 'bg-brand-primary text-white'
                  : 'bg-brand-primary hover:bg-brand-primary-hover text-white'
              }`}
              title="Add a new recipient manually"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Entry</span>
            </button>
          </div>
        </div>

        {/* Secondary Utility Bar: Earlier Document Fields, Duplicates, CSV, Custom Column */}
        <div className="px-3 py-1.5 bg-slate-100 dark:bg-[#2A2A2A] border-b border-dialog-border flex items-center justify-between shrink-0 text-[11px]">
          <div className="flex items-center gap-2">
            {earlierDocFields.length > 0 && (
              <div
                className="flex items-center gap-1 px-2 py-0.5 bg-blue-100 dark:bg-blue-950/60 border border-blue-300 dark:border-blue-800 rounded text-blue-900 dark:text-blue-200 font-medium"
                title={`Fields found in document: ${earlierDocFields.map((f) => `«${f}»`).join(', ')}`}
              >
                <Sparkles className="w-3 h-3 text-brand-primary" />
                <span>
                  {earlierDocFields.length} Document Field{earlierDocFields.length > 1 ? 's' : ''} Linked:
                </span>
                <span className="font-mono text-[10px] text-blue-700 dark:text-blue-300">
                  {earlierDocFields.slice(0, 3).map((f) => `«${f}»`).join(' ')}
                  {earlierDocFields.length > 3 && ` +${earlierDocFields.length - 3}`}
                </span>
              </div>
            )}

            {duplicateIdSet.size > 0 && (
              <div className="flex items-center gap-1.5 px-2 py-0.5 bg-amber-100 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-700 rounded text-amber-900 dark:text-amber-200 font-medium">
                <AlertTriangle className="w-3 h-3 text-amber-600" />
                <span>{duplicateIdSet.size} duplicates</span>
                <button
                  type="button"
                  onClick={handleRemoveDuplicates}
                  className="ml-1.5 px-1.5 py-0.2 bg-amber-600 hover:bg-amber-700 text-white rounded text-[10px] cursor-pointer"
                  title="Remove duplicate rows keeping the first unique entry"
                >
                  Deduplicate
                </button>
              </div>
            )}

            {earlierDocFields.length === 0 && duplicateIdSet.size === 0 && (
              <span className="text-slate-500 dark:text-slate-400">
                Click column headers to sort. Double-click any row to edit cells inline.
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {/* Add Custom Field Button */}
            <button
              type="button"
              onClick={() => setIsAddingCustomField(!isAddingCustomField)}
              className="flex items-center gap-1 text-slate-600 dark:text-slate-300 hover:text-brand-primary dark:hover:text-blue-400 cursor-pointer font-medium"
              title="Add a custom column field to all recipients"
            >
              <Plus className="w-3 h-3 text-brand-primary" />
              <span>Add Column...</span>
            </button>
            <span className="text-slate-300 dark:text-slate-600">|</span>

            {/* Sample Data Button */}
            <button
              type="button"
              onClick={handleLoadSampleData}
              className="flex items-center gap-1 text-slate-600 dark:text-slate-300 hover:text-brand-primary dark:hover:text-blue-400 cursor-pointer font-medium"
              title="Load standard corporate executive test contacts"
            >
              <Sparkles className="w-3 h-3 text-brand-primary" />
              <span>Sample Data</span>
            </button>
            <span className="text-slate-300 dark:text-slate-600">|</span>

            {/* Import CSV */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1 text-slate-600 dark:text-slate-300 hover:text-brand-primary dark:hover:text-blue-400 cursor-pointer font-medium"
              title="Import contacts from CSV or text file"
            >
              <Upload className="w-3 h-3 text-[#107C41]" />
              <span>Import CSV</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.txt"
              className="hidden"
              onChange={handleCsvFileChange}
            />

            <span className="text-slate-300 dark:text-slate-600">|</span>

            {/* Export CSV */}
            <button
              type="button"
              onClick={handleExportCsv}
              className="flex items-center gap-1 text-slate-600 dark:text-slate-300 hover:text-brand-primary dark:hover:text-blue-400 cursor-pointer font-medium"
              title="Export recipient list as CSV"
            >
              <Download className="w-3 h-3 text-brand-primary" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* Custom Column Prompt Bar */}
        {isAddingCustomField && (
          <form
            onSubmit={handleAddCustomField}
            className="p-2.5 bg-blue-50/90 dark:bg-blue-950/60 border-b border-blue-200 dark:border-blue-800 flex items-center justify-between gap-2 shrink-0 animate-in slide-in-from-top-1 duration-100"
          >
            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-800 dark:text-slate-200 text-xs">New Column Name:</span>
              <input
                type="text"
                placeholder="e.g. AccountNumber, Region, Notes..."
                value={newCustomFieldName}
                onChange={(e) => setNewCustomFieldName(e.target.value)}
                autoFocus
                className="bg-white dark:bg-[#1E1E1E] border border-brand-primary text-slate-800 dark:text-slate-100 rounded px-2 py-0.5 text-xs w-64"
              />
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsAddingCustomField(false)}
                className="px-2.5 py-0.5 bg-white border border-slate-300 rounded text-slate-700 hover:bg-slate-100 text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-3 py-0.5 bg-brand-primary hover:bg-brand-primary-hover text-white rounded font-medium text-xs cursor-pointer"
              >
                Create Column
              </button>
            </div>
          </form>
        )}

        {/* Collapsible New Entry Form */}
        {isAddingNew && (
          <form
            onSubmit={handleAddSubmit}
            className="p-3 bg-blue-50/80 dark:bg-blue-950/40 border-b border-blue-200 dark:border-blue-800 space-y-2 shrink-0 animate-in slide-in-from-top-2 duration-150"
          >
            <div className="font-semibold text-slate-800 dark:text-slate-200 text-[11px] flex items-center justify-between">
              <span>Add New Mail Merge Recipient</span>
              <button
                type="button"
                onClick={() => setIsAddingNew(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                ✕
              </button>
            </div>
            <div className="grid grid-cols-5 gap-2">
              <input
                type="text"
                placeholder="Title (Mr./Dr./Ms.)"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="bg-white dark:bg-[#1E1E1E] border border-slate-300 dark:border-[#3C3C3C] text-slate-800 dark:text-slate-100 rounded px-2 py-1 text-xs"
              />
              <input
                type="text"
                placeholder="First Name *"
                required
                value={newFirstName}
                onChange={(e) => setNewFirstName(e.target.value)}
                className="bg-white dark:bg-[#1E1E1E] border border-slate-300 dark:border-[#3C3C3C] text-slate-800 dark:text-slate-100 rounded px-2 py-1 text-xs"
              />
              <input
                type="text"
                placeholder="Last Name"
                value={newLastName}
                onChange={(e) => setNewLastName(e.target.value)}
                className="bg-white dark:bg-[#1E1E1E] border border-slate-300 dark:border-[#3C3C3C] text-slate-800 dark:text-slate-100 rounded px-2 py-1 text-xs"
              />
              <input
                type="text"
                placeholder="Company"
                value={newCompany}
                onChange={(e) => setNewCompany(e.target.value)}
                className="bg-white dark:bg-[#1E1E1E] border border-slate-300 dark:border-[#3C3C3C] text-slate-800 dark:text-slate-100 rounded px-2 py-1 text-xs"
              />
              <input
                type="email"
                placeholder="Email Address"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                className="bg-white dark:bg-[#1E1E1E] border border-slate-300 dark:border-[#3C3C3C] text-slate-800 dark:text-slate-100 rounded px-2 py-1 text-xs"
              />
            </div>
            <div className="grid grid-cols-5 gap-2">
              <input
                type="text"
                placeholder="Street Address"
                value={newAddress}
                onChange={(e) => setNewAddress(e.target.value)}
                className="bg-white dark:bg-[#1E1E1E] border border-slate-300 dark:border-[#3C3C3C] text-slate-800 dark:text-slate-100 rounded px-2 py-1 text-xs col-span-2"
              />
              <input
                type="text"
                placeholder="City"
                value={newCity}
                onChange={(e) => setNewCity(e.target.value)}
                className="bg-white dark:bg-[#1E1E1E] border border-slate-300 dark:border-[#3C3C3C] text-slate-800 dark:text-slate-100 rounded px-2 py-1 text-xs"
              />
              <input
                type="text"
                placeholder="State (e.g. NY)"
                value={newState}
                onChange={(e) => setNewState(e.target.value)}
                className="bg-white dark:bg-[#1E1E1E] border border-slate-300 dark:border-[#3C3C3C] text-slate-800 dark:text-slate-100 rounded px-2 py-1 text-xs"
              />
              <input
                type="text"
                placeholder="ZIP Code"
                value={newZip}
                onChange={(e) => setNewZip(e.target.value)}
                className="bg-white dark:bg-[#1E1E1E] border border-slate-300 dark:border-[#3C3C3C] text-slate-800 dark:text-slate-100 rounded px-2 py-1 text-xs"
              />
            </div>

            {/* Custom / Earlier Document Fields Inputs in Form */}
            {activeCustomFields.length > 0 && (
              <div className="pt-2 border-t border-blue-200 dark:border-blue-800/60 space-y-1">
                <div className="text-[10px] font-semibold text-blue-800 dark:text-blue-300 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-brand-primary" />
                  <span>Document Merge Fields (Given Earlier):</span>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {activeCustomFields.map((field) => (
                    <input
                      key={field}
                      type="text"
                      placeholder={`«${field}»`}
                      value={newCustomValues[field] || ''}
                      onChange={(e) => setNewCustomValues({ ...newCustomValues, [field]: e.target.value })}
                      className="bg-white dark:bg-[#1E1E1E] border border-slate-300 dark:border-[#3C3C3C] text-slate-800 dark:text-slate-100 rounded px-2 py-1 text-xs font-mono text-[11px]"
                    />
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center justify-between pt-1">
              <input
                type="tel"
                placeholder="Phone Number (optional)"
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                className="bg-white dark:bg-[#1E1E1E] border border-slate-300 dark:border-[#3C3C3C] text-slate-800 dark:text-slate-100 rounded px-2 py-1 text-xs max-w-xs"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddingNew(false)}
                  className="px-3 py-1 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 rounded dark:bg-[#2A2A2A] dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1 bg-brand-primary hover:bg-brand-primary-hover text-white rounded font-medium cursor-pointer shadow-xs"
                >
                  Save Recipient
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Recipients Data Grid Table Container (fixed flex-1 scrollable) */}
        <div className="flex-1 overflow-auto bg-white dark:bg-[#181818] relative min-h-0">
          <table className="w-full border-collapse text-left table-fixed">
            <thead className="bg-slate-100 dark:bg-[#252526] sticky top-0 border-b border-dialog-border text-slate-700 dark:text-slate-300 font-semibold z-10 text-[11px]">
              <tr>
                {/* Master checkbox */}
                <th className="p-2 w-10 text-center border-r border-slate-200 dark:border-[#333]">
                  <input
                    type="checkbox"
                    checked={isAllVisibleSelected}
                    onChange={(e) => handleSelectAll(e.target.checked)}
                    className="accent-brand-primary cursor-pointer"
                    title={isAllVisibleSelected ? 'Deselect all visible' : 'Select all visible'}
                  />
                </th>

                {/* First Name */}
                <th
                  onClick={() => handleHeaderSort('firstName')}
                  className="p-2 w-28 border-r border-slate-200 dark:border-[#333] cursor-pointer hover:bg-slate-200/70 dark:hover:bg-[#2D2D2D] select-none group"
                >
                  <div className="flex items-center justify-between">
                    <span>First Name</span>
                    {renderSortIndicator('firstName')}
                  </div>
                </th>

                {/* Last Name */}
                <th
                  onClick={() => handleHeaderSort('lastName')}
                  className="p-2 w-28 border-r border-slate-200 dark:border-[#333] cursor-pointer hover:bg-slate-200/70 dark:hover:bg-[#2D2D2D] select-none group"
                >
                  <div className="flex items-center justify-between">
                    <span>Last Name</span>
                    {renderSortIndicator('lastName')}
                  </div>
                </th>

                {/* Company */}
                <th
                  onClick={() => handleHeaderSort('company')}
                  className="p-2 w-36 border-r border-slate-200 dark:border-[#333] cursor-pointer hover:bg-slate-200/70 dark:hover:bg-[#2D2D2D] select-none group"
                >
                  <div className="flex items-center justify-between">
                    <span>Company</span>
                    {renderSortIndicator('company')}
                  </div>
                </th>

                {/* Address 1 */}
                <th
                  onClick={() => handleHeaderSort('address1')}
                  className="p-2 w-44 border-r border-slate-200 dark:border-[#333] cursor-pointer hover:bg-slate-200/70 dark:hover:bg-[#2D2D2D] select-none group"
                >
                  <div className="flex items-center justify-between">
                    <span>Address</span>
                    {renderSortIndicator('address1')}
                  </div>
                </th>

                {/* City */}
                <th
                  onClick={() => handleHeaderSort('city')}
                  className="p-2 w-24 border-r border-slate-200 dark:border-[#333] cursor-pointer hover:bg-slate-200/70 dark:hover:bg-[#2D2D2D] select-none group"
                >
                  <div className="flex items-center justify-between">
                    <span>City</span>
                    {renderSortIndicator('city')}
                  </div>
                </th>

                {/* State */}
                <th
                  onClick={() => handleHeaderSort('state')}
                  className="p-2 w-16 border-r border-slate-200 dark:border-[#333] cursor-pointer hover:bg-slate-200/70 dark:hover:bg-[#2D2D2D] select-none group"
                >
                  <div className="flex items-center justify-between">
                    <span>State</span>
                    {renderSortIndicator('state')}
                  </div>
                </th>

                {/* ZIP */}
                <th
                  onClick={() => handleHeaderSort('zipCode')}
                  className="p-2 w-20 border-r border-slate-200 dark:border-[#333] cursor-pointer hover:bg-slate-200/70 dark:hover:bg-[#2D2D2D] select-none group"
                >
                  <div className="flex items-center justify-between">
                    <span>ZIP</span>
                    {renderSortIndicator('zipCode')}
                  </div>
                </th>

                {/* Email */}
                <th
                  onClick={() => handleHeaderSort('email')}
                  className="p-2 w-44 border-r border-slate-200 dark:border-[#333] cursor-pointer hover:bg-slate-200/70 dark:hover:bg-[#2D2D2D] select-none group"
                >
                  <div className="flex items-center justify-between">
                    <span>Email</span>
                    {renderSortIndicator('email')}
                  </div>
                </th>

                {/* Phone */}
                <th
                  onClick={() => handleHeaderSort('phone')}
                  className="p-2 w-28 border-r border-slate-200 dark:border-[#333] cursor-pointer hover:bg-slate-200/70 dark:hover:bg-[#2D2D2D] select-none group"
                >
                  <div className="flex items-center justify-between">
                    <span>Phone</span>
                    {renderSortIndicator('phone')}
                  </div>
                </th>

                {/* Earlier & Custom Document Merge Fields Columns */}
                {activeCustomFields.map((field) => (
                  <th
                    key={field}
                    onClick={() => handleHeaderSort(field)}
                    className="p-2 w-32 border-r border-slate-200 dark:border-[#333] cursor-pointer hover:bg-blue-100/60 dark:hover:bg-[#2D2D2D] select-none group bg-blue-50/40 dark:bg-blue-950/20"
                    title={`Document Field: «${field}»`}
                  >
                    <div className="flex items-center justify-between text-blue-900 dark:text-blue-300">
                      <span className="truncate">{field.replace(/_/g, ' ')}</span>
                      {renderSortIndicator(field)}
                    </div>
                  </th>
                ))}

                {/* Action buttons */}
                <th className="p-2 w-20 text-center font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-[#2C2C2C] text-slate-700 dark:text-slate-300">
              {sortedRecipients.length === 0 ? (
                <tr>
                  <td colSpan={11 + activeCustomFields.length} className="p-12 text-center text-slate-400">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Users className="w-10 h-10 text-slate-300 dark:text-slate-600" />
                      <span className="font-semibold text-slate-700 dark:text-slate-200 text-sm">
                        {draftRecipients.length === 0
                          ? 'No recipients in mailing list'
                          : 'No recipients match current search or filter'}
                      </span>
                      <p className="text-[11px] text-slate-500 max-w-sm">
                        {draftRecipients.length === 0
                          ? 'Click "New Entry", "Sample Data", or "Import CSV" to populate contacts for your mail merge.'
                          : 'Try adjusting your search terms or clearing the filter.'}
                      </p>
                      {draftRecipients.length === 0 && (
                        <div className="flex gap-2 mt-2">
                          <button
                            type="button"
                            onClick={handleLoadSampleData}
                            className="px-3 py-1.5 bg-brand-primary hover:bg-brand-primary-hover text-white rounded font-medium text-xs cursor-pointer shadow-xs flex items-center gap-1.5"
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>Load Sample Contacts</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                sortedRecipients.map((rec) => {
                  const isSelected = rec.selected !== false;
                  const isEditing = editingRowId === rec.id;
                  const isDuplicate = duplicateIdSet.has(rec.id);

                  if (isEditing) {
                    return (
                      <tr key={rec.id} className="bg-blue-50/90 dark:bg-blue-950/60 ring-2 ring-brand-primary z-20">
                        <td className="p-1 text-center border-r border-slate-200 dark:border-[#333]">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => toggleSelectRecipient(rec.id)}
                            className="accent-brand-primary cursor-pointer"
                          />
                        </td>
                        <td className="p-1 border-r border-slate-200 dark:border-[#333]">
                          <input
                            type="text"
                            value={editRowData.firstName || ''}
                            onChange={(e) => setEditRowData({ ...editRowData, firstName: e.target.value })}
                            className="w-full px-1.5 py-0.5 border border-brand-primary bg-white dark:bg-[#1E1E1E] text-slate-800 dark:text-slate-100 rounded text-xs focus:outline-none"
                            placeholder="First Name"
                            autoFocus
                          />
                        </td>
                        <td className="p-1 border-r border-slate-200 dark:border-[#333]">
                          <input
                            type="text"
                            value={editRowData.lastName || ''}
                            onChange={(e) => setEditRowData({ ...editRowData, lastName: e.target.value })}
                            className="w-full px-1.5 py-0.5 border border-brand-primary bg-white dark:bg-[#1E1E1E] text-slate-800 dark:text-slate-100 rounded text-xs focus:outline-none"
                            placeholder="Last Name"
                          />
                        </td>
                        <td className="p-1 border-r border-slate-200 dark:border-[#333]">
                          <input
                            type="text"
                            value={editRowData.company || ''}
                            onChange={(e) => setEditRowData({ ...editRowData, company: e.target.value })}
                            className="w-full px-1.5 py-0.5 border border-brand-primary bg-white dark:bg-[#1E1E1E] text-slate-800 dark:text-slate-100 rounded text-xs focus:outline-none"
                            placeholder="Company"
                          />
                        </td>
                        <td className="p-1 border-r border-slate-200 dark:border-[#333]">
                          <input
                            type="text"
                            value={editRowData.address1 || ''}
                            onChange={(e) => setEditRowData({ ...editRowData, address1: e.target.value })}
                            className="w-full px-1.5 py-0.5 border border-brand-primary bg-white dark:bg-[#1E1E1E] text-slate-800 dark:text-slate-100 rounded text-xs focus:outline-none"
                            placeholder="Address"
                          />
                        </td>
                        <td className="p-1 border-r border-slate-200 dark:border-[#333]">
                          <input
                            type="text"
                            value={editRowData.city || ''}
                            onChange={(e) => setEditRowData({ ...editRowData, city: e.target.value })}
                            className="w-full px-1.5 py-0.5 border border-brand-primary bg-white dark:bg-[#1E1E1E] text-slate-800 dark:text-slate-100 rounded text-xs focus:outline-none"
                            placeholder="City"
                          />
                        </td>
                        <td className="p-1 border-r border-slate-200 dark:border-[#333]">
                          <input
                            type="text"
                            value={editRowData.state || ''}
                            onChange={(e) => setEditRowData({ ...editRowData, state: e.target.value })}
                            className="w-full px-1.5 py-0.5 border border-brand-primary bg-white dark:bg-[#1E1E1E] text-slate-800 dark:text-slate-100 rounded text-xs focus:outline-none"
                            placeholder="State"
                          />
                        </td>
                        <td className="p-1 border-r border-slate-200 dark:border-[#333]">
                          <input
                            type="text"
                            value={editRowData.zipCode || ''}
                            onChange={(e) => setEditRowData({ ...editRowData, zipCode: e.target.value })}
                            className="w-full px-1.5 py-0.5 border border-brand-primary bg-white dark:bg-[#1E1E1E] text-slate-800 dark:text-slate-100 rounded text-xs focus:outline-none"
                            placeholder="ZIP"
                          />
                        </td>
                        <td className="p-1 border-r border-slate-200 dark:border-[#333]">
                          <input
                            type="email"
                            value={editRowData.email || ''}
                            onChange={(e) => setEditRowData({ ...editRowData, email: e.target.value })}
                            className="w-full px-1.5 py-0.5 border border-brand-primary bg-white dark:bg-[#1E1E1E] text-slate-800 dark:text-slate-100 rounded text-xs focus:outline-none"
                            placeholder="Email"
                          />
                        </td>
                        <td className="p-1 border-r border-slate-200 dark:border-[#333]">
                          <input
                            type="text"
                            value={editRowData.phone || ''}
                            onChange={(e) => setEditRowData({ ...editRowData, phone: e.target.value })}
                            className="w-full px-1.5 py-0.5 border border-brand-primary bg-white dark:bg-[#1E1E1E] text-slate-800 dark:text-slate-100 rounded text-xs focus:outline-none"
                            placeholder="Phone"
                          />
                        </td>

                        {/* Inline inputs for custom earlier fields */}
                        {activeCustomFields.map((field) => (
                          <td key={field} className="p-1 border-r border-slate-200 dark:border-[#333]">
                            <input
                              type="text"
                              value={editRowData[field] || ''}
                              onChange={(e) => setEditRowData({ ...editRowData, [field]: e.target.value })}
                              className="w-full px-1.5 py-0.5 border border-brand-primary bg-white dark:bg-[#1E1E1E] text-slate-800 dark:text-slate-100 rounded text-xs focus:outline-none font-mono"
                              placeholder={field}
                            />
                          </td>
                        ))}

                        <td className="p-1 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              type="button"
                              onClick={handleSaveInlineEdit}
                              className="p-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded cursor-pointer"
                              title="Save Changes (Enter)"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={handleCancelInlineEdit}
                              className="p-1 bg-slate-300 hover:bg-slate-400 text-slate-700 rounded cursor-pointer"
                              title="Cancel Editing (Esc)"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  }

                  return (
                    <tr
                      key={rec.id}
                      onDoubleClick={() => handleStartInlineEdit(rec)}
                      className={`transition cursor-pointer group select-none ${
                        isSelected
                          ? isDuplicate
                            ? 'bg-amber-50/70 dark:bg-amber-950/30 hover:bg-amber-100/70 dark:hover:bg-amber-950/50'
                            : 'hover:bg-slate-50 dark:hover:bg-[#202020]'
                          : 'bg-slate-50/50 dark:bg-[#1C1C1C] opacity-50 hover:opacity-90 hover:bg-slate-100/70'
                      }`}
                    >
                      {/* Checkbox */}
                      <td
                        className="p-2 text-center border-r border-slate-200 dark:border-[#2C2C2C]"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelectRecipient(rec.id)}
                          className="accent-brand-primary cursor-pointer"
                        />
                      </td>

                      {/* First Name */}
                      <td className="p-2 font-medium border-r border-slate-200 dark:border-[#2C2C2C] truncate">
                        <div className="flex items-center gap-1.5">
                          <span>{rec.firstName}</span>
                          {isDuplicate && (
                            <span className="px-1 py-0.2 bg-amber-200 text-amber-800 dark:bg-amber-900/60 dark:text-amber-300 rounded text-[9px] font-semibold">
                              Dupe
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Last Name */}
                      <td className="p-2 border-r border-slate-200 dark:border-[#2C2C2C] truncate">
                        {rec.lastName || '—'}
                      </td>

                      {/* Company */}
                      <td className="p-2 border-r border-slate-200 dark:border-[#2C2C2C] truncate">
                        {rec.company || '—'}
                      </td>

                      {/* Address */}
                      <td className="p-2 border-r border-slate-200 dark:border-[#2C2C2C] truncate text-slate-600 dark:text-slate-300">
                        {rec.address1 || <span className="text-slate-300 dark:text-slate-600 italic">None</span>}
                      </td>

                      {/* City */}
                      <td className="p-2 border-r border-slate-200 dark:border-[#2C2C2C] truncate">
                        {rec.city || '—'}
                      </td>

                      {/* State */}
                      <td className="p-2 border-r border-slate-200 dark:border-[#2C2C2C] truncate font-mono">
                        {rec.state || '—'}
                      </td>

                      {/* ZIP */}
                      <td className="p-2 border-r border-slate-200 dark:border-[#2C2C2C] truncate font-mono text-[11px]">
                        {rec.zipCode || '—'}
                      </td>

                      {/* Email */}
                      <td className="p-2 border-r border-slate-200 dark:border-[#2C2C2C] truncate text-slate-600 dark:text-slate-300">
                        {rec.email || (
                          <span className="text-amber-600 dark:text-amber-400 text-[10px] italic">No email</span>
                        )}
                      </td>

                      {/* Phone */}
                      <td className="p-2 border-r border-slate-200 dark:border-[#2C2C2C] truncate text-slate-500 font-mono text-[11px]">
                        {rec.phone || '—'}
                      </td>

                      {/* Earlier & Custom Document Merge Fields Cells */}
                      {activeCustomFields.map((field) => (
                        <td
                          key={field}
                          className="p-2 border-r border-slate-200 dark:border-[#2C2C2C] truncate font-mono text-[11px] text-blue-900 dark:text-blue-300"
                        >
                          {(rec as any)[field] !== undefined && (rec as any)[field] !== null && String((rec as any)[field]) !== ''
                            ? String((rec as any)[field])
                            : <span className="text-slate-300 dark:text-slate-600">—</span>}
                        </td>
                      ))}

                      {/* Actions */}
                      <td className="p-1 text-center" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleStartInlineEdit(rec)}
                            className="p-1 text-slate-400 hover:text-brand-primary hover:bg-slate-200 dark:hover:bg-[#333] rounded transition cursor-pointer"
                            title="Edit recipient row"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteRecipient(rec.id)}
                            className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded transition cursor-pointer"
                            title="Delete recipient"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer Statistics & Done / Cancel Actions */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-slate-100 dark:bg-[#252526] border-t border-dialog-border shrink-0 select-none">
          {/* Status summary */}
          <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400 text-[11px]">
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              {selectedCount} of {draftRecipients.length}
            </span>
            <span>recipients selected for mail merge</span>
            {filteredRecipients.length !== draftRecipients.length && (
              <span className="text-slate-400">({filteredRecipients.length} visible in filter)</span>
            )}
            {activeCustomFields.length > 0 && (
              <span className="text-blue-600 dark:text-blue-400 font-medium">
                • {activeCustomFields.length} custom/document column{activeCustomFields.length > 1 ? 's' : ''}
              </span>
            )}
          </div>

          {/* Action buttons: Cancel & Done */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCancel}
              className="px-4 py-1.5 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 rounded transition cursor-pointer shadow-2xs dark:bg-[#2A2A2A] dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-700 font-medium"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleDone}
              className="px-5 py-1.5 bg-brand-primary hover:bg-brand-primary-hover text-white rounded font-semibold transition cursor-pointer shadow-xs flex items-center gap-1.5"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Done</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
