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
  ChevronUp,
  ChevronDown,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  Columns,
  Eye,
  EyeOff,
  MoveUp,
  MoveDown,
  Settings2,
  ListFilter,
  FileSpreadsheet,
} from 'lucide-react';
import { useDocumentStore, SAMPLE_CORPORATE_CONTACTS } from '../../store/documentStore';
import { RecipientItem } from '../../types/document';

export interface RecipientColumnDef {
  id: string;
  label: string;
  visible: boolean;
}

export const STANDARD_COLUMNS: { id: string; label: string }[] = [
  { id: 'firstName', label: 'First Name' },
  { id: 'lastName', label: 'Last Name' },
  { id: 'company', label: 'Company' },
  { id: 'address1', label: 'Address' },
  { id: 'city', label: 'City' },
  { id: 'state', label: 'State' },
  { id: 'zipCode', label: 'ZIP Code' },
  { id: 'email', label: 'Email' },
  { id: 'phone', label: 'Phone' },
  { id: 'title', label: 'Title' },
  { id: 'country', label: 'Country' },
  { id: 'department', label: 'Department' },
  { id: 'jobTitle', label: 'Job Title' },
];

export function formatColumnLabel(id: string): string {
  const std = STANDARD_COLUMNS.find((c) => c.id.toLowerCase() === id.toLowerCase());
  if (std) return std.label;
  // Convert camelCase or snake_case to Title Case
  return id
    .replace(/([A-Z])/g, ' $1')
    .replace(/[_\-]+/g, ' ')
    .trim()
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

type FilterCategory = 'all' | 'selected' | 'unselected' | 'missing-email' | 'missing-address' | 'duplicates';
type SortOrder = 'asc' | 'desc' | null;

export const MailMergeRecipientsDialog: React.FC = () => {
  const {
    isRecipientListOpen,
    setRecipientListOpen,
    recipients,
    setRecipients,
    recipientColumns,
    setRecipientColumns,
    isRecipientEditorFromWizard,
    closeWizardChildDialogAndReopenWizard,
    content,
  } = useDocumentStore();

  // Local working copy of recipient items
  const [draftRecipients, setDraftRecipients] = useState<RecipientItem[]>([]);
  // Local working copy of column definitions
  const [columns, setColumns] = useState<RecipientColumnDef[]>([]);
  // Tracking explicitly deleted columns so they don't resurrect automatically
  const [deletedColumnIds, setDeletedColumnIds] = useState<Set<string>>(new Set());

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<FilterCategory>('all');
  const [sortField, setSortField] = useState<string | null>(null);
  const [sortOrder, setSortOrder] = useState<SortOrder>(null);

  // Inline editing state
  const [editingRowId, setEditingRowId] = useState<string | null>(null);
  const [editRowData, setEditRowData] = useState<Record<string, any>>({});

  // Dynamic new entry form state
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [newEntryData, setNewEntryData] = useState<Record<string, string>>({});

  // Customize Columns Modal state
  const [isCustomizeColumnsOpen, setIsCustomizeColumnsOpen] = useState(false);
  const [selectedColumnInModal, setSelectedColumnInModal] = useState<string | null>(null);
  const [newCustomFieldName, setNewCustomFieldName] = useState('');
  const [isAddingCustomField, setIsAddingCustomField] = useState(false);
  const [renamingColId, setRenamingColId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');

  // Notification / Toast
  const [notification, setNotification] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  // Hidden file input for CSV import
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // 1. Extract any merge fields given earlier in the document canvas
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
      if (
        !['NextRecord', 'MergeRecordNumber', 'MergeSequenceNumber', 'AddressBlock', 'GreetingLine'].includes(f)
      ) {
        found.add(f);
      }
    }

    return Array.from(found);
  }, [content]);

  // Initialize draft recipients and columns when dialog opens
  useEffect(() => {
    if (isRecipientListOpen) {
      setDraftRecipients(recipients.map((r) => ({ ...r, selected: r.selected !== false })));
      setSearchQuery('');
      setFilterCategory('all');
      setSortField(null);
      setSortOrder(null);
      setEditingRowId(null);
      setIsAddingNew(false);
      setNewEntryData({});
      setIsCustomizeColumnsOpen(false);
      setSelectedColumnInModal(null);
      setIsAddingCustomField(false);
      setRenamingColId(null);
      setDeletedColumnIds(new Set());

      // COLUMN INITIALIZATION:
      // Case 1: Custom columns already saved in document store
      if (recipientColumns && recipientColumns.length > 0) {
        setColumns(
          recipientColumns.map((colId) => ({
            id: colId,
            label: formatColumnLabel(colId),
            visible: true,
          }))
        );
      }
      // Case 2: Existing recipients loaded with data
      else if (recipients && recipients.length > 0) {
        const foundKeys = new Set<string>();
        recipients.forEach((r) => {
          Object.keys(r).forEach((k) => {
            if (k !== 'id' && k !== 'selected' && typeof (r as any)[k] !== 'function') {
              foundKeys.add(k);
            }
          });
        });

        // Order with standard columns first, followed by custom keys
        const cols: RecipientColumnDef[] = [];
        STANDARD_COLUMNS.forEach((std) => {
          if (foundKeys.has(std.id)) {
            cols.push({ id: std.id, label: std.label, visible: true });
            foundKeys.delete(std.id);
          }
        });
        foundKeys.forEach((k) => {
          cols.push({ id: k, label: formatColumnLabel(k), visible: true });
        });
        setColumns(cols);
      }
      // Case 3: Merge fields given earlier in document canvas
      else if (earlierDocFields.length > 0) {
        // Start cleanly with ONLY the fields detected in the document!
        setColumns(
          earlierDocFields.map((f) => ({
            id: f,
            label: formatColumnLabel(f),
            visible: true,
          }))
        );
      }
      // Case 4: CLEAN STATE - No recipients and no earlier fields
      else {
        // Start with clean state: 0 pre-inserted columns!
        setColumns([]);
      }
    }
  }, [isRecipientListOpen, recipients, recipientColumns, earlierDocFields]);

  // Visible columns currently displayed in the data grid
  const visibleColumns = useMemo(() => {
    return columns.filter((col) => col.visible);
  }, [columns]);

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
      let match = false;
      for (const col of visibleColumns) {
        const val = (r as any)[col.id];
        if (val !== undefined && val !== null && String(val).toLowerCase().includes(q)) {
          match = true;
          break;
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

  const renderSortIndicator = (field: string) => {
    if (sortField !== field) {
      return <ChevronUp className="w-3 h-3 text-slate-300 dark:text-slate-600 opacity-0 group-hover:opacity-100" />;
    }
    return sortOrder === 'asc' ? (
      <ChevronUp className="w-3 h-3 text-brand-primary" />
    ) : (
      <ChevronDown className="w-3 h-3 text-brand-primary" />
    );
  };

  // Row selection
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

  // Inline editing
  const handleStartInlineEdit = (rec: RecipientItem) => {
    setEditingRowId(rec.id);
    setEditRowData({ ...rec });
  };

  const handleSaveInlineEdit = () => {
    if (!editingRowId) return;
    setDraftRecipients((prev) =>
      prev.map((r) => (r.id === editingRowId ? ({ ...r, ...editRowData } as RecipientItem) : r))
    );
    setEditingRowId(null);
    setEditRowData({});
  };

  const handleCancelInlineEdit = () => {
    setEditingRowId(null);
    setEditRowData({});
  };

  // ==========================================
  // COLUMN MANAGEMENT & CUSTOMIZATION ACTIONS
  // ==========================================

  // Select / Unselect field (toggle column visibility)
  const toggleColumnVisibility = (colId: string) => {
    setColumns((prev) =>
      prev.map((c) => (c.id === colId ? { ...c, visible: !c.visible } : c))
    );
  };

  // Select / Unselect all fields
  const handleSelectAllColumns = (visible: boolean) => {
    setColumns((prev) => prev.map((c) => ({ ...c, visible })));
  };

  // Delete column from recipient list and remove property from all records
  const handleDeleteColumn = (colId: string, colLabel?: string) => {
    const targetLabel = colLabel || columns.find((c) => c.id === colId)?.label || colId;

    // 1. Remove column definition
    setColumns((prev) => prev.filter((c) => c.id !== colId));

    // 2. Strip property from all draft recipients
    setDraftRecipients((prev) =>
      prev.map((r) => {
        const copy: any = { ...r };
        delete copy[colId];
        return copy;
      })
    );

    // 3. Mark as deleted so it doesn't resurrect
    setDeletedColumnIds((prev) => new Set(prev).add(colId));

    // 4. Reset sort if deleted column was sorted
    if (sortField === colId) {
      setSortField(null);
      setSortOrder(null);
    }

    // 5. Clean up selected item in customize modal
    if (selectedColumnInModal === colId) {
      setSelectedColumnInModal(null);
    }

    showToast(`Deleted column "${targetLabel}"`);
  };

  // Add a new column
  const handleAddColumn = (nameToAdd?: string) => {
    const raw = (nameToAdd || newCustomFieldName).trim();
    if (!raw) return;

    // Clean property key name: alphanumeric + underscores
    let colId = raw.replace(/[^a-zA-Z0-9_]/g, '');
    if (!colId) colId = `field_${Date.now().toString(36)}`;

    // Ensure uniqueness
    let uniqueId = colId;
    let counter = 1;
    while (columns.some((c) => c.id.toLowerCase() === uniqueId.toLowerCase())) {
      uniqueId = `${colId}_${counter}`;
      counter++;
    }

    const label = formatColumnLabel(raw);
    const newCol: RecipientColumnDef = {
      id: uniqueId,
      label,
      visible: true,
    };

    setColumns((prev) => [...prev, newCol]);
    setNewCustomFieldName('');
    setIsAddingCustomField(false);
    setSelectedColumnInModal(uniqueId);
    showToast(`Added column "${label}"`);
  };

  // Rename a column
  const handleRenameColumn = (colId: string, newLabel: string) => {
    const clean = newLabel.trim();
    if (!clean) return;

    setColumns((prev) =>
      prev.map((c) => (c.id === colId ? { ...c, label: clean } : c))
    );
    setRenamingColId(null);
    setRenameValue('');
    showToast(`Renamed column to "${clean}"`);
  };

  // Move column order (Up / Down)
  const handleMoveColumn = (colId: string, direction: 'up' | 'down') => {
    const idx = columns.findIndex((c) => c.id === colId);
    if (idx === -1) return;
    if (direction === 'up' && idx === 0) return;
    if (direction === 'down' && idx === columns.length - 1) return;

    const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
    const updated = [...columns];
    const [moved] = updated.splice(idx, 1);
    updated.splice(targetIdx, 0, moved);
    setColumns(updated);
  };

  // Clean Slate: Clear all columns
  const handleClearAllColumns = () => {
    if (columns.length === 0) return;
    setColumns([]);
    // Clean properties from recipients
    setDraftRecipients((prev) =>
      prev.map((r) => ({
        id: r.id,
        selected: r.selected,
      } as any))
    );
    setSelectedColumnInModal(null);
    showToast('Cleared all columns — clean state');
  };

  // Preset: Load Standard Columns
  const handleLoadStandardColumns = () => {
    const stdCols: RecipientColumnDef[] = STANDARD_COLUMNS.map((std) => ({
      id: std.id,
      label: std.label,
      visible: true,
    }));
    setColumns(stdCols);
    showToast('Loaded standard Word mail merge fields');
  };

  // Add individual standard field if missing
  const handleAddStandardField = (stdId: string) => {
    const std = STANDARD_COLUMNS.find((s) => s.id === stdId);
    if (!std) return;

    if (columns.some((c) => c.id === std.id)) {
      // If already present but hidden, make visible
      setColumns((prev) =>
        prev.map((c) => (c.id === std.id ? { ...c, visible: true } : c))
      );
      showToast(`Selected field "${std.label}"`);
    } else {
      setColumns((prev) => [
        ...prev,
        { id: std.id, label: std.label, visible: true },
      ]);
      showToast(`Added field "${std.label}"`);
    }
  };

  // Dynamic New Recipient Form Submit
  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (visibleColumns.length === 0) {
      showToast('Please add at least one column before adding recipients.');
      return;
    }

    const newRec: any = {
      id: `rec-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      selected: true,
      ...newEntryData,
    };

    setDraftRecipients((prev) => [newRec, ...prev]);
    setNewEntryData({});
    setIsAddingNew(false);
    showToast('Added new recipient');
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
    showToast(`Removed duplicates (${draftRecipients.length - deduped.length} removed)`);
  };

  // Load sample corporate contacts
  const handleLoadSampleData = () => {
    setDraftRecipients(SAMPLE_CORPORATE_CONTACTS.map((r) => ({ ...r, selected: true })));
    setColumns(
      STANDARD_COLUMNS.slice(0, 9).map((std) => ({
        id: std.id,
        label: std.label,
        visible: true,
      }))
    );
    showToast('Loaded sample corporate contacts');
  };

  // Export CSV
  const handleExportCsv = () => {
    if (visibleColumns.length === 0) {
      showToast('No active columns to export.');
      return;
    }

    const headers = visibleColumns.map((col) => `"${col.label.replace(/"/g, '""')}"`);
    const rows = draftRecipients.map((r) => {
      return visibleColumns.map((col) => {
        const val = (r as any)[col.id];
        return `"${(val !== undefined && val !== null ? String(val) : '').replace(/"/g, '""')}"`;
      });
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
    showToast('Exported recipient list as CSV');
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

        const headerLine = parseLine(lines[0]);
        const importedColumns: RecipientColumnDef[] = headerLine.map((h) => {
          const cleanH = h.replace(/^["']|["']$/g, '').trim();
          const std = STANDARD_COLUMNS.find(
            (s) => s.label.toLowerCase() === cleanH.toLowerCase() || s.id.toLowerCase() === cleanH.toLowerCase()
          );
          return {
            id: std ? std.id : cleanH.replace(/[^a-zA-Z0-9_]/g, '_') || `col_${Date.now()}`,
            label: std ? std.label : cleanH,
            visible: true,
          };
        });

        const newRecs: RecipientItem[] = lines.slice(1).map((line, idx) => {
          const cells = parseLine(line);
          const rec: any = {
            id: `rec-csv-${Date.now()}-${idx}`,
            selected: true,
          };
          importedColumns.forEach((col, cIdx) => {
            rec[col.id] = cells[cIdx] ? cells[cIdx].replace(/^["']|["']$/g, '').trim() : '';
          });
          return rec;
        });

        if (newRecs.length > 0) {
          setColumns(importedColumns);
          setDraftRecipients(newRecs);
          showToast(`Imported ${newRecs.length} recipients and ${importedColumns.length} columns from CSV.`);
        }
      } catch (err) {
        console.error('Failed to parse CSV:', err);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // Commit and close
  const handleDone = () => {
    setRecipients(draftRecipients);
    // Save visible column IDs to document store so other dialogs reflect current fields
    setRecipientColumns(visibleColumns.map((c) => c.id));

    if (isRecipientEditorFromWizard) {
      closeWizardChildDialogAndReopenWizard();
    } else {
      setRecipientListOpen(false);
    }
  };

  // Cancel and close
  const handleCancel = () => {
    if (isRecipientEditorFromWizard) {
      closeWizardChildDialogAndReopenWizard();
    } else {
      setRecipientListOpen(false);
    }
  };

  const selectedCount = draftRecipients.filter((r) => r.selected !== false).length;
  const isAllVisibleSelected =
    filteredRecipients.length > 0 && filteredRecipients.every((r) => r.selected !== false);

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-[1px] flex items-center justify-center z-50 p-4 select-none">
      <div className="bg-[#FAF9F8] dark:bg-[#1E1E1E] border border-slate-300 dark:border-[#3C3C3C] rounded-lg shadow-2xl w-[92vw] max-w-6xl h-[86vh] flex flex-col font-sans animate-in fade-in zoom-in-95 duration-100 overflow-hidden text-xs">
        {/* Title Bar */}
        <div className="flex items-center justify-between px-4 py-2 bg-dialog-header-bg text-dialog-header-text border-b border-dialog-border shrink-0 select-none">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-brand-primary shrink-0" />
            <h3 className="text-xs font-semibold tracking-wide text-dialog-header-text">
              Mail Merge Recipients Editor
            </h3>
            {isRecipientEditorFromWizard && (
              <span className="ml-2 px-2 py-0.5 rounded-full text-[10px] font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/60 dark:text-blue-200 border border-blue-200 dark:border-blue-800">
                Mail Merge Wizard
              </span>
            )}
            <span className="text-[11px] text-slate-500 dark:text-slate-400 ml-1">
              • {visibleColumns.length} field{visibleColumns.length !== 1 ? 's' : ''} active
            </span>
          </div>
          <button
            onClick={handleCancel}
            className="w-7 h-7 flex items-center justify-center rounded text-dialog-text-muted hover:text-dialog-text hover:bg-black/5 dark:hover:bg-white/10 transition cursor-pointer"
            title="Cancel & Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Toast / Notification Banner */}
        {notification && (
          <div className="px-4 py-1.5 bg-emerald-50 dark:bg-emerald-950/70 border-b border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs font-medium flex items-center justify-between animate-in fade-in duration-100">
            <div className="flex items-center gap-2">
              <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>{notification}</span>
            </div>
            <button onClick={() => setNotification(null)} className="text-emerald-600 hover:text-emerald-800">
              <X className="w-3 h-3" />
            </button>
          </div>
        )}

        {/* Primary Toolbar: Search, Filters, Selection, Columns button */}
        <div className="p-2.5 bg-white dark:bg-[#252526] border-b border-dialog-border flex items-center justify-between gap-3 shrink-0">
          {/* Search Box */}
          <div className="relative flex-1 max-w-xs">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search recipients by any field..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-7 py-1 bg-slate-50 border border-slate-300 rounded text-xs focus:outline-none focus:border-brand-primary focus:bg-white dark:bg-[#1E1E1E] text-slate-800 dark:text-slate-100 dark:border-[#3C3C3C] transition"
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

          {/* Quick Row Selection Buttons */}
          <div className="flex items-center gap-1">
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
          </div>

          <div className="h-4 w-px bg-slate-300 dark:bg-slate-600" />

          {/* Column Customization & Add Recipient Actions */}
          <div className="flex items-center gap-1.5">
            {/* Customize Columns / Select Fields Button */}
            <button
              type="button"
              onClick={() => setIsCustomizeColumnsOpen(true)}
              className="flex items-center gap-1.5 px-2.5 py-1 bg-blue-50 hover:bg-blue-100 border border-blue-200 text-[#185ABD] dark:bg-blue-950/40 dark:border-blue-800 dark:text-blue-300 rounded font-semibold cursor-pointer shadow-2xs transition"
              title="Customize Address List: Select, unselect, add, rename, or delete columns"
            >
              <Columns className="w-3.5 h-3.5" />
              <span>Customize Columns...</span>
              <span className="px-1.5 py-0.2 bg-[#185ABD] text-white rounded-full text-[10px]">
                {visibleColumns.length}
              </span>
            </button>

            {/* New Entry Button */}
            <button
              type="button"
              onClick={() => {
                if (visibleColumns.length === 0) {
                  setIsCustomizeColumnsOpen(true);
                  showToast('Please define at least one column before adding recipients.');
                } else {
                  setIsAddingNew(!isAddingNew);
                }
              }}
              className={`flex items-center gap-1 px-3 py-1 rounded font-medium cursor-pointer shadow-2xs transition ${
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

        {/* Secondary Utility Bar: Clean State, Earlier Doc Fields, Duplicates, CSV */}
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

            {visibleColumns.length > 0 ? (
              <span className="text-slate-500 dark:text-slate-400">
                Tip: Click ✕ on any column header to delete it. Double-click any row to edit cells inline.
              </span>
            ) : (
              <span className="text-amber-700 dark:text-amber-400 font-medium">
                No active columns. Click "Customize Columns..." or choose a preset to start.
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {/* Quick Add Field Button */}
            <button
              type="button"
              onClick={() => setIsAddingCustomField(!isAddingCustomField)}
              className="flex items-center gap-1 text-slate-600 dark:text-slate-300 hover:text-brand-primary dark:hover:text-blue-400 cursor-pointer font-medium"
              title="Add a column field to the recipient list"
            >
              <Plus className="w-3 h-3 text-brand-primary" />
              <span>Add Field...</span>
            </button>
            <span className="text-slate-300 dark:text-slate-600">|</span>

            {/* Clean Slate Button */}
            <button
              type="button"
              onClick={handleClearAllColumns}
              className="flex items-center gap-1 text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer font-medium"
              title="Clear all columns and start with a completely clean blank table"
            >
              <Trash2 className="w-3 h-3 text-rose-500" />
              <span>Clean Slate</span>
            </button>
            <span className="text-slate-300 dark:text-slate-600">|</span>

            {/* Standard Preset Button */}
            <button
              type="button"
              onClick={handleLoadStandardColumns}
              className="flex items-center gap-1 text-slate-600 dark:text-slate-300 hover:text-brand-primary dark:hover:text-blue-400 cursor-pointer font-medium"
              title="Load standard Microsoft Word address list columns"
            >
              <Settings2 className="w-3 h-3 text-[#185ABD]" />
              <span>Standard Columns</span>
            </button>
            <span className="text-slate-300 dark:text-slate-600">|</span>

            {/* Sample Contacts Button */}
            <button
              type="button"
              onClick={handleLoadSampleData}
              className="flex items-center gap-1 text-slate-600 dark:text-slate-300 hover:text-brand-primary dark:hover:text-blue-400 cursor-pointer font-medium"
              title="Load standard corporate executive test contacts"
            >
              <Sparkles className="w-3 h-3 text-brand-primary" />
              <span>Sample Contacts</span>
            </button>
            <span className="text-slate-300 dark:text-slate-600">|</span>

            {/* Import CSV */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1 text-slate-600 dark:text-slate-300 hover:text-[#107C41] dark:hover:text-emerald-400 cursor-pointer font-medium"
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

        {/* Quick Add Custom Field Bar */}
        {isAddingCustomField && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAddColumn();
            }}
            className="p-2.5 bg-blue-50/90 dark:bg-blue-950/60 border-b border-blue-200 dark:border-blue-800 flex items-center justify-between gap-2 shrink-0 animate-in slide-in-from-top-1 duration-100"
          >
            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-800 dark:text-slate-200 text-xs">New Column Name:</span>
              <input
                type="text"
                placeholder="e.g. AccountNumber, DueDate, Amount, Region..."
                value={newCustomFieldName}
                onChange={(e) => setNewCustomFieldName(e.target.value)}
                autoFocus
                className="bg-white dark:bg-[#1E1E1E] border border-brand-primary text-slate-800 dark:text-slate-100 rounded px-2 py-0.5 text-xs w-64 focus:outline-none"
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
                Add Column
              </button>
            </div>
          </form>
        )}

        {/* Dynamic New Entry Form */}
        {isAddingNew && (
          <form
            onSubmit={handleAddSubmit}
            className="p-3 bg-blue-50/80 dark:bg-blue-950/40 border-b border-blue-200 dark:border-blue-800 space-y-2 shrink-0 animate-in slide-in-from-top-2 duration-150"
          >
            <div className="font-semibold text-slate-800 dark:text-slate-200 text-[11px] flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Plus className="w-3.5 h-3.5 text-brand-primary" />
                <span>Add New Recipient (Fields based on active columns)</span>
              </div>
              <button
                type="button"
                onClick={() => setIsAddingNew(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                ✕
              </button>
            </div>

            {visibleColumns.length === 0 ? (
              <div className="p-2 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded text-amber-800 dark:text-amber-200 text-xs">
                No active columns. Please add or select columns before creating recipients.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
                {visibleColumns.map((col) => (
                  <div key={col.id} className="space-y-0.5">
                    <label className="text-[10px] text-slate-500 dark:text-slate-400 font-medium truncate block">
                      {col.label}
                    </label>
                    <input
                      type="text"
                      placeholder={col.label}
                      value={newEntryData[col.id] || ''}
                      onChange={(e) =>
                        setNewEntryData({ ...newEntryData, [col.id]: e.target.value })
                      }
                      className="w-full bg-white dark:bg-[#1E1E1E] border border-slate-300 dark:border-[#3C3C3C] text-slate-800 dark:text-slate-100 rounded px-2 py-1 text-xs focus:outline-none focus:border-brand-primary"
                    />
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setIsAddingNew(false)}
                className="px-3 py-1 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 rounded dark:bg-[#2A2A2A] dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={visibleColumns.length === 0}
                className="px-4 py-1 bg-brand-primary hover:bg-brand-primary-hover disabled:opacity-50 text-white rounded font-medium cursor-pointer shadow-xs"
              >
                Save Recipient
              </button>
            </div>
          </form>
        )}

        {/* Recipients Data Grid Table Container */}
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

                {/* Dynamically Rendered Column Headers with Delete & Hide buttons */}
                {visibleColumns.map((col) => (
                  <th
                    key={col.id}
                    className="p-2 min-w-[120px] border-r border-slate-200 dark:border-[#333] select-none group hover:bg-slate-200/70 dark:hover:bg-[#2D2D2D] transition"
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      {/* Column Title and Sort indicator */}
                      <button
                        type="button"
                        onClick={() => handleHeaderSort(col.id)}
                        className="flex-1 flex items-center justify-between text-left truncate cursor-pointer font-semibold text-slate-700 dark:text-slate-200 hover:text-brand-primary"
                        title={`Click to sort by ${col.label}`}
                      >
                        <span className="truncate">{col.label}</span>
                        {renderSortIndicator(col.id)}
                      </button>

                      {/* Header Actions: Delete Column & Unselect / Hide Column */}
                      <div className="flex items-center gap-0.5 opacity-60 group-hover:opacity-100 transition">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleColumnVisibility(col.id);
                          }}
                          className="p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded hover:bg-black/5 cursor-pointer"
                          title={`Unselect / Hide column "${col.label}"`}
                        >
                          <EyeOff className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteColumn(col.id, col.label);
                          }}
                          className="p-0.5 text-slate-400 hover:text-rose-600 rounded hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer"
                          title={`Delete column "${col.label}" and its data`}
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </th>
                ))}

                {/* Quick Add Column Header Button */}
                <th className="p-1 w-28 text-center border-r border-slate-200 dark:border-[#333]">
                  <button
                    type="button"
                    onClick={() => setIsAddingCustomField(true)}
                    className="w-full py-1 px-1.5 text-slate-500 hover:text-brand-primary hover:bg-blue-50 dark:hover:bg-blue-950/40 rounded transition flex items-center justify-center gap-1 cursor-pointer font-normal"
                    title="Add another column"
                  >
                    <Plus className="w-3 h-3 text-brand-primary" />
                    <span>Add Column</span>
                  </button>
                </th>

                {/* Action buttons header */}
                <th className="p-2 w-20 text-center font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-[#2C2C2C] text-slate-700 dark:text-slate-300">
              {/* CLEAN STATE: No Columns Defined */}
              {visibleColumns.length === 0 ? (
                <tr>
                  <td colSpan={3} className="p-12 text-center text-slate-400">
                    <div className="flex flex-col items-center justify-center gap-3 max-w-md mx-auto">
                      <div className="w-12 h-12 rounded-full bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 flex items-center justify-center">
                        <Columns className="w-6 h-6 text-brand-primary" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-slate-800 dark:text-slate-100 text-sm">
                          Clean Recipient List State
                        </h4>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                          No columns or fields are currently pre-inserted. You can create your own custom fields, select from standard Word fields, or import a spreadsheet.
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setIsAddingCustomField(true)}
                          className="px-3 py-1.5 bg-brand-primary hover:bg-brand-primary-hover text-white rounded font-medium text-xs cursor-pointer shadow-xs flex items-center gap-1.5"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add Field...</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setIsCustomizeColumnsOpen(true)}
                          className="px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 dark:bg-[#2A2A2A] dark:border-slate-600 dark:text-slate-200 rounded font-medium text-xs cursor-pointer shadow-2xs flex items-center gap-1.5"
                        >
                          <Columns className="w-3.5 h-3.5 text-brand-primary" />
                          <span>Customize Columns...</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleLoadStandardColumns}
                          className="px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 dark:bg-[#2A2A2A] dark:border-slate-600 dark:text-slate-200 rounded font-medium text-xs cursor-pointer shadow-2xs flex items-center gap-1.5"
                        >
                          <Settings2 className="w-3.5 h-3.5 text-[#185ABD]" />
                          <span>Use Standard Fields</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleLoadSampleData}
                          className="px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 dark:bg-[#2A2A2A] dark:border-slate-600 dark:text-slate-200 rounded font-medium text-xs cursor-pointer shadow-2xs flex items-center gap-1.5"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-brand-primary" />
                          <span>Sample Contacts</span>
                        </button>
                      </div>
                    </div>
                  </td>
                </tr>
              ) : sortedRecipients.length === 0 ? (
                /* No recipients in list or search filter */
                <tr>
                  <td colSpan={visibleColumns.length + 2} className="p-12 text-center text-slate-400">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Users className="w-10 h-10 text-slate-300 dark:text-slate-600" />
                      <span className="font-semibold text-slate-700 dark:text-slate-200 text-sm">
                        {draftRecipients.length === 0
                          ? 'No recipients in mailing list yet'
                          : 'No recipients match current search or filter'}
                      </span>
                      <p className="text-[11px] text-slate-500 max-w-sm">
                        {draftRecipients.length === 0
                          ? 'Click "New Entry" above to add people manually, or import from CSV.'
                          : 'Try adjusting your search terms or clearing the filter.'}
                      </p>
                      {draftRecipients.length === 0 && (
                        <div className="flex gap-2 mt-2">
                          <button
                            type="button"
                            onClick={() => setIsAddingNew(true)}
                            className="px-3 py-1.5 bg-brand-primary hover:bg-brand-primary-hover text-white rounded font-medium text-xs cursor-pointer shadow-xs flex items-center gap-1.5"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add First Recipient</span>
                          </button>
                          <button
                            type="button"
                            onClick={handleLoadSampleData}
                            className="px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 dark:bg-[#2A2A2A] dark:border-slate-600 dark:text-slate-200 rounded font-medium text-xs cursor-pointer shadow-2xs flex items-center gap-1.5"
                          >
                            <Sparkles className="w-3.5 h-3.5 text-brand-primary" />
                            <span>Load Sample Contacts</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                /* Recipients Table Rows */
                sortedRecipients.map((rec) => {
                  const isSelected = rec.selected !== false;
                  const isEditing = editingRowId === rec.id;
                  const isDuplicate = duplicateIdSet.has(rec.id);

                  // INLINE EDITING ROW
                  if (isEditing) {
                    return (
                      <tr key={rec.id} className="bg-blue-50/90 dark:bg-blue-950/60 ring-2 ring-brand-primary z-20">
                        {/* Checkbox */}
                        <td className="p-1 text-center border-r border-slate-200 dark:border-[#333]">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => toggleSelectRecipient(rec.id)}
                            className="accent-brand-primary cursor-pointer"
                          />
                        </td>

                        {/* Dynamic Input Cells for Visible Columns */}
                        {visibleColumns.map((col, cIdx) => (
                          <td key={col.id} className="p-1 border-r border-slate-200 dark:border-[#333]">
                            <input
                              type="text"
                              value={editRowData[col.id] || ''}
                              onChange={(e) =>
                                setEditRowData({ ...editRowData, [col.id]: e.target.value })
                              }
                              autoFocus={cIdx === 0}
                              className="w-full px-1.5 py-0.5 border border-brand-primary bg-white dark:bg-[#1E1E1E] text-slate-800 dark:text-slate-100 rounded text-xs focus:outline-none"
                              placeholder={col.label}
                            />
                          </td>
                        ))}

                        {/* Blank cell for Add Column column */}
                        <td className="p-1 border-r border-slate-200 dark:border-[#333] text-center text-slate-300">
                          —
                        </td>

                        {/* Save / Cancel Inline Edit */}
                        <td className="p-1 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              type="button"
                              onClick={handleSaveInlineEdit}
                              className="p-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded cursor-pointer"
                              title="Save Changes"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={handleCancelInlineEdit}
                              className="p-1 bg-slate-300 hover:bg-slate-400 text-slate-700 rounded cursor-pointer"
                              title="Cancel Editing"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  }

                  // NORMAL DISPLAY ROW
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
                      {/* Row Checkbox */}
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

                      {/* Dynamic Cells for Visible Columns */}
                      {visibleColumns.map((col) => {
                        const val = (rec as any)[col.id];
                        const isMissingEmail = col.id === 'email' && (!val || !String(val).trim());

                        return (
                          <td
                            key={col.id}
                            className="p-2 border-r border-slate-200 dark:border-[#2C2C2C] truncate font-sans text-slate-700 dark:text-slate-300"
                            title={val ? String(val) : ''}
                          >
                            {val !== undefined && val !== null && String(val) !== '' ? (
                              <div className="flex items-center gap-1.5 truncate">
                                <span className="truncate">{String(val)}</span>
                                {col.id === 'firstName' && isDuplicate && (
                                  <span className="px-1 py-0.2 bg-amber-200 text-amber-800 dark:bg-amber-900/60 dark:text-amber-300 rounded text-[9px] font-semibold shrink-0">
                                    Dupe
                                  </span>
                                )}
                              </div>
                            ) : isMissingEmail ? (
                              <span className="text-amber-600 dark:text-amber-400 text-[10px] italic">No email</span>
                            ) : (
                              <span className="text-slate-300 dark:text-slate-600">—</span>
                            )}
                          </td>
                        );
                      })}

                      {/* Add Column column blank cell */}
                      <td className="p-2 border-r border-slate-200 dark:border-[#2C2C2C] text-center text-slate-300">
                        —
                      </td>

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
            <span className="text-blue-600 dark:text-blue-400 font-medium">
              • {visibleColumns.length} active column{visibleColumns.length !== 1 ? 's' : ''} ({columns.length} total)
            </span>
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

        {/* ========================================================= */}
        {/* CUSTOMIZE ADDRESS LIST / SELECT FIELDS MODAL (MS WORD PARITY) */}
        {/* ========================================================= */}
        {isCustomizeColumnsOpen && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-[1px] flex items-center justify-center z-60 p-4 animate-in fade-in duration-100">
            <div className="bg-[#FAF9F8] dark:bg-[#252526] border border-slate-300 dark:border-[#3C3C3C] rounded-lg shadow-2xl w-full max-w-xl flex flex-col overflow-hidden text-xs">
              {/* Modal Header */}
              <div className="flex items-center justify-between px-4 py-2.5 bg-dialog-header-bg text-dialog-header-text border-b border-dialog-border select-none">
                <div className="flex items-center gap-2">
                  <Columns className="w-4 h-4 text-brand-primary" />
                  <h4 className="font-semibold text-xs text-dialog-header-text">
                    Customize Address List Columns & Fields
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => setIsCustomizeColumnsOpen(false)}
                  className="w-6 h-6 flex items-center justify-center rounded text-dialog-text-muted hover:text-dialog-text hover:bg-black/5 dark:hover:bg-white/10"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-4 space-y-3">
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-[11px]">
                  Check or uncheck fields to show or hide them in the recipient editor. Add new fields, rename, or permanently delete unwanted columns:
                </p>

                <div className="flex gap-3">
                  {/* Field listbox */}
                  <div className="flex-1 border border-slate-300 dark:border-[#3C3C3C] rounded-md bg-white dark:bg-[#1E1E1E] max-h-64 overflow-y-auto divide-y divide-slate-100 dark:divide-[#2C2C2C]">
                    {columns.length === 0 ? (
                      <div className="p-6 text-center text-slate-400">
                        <p className="font-medium text-slate-600 dark:text-slate-300">No columns defined</p>
                        <p className="text-[10px] text-slate-400 mt-1">
                          Click "Add..." or "Load Standard Fields" to get started.
                        </p>
                      </div>
                    ) : (
                      columns.map((col, idx) => {
                        const isSelectedInModal = selectedColumnInModal === col.id;
                        const isRenaming = renamingColId === col.id;

                        return (
                          <div
                            key={col.id}
                            onClick={() => setSelectedColumnInModal(col.id)}
                            className={`flex items-center justify-between px-3 py-1.5 transition cursor-pointer select-none ${
                              isSelectedInModal
                                ? 'bg-blue-100/70 dark:bg-blue-950/60 text-brand-primary font-medium'
                                : 'hover:bg-slate-50 dark:hover:bg-[#2A2A2A] text-slate-700 dark:text-slate-200'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 flex-1 min-w-0">
                              {/* Checkbox to Select / Unselect field */}
                              <input
                                type="checkbox"
                                checked={col.visible}
                                onChange={(e) => {
                                  e.stopPropagation();
                                  toggleColumnVisibility(col.id);
                                }}
                                className="accent-brand-primary cursor-pointer shrink-0"
                                title={col.visible ? 'Unselect / Hide field' : 'Select / Show field'}
                              />

                              {isRenaming ? (
                                <input
                                  type="text"
                                  value={renameValue}
                                  onChange={(e) => setRenameValue(e.target.value)}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') handleRenameColumn(col.id, renameValue);
                                    if (e.key === 'Escape') setRenamingColId(null);
                                  }}
                                  autoFocus
                                  className="px-1.5 py-0.5 border border-brand-primary rounded bg-white dark:bg-[#1E1E1E] text-slate-800 dark:text-slate-100 text-xs flex-1"
                                />
                              ) : (
                                <span className={`truncate text-xs ${!col.visible ? 'opacity-40 line-through' : ''}`}>
                                  {col.label}
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-1 shrink-0 ml-2">
                              {isRenaming ? (
                                <button
                                  type="button"
                                  onClick={() => handleRenameColumn(col.id, renameValue)}
                                  className="p-1 text-emerald-600 hover:bg-emerald-50 rounded"
                                  title="Confirm Rename"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                </button>
                              ) : (
                                <>
                                  <span className="text-[10px] text-slate-400 font-mono">#{idx + 1}</span>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleDeleteColumn(col.id, col.label);
                                    }}
                                    className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded cursor-pointer"
                                    title="Delete this column"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </>
                              )}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* Right side command buttons */}
                  <div className="flex flex-col gap-1.5 w-36 shrink-0">
                    <button
                      type="button"
                      onClick={() => setIsAddingCustomField(true)}
                      className="px-3 py-1.5 bg-brand-primary hover:bg-brand-primary-hover text-white rounded font-medium text-xs cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add...</span>
                    </button>

                    <button
                      type="button"
                      disabled={!selectedColumnInModal}
                      onClick={() => {
                        if (selectedColumnInModal) {
                          handleDeleteColumn(selectedColumnInModal);
                        }
                      }}
                      className="px-3 py-1.5 bg-white hover:bg-rose-50 border border-slate-300 hover:border-rose-300 text-slate-700 hover:text-rose-700 disabled:opacity-40 rounded font-medium text-xs cursor-pointer shadow-2xs flex items-center justify-center gap-1.5 dark:bg-[#2A2A2A] dark:border-slate-600 dark:text-slate-200"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                      <span>Delete</span>
                    </button>

                    <button
                      type="button"
                      disabled={!selectedColumnInModal}
                      onClick={() => {
                        if (selectedColumnInModal) {
                          const col = columns.find((c) => c.id === selectedColumnInModal);
                          if (col) {
                            setRenamingColId(col.id);
                            setRenameValue(col.label);
                          }
                        }
                      }}
                      className="px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 disabled:opacity-40 rounded font-medium text-xs cursor-pointer shadow-2xs flex items-center justify-center gap-1.5 dark:bg-[#2A2A2A] dark:border-slate-600 dark:text-slate-200"
                    >
                      <Edit2 className="w-3.5 h-3.5 text-brand-primary" />
                      <span>Rename...</span>
                    </button>

                    <div className="h-px bg-slate-200 dark:bg-slate-700 my-0.5" />

                    <button
                      type="button"
                      disabled={!selectedColumnInModal || columns.findIndex((c) => c.id === selectedColumnInModal) <= 0}
                      onClick={() => {
                        if (selectedColumnInModal) handleMoveColumn(selectedColumnInModal, 'up');
                      }}
                      className="px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 disabled:opacity-40 rounded font-medium text-xs cursor-pointer shadow-2xs flex items-center justify-center gap-1.5 dark:bg-[#2A2A2A] dark:border-slate-600 dark:text-slate-200"
                    >
                      <MoveUp className="w-3.5 h-3.5 text-slate-600" />
                      <span>Move Up</span>
                    </button>

                    <button
                      type="button"
                      disabled={
                        !selectedColumnInModal ||
                        columns.findIndex((c) => c.id === selectedColumnInModal) >= columns.length - 1
                      }
                      onClick={() => {
                        if (selectedColumnInModal) handleMoveColumn(selectedColumnInModal, 'down');
                      }}
                      className="px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 disabled:opacity-40 rounded font-medium text-xs cursor-pointer shadow-2xs flex items-center justify-center gap-1.5 dark:bg-[#2A2A2A] dark:border-slate-600 dark:text-slate-200"
                    >
                      <MoveDown className="w-3.5 h-3.5 text-slate-600" />
                      <span>Move Down</span>
                    </button>
                  </div>
                </div>

                {/* Quick Presets & Bulk Actions */}
                <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleSelectAllColumns(true)}
                      className="px-2 py-1 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 rounded text-[11px] cursor-pointer dark:bg-[#2A2A2A] dark:border-slate-600 dark:text-slate-200"
                    >
                      Select All
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSelectAllColumns(false)}
                      className="px-2 py-1 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 rounded text-[11px] cursor-pointer dark:bg-[#2A2A2A] dark:border-slate-600 dark:text-slate-200"
                    >
                      Unselect All
                    </button>
                    <button
                      type="button"
                      onClick={handleClearAllColumns}
                      className="px-2 py-1 bg-white hover:bg-rose-50 border border-slate-300 text-rose-600 rounded text-[11px] cursor-pointer dark:bg-[#2A2A2A] dark:border-slate-600"
                    >
                      Clear All (Clean)
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleLoadStandardColumns}
                    className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-[#185ABD] border border-blue-200 rounded text-[11px] font-semibold cursor-pointer dark:bg-blue-950/40 dark:border-blue-800 dark:text-blue-300"
                  >
                    Reset to Standard Fields
                  </button>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="px-4 py-2.5 bg-slate-100 dark:bg-[#202020] border-t border-dialog-border flex justify-end">
                <button
                  type="button"
                  onClick={() => setIsCustomizeColumnsOpen(false)}
                  className="px-5 py-1.5 bg-brand-primary hover:bg-brand-primary-hover text-white rounded font-semibold text-xs cursor-pointer shadow-xs"
                >
                  OK
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
