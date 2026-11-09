import React, { useState, useEffect } from 'react';
import { X, Users, Search, Plus, Trash2, Download, Upload, CheckSquare, Square, Filter } from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';
import { RecipientItem } from '../../types/document';

export const MailMergeRecipientsDialog: React.FC = () => {
  const {
    isRecipientListOpen,
    setRecipientListOpen,
    recipients,
    setRecipients,
    addRecipient,
    deleteRecipient,
  } = useDocumentStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(
    () => new Set(recipients.filter((r) => r.selected !== false).map((r) => r.id))
  );

  useEffect(() => {
    if (isRecipientListOpen) {
      setSelectedIds(new Set(recipients.filter((r) => r.selected !== false).map((r) => r.id)));
      setSearchQuery('');
    }
  }, [isRecipientListOpen, recipients]);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [newFirstName, setNewFirstName] = useState('');
  const [newLastName, setNewLastName] = useState('');
  const [newCompany, setNewCompany] = useState('');
  const [newAddress, setNewAddress] = useState('');
  const [newCity, setNewCity] = useState('');
  const [newState, setNewState] = useState('');
  const [newZip, setNewZip] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPhone, setNewPhone] = useState('');

  if (!isRecipientListOpen) return null;

  const filteredRecipients = recipients.filter((r) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      r.firstName.toLowerCase().includes(q) ||
      r.lastName.toLowerCase().includes(q) ||
      (r.company && r.company.toLowerCase().includes(q)) ||
      (r.city && r.city.toLowerCase().includes(q)) ||
      (r.email && r.email.toLowerCase().includes(q))
    );
  });

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSelectAll = (select: boolean) => {
    if (select) {
      setSelectedIds(new Set(recipients.map((r) => r.id)));
    } else {
      setSelectedIds(new Set());
    }
  };

  const handleSaveAndClose = () => {
    const updated = recipients.map((r) => ({
      ...r,
      selected: selectedIds.has(r.id),
    }));
    setRecipients(updated);
    setRecipientListOpen(false);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFirstName.trim()) return;

    const newRec: RecipientItem = {
      id: `rec-${Date.now()}`,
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
    };

    addRecipient(newRec);
    setSelectedIds((prev) => new Set([...prev, newRec.id]));

    // Reset form
    setNewFirstName('');
    setNewLastName('');
    setNewCompany('');
    setNewAddress('');
    setNewCity('');
    setNewState('');
    setNewZip('');
    setNewEmail('');
    setNewPhone('');
    setIsAddingNew(false);
  };

  const handleExportCsv = () => {
    const headers = ['First Name', 'Last Name', 'Company', 'Address', 'City', 'State', 'ZIP', 'Email', 'Phone'];
    const rows = recipients.map((r) => [
      `"${r.firstName || ''}"`,
      `"${r.lastName || ''}"`,
      `"${r.company || ''}"`,
      `"${r.address1 || ''}"`,
      `"${r.city || ''}"`,
      `"${r.state || ''}"`,
      `"${r.zipCode || ''}"`,
      `"${r.email || ''}"`,
      `"${r.phone || ''}"`,
    ]);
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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs select-none">
      <div className="bg-[#F3F2F1] border border-slate-400 rounded-lg shadow-2xl w-[860px] max-w-[95vw] flex flex-col font-sans text-xs animate-in zoom-in-95 duration-150">
        {/* Title Bar */}
        <div className="flex items-center justify-between px-3 py-2 bg-gradient-to-r from-slate-100 to-slate-200 border-b border-slate-300 rounded-t-lg">
          <div className="flex items-center gap-2 font-semibold text-slate-800 text-sm">
            <Users className="w-4 h-4 text-[#185ABD]" />
            <span>Mail Merge Recipients</span>
          </div>
          <button
            onClick={() => setRecipientListOpen(false)}
            className="p-1 hover:bg-slate-300 rounded text-slate-600 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Toolbar Header */}
        <div className="p-3 bg-white border-b border-slate-200 flex items-center justify-between gap-3 dark:bg-[#1E1E1E] dark:border-slate-700">
          <div className="relative flex-1 max-w-xs">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Filter by name, company, city, email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1 bg-slate-50 border border-slate-300 rounded text-xs focus:outline-none focus:border-[#185ABD] focus:bg-white dark:bg-[#202020] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-[#383838] transition"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => handleSelectAll(true)}
              className="flex items-center gap-1 px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-300 rounded text-slate-700 cursor-pointer shadow-2xs dark:bg-[#2A2A2A] dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <CheckSquare className="w-3.5 h-3.5 text-[#185ABD]" />
              <span>Select All</span>
            </button>
            <button
              onClick={() => handleSelectAll(false)}
              className="flex items-center gap-1 px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-300 rounded text-slate-700 cursor-pointer shadow-2xs dark:bg-[#2A2A2A] dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Square className="w-3.5 h-3.5 text-slate-400" />
              <span>Clear All</span>
            </button>
            <button
              onClick={() => setIsAddingNew(true)}
              className="flex items-center gap-1 px-2.5 py-1 bg-[#185ABD] dark:bg-[#2B2B2B] text-white dark:border-b dark:border-[#383838] hover:bg-[#114A9B] text-white rounded font-medium cursor-pointer shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Entry</span>
            </button>
            <button
              onClick={handleExportCsv}
              className="flex items-center gap-1 px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-300 rounded text-slate-700 cursor-pointer shadow-2xs dark:bg-[#2A2A2A] dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-700"
              title="Export recipient list to CSV"
            >
              <Download className="w-3.5 h-3.5 text-emerald-600" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* New Entry Form Accordion */}
        {isAddingNew && (
          <form onSubmit={handleAddSubmit} className="p-3 bg-blue-50/70 border-b border-blue-200 space-y-2">
            <div className="font-semibold text-slate-800 text-[11px] flex items-center justify-between">
              <span>Add New Mail Merge Recipient</span>
              <button
                type="button"
                onClick={() => setIsAddingNew(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </div>
            <div className="grid grid-cols-4 gap-2">
              <input
                type="text"
                placeholder="First Name *"
                required
                value={newFirstName}
                onChange={(e) => setNewFirstName(e.target.value)}
                className="bg-white border border-slate-300 rounded px-2 py-1 text-xs"
              />
              <input
                type="text"
                placeholder="Last Name"
                value={newLastName}
                onChange={(e) => setNewLastName(e.target.value)}
                className="bg-white border border-slate-300 rounded px-2 py-1 text-xs"
              />
              <input
                type="text"
                placeholder="Company"
                value={newCompany}
                onChange={(e) => setNewCompany(e.target.value)}
                className="bg-white border border-slate-300 rounded px-2 py-1 text-xs"
              />
              <input
                type="email"
                placeholder="Email Address"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                className="bg-white border border-slate-300 rounded px-2 py-1 text-xs"
              />
              <input
                type="text"
                placeholder="Address Line 1"
                value={newAddress}
                onChange={(e) => setNewAddress(e.target.value)}
                className="bg-white border border-slate-300 rounded px-2 py-1 text-xs"
              />
              <input
                type="text"
                placeholder="City"
                value={newCity}
                onChange={(e) => setNewCity(e.target.value)}
                className="bg-white border border-slate-300 rounded px-2 py-1 text-xs"
              />
              <input
                type="text"
                placeholder="State (e.g. WA)"
                value={newState}
                onChange={(e) => setNewState(e.target.value)}
                className="bg-white border border-slate-300 rounded px-2 py-1 text-xs"
              />
              <input
                type="text"
                placeholder="ZIP Code"
                value={newZip}
                onChange={(e) => setNewZip(e.target.value)}
                className="bg-white border border-slate-300 rounded px-2 py-1 text-xs"
              />
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setIsAddingNew(false)}
                className="px-3 py-1 bg-white border border-slate-300 rounded text-slate-700 hover:bg-slate-100 dark:bg-[#2A2A2A] dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1 bg-[#185ABD] dark:bg-[#2B2B2B] text-white dark:border-b dark:border-[#383838] text-white rounded font-medium hover:bg-[#114A9B]"
              >
                Save Recipient
              </button>
            </div>
          </form>
        )}

        {/* Recipients Data Grid Table */}
        <div className="flex-1 overflow-auto max-h-[380px] bg-white">
          <table className="w-full border-collapse text-left">
            <thead className="bg-slate-100 sticky top-0 border-b border-slate-300 text-slate-700 font-semibold z-10">
              <tr>
                <th className="p-2 w-8 text-center border-r border-slate-200">
                  <input
                    type="checkbox"
                    checked={selectedIds.size === recipients.length && recipients.length > 0}
                    onChange={(e) => handleSelectAll(e.target.checked)}
                    className="accent-[#185ABD] cursor-pointer"
                  />
                </th>
                <th className="p-2 border-r border-slate-200">First Name</th>
                <th className="p-2 border-r border-slate-200">Last Name</th>
                <th className="p-2 border-r border-slate-200">Company</th>
                <th className="p-2 border-r border-slate-200">Address 1</th>
                <th className="p-2 border-r border-slate-200">City</th>
                <th className="p-2 border-r border-slate-200">State</th>
                <th className="p-2 border-r border-slate-200">ZIP</th>
                <th className="p-2 border-r border-slate-200">Email</th>
                <th className="p-2 w-10 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-slate-700">
              {filteredRecipients.length === 0 ? (
                <tr>
                  <td colSpan={10} className="p-8 text-center text-slate-400">
                    <div className="flex flex-col items-center justify-center gap-1.5">
                      <Users className="w-8 h-8 text-slate-300" />
                      <span className="font-semibold text-slate-600 text-xs">No recipients in list</span>
                      <span className="text-[11px] text-slate-400">Click &quot;Add Recipient&quot; or &quot;Import CSV&quot; to build your mailing list.</span>
                    </div>
                  </td>
                </tr>
              ) : filteredRecipients.map((rec) => {
                const isSelected = selectedIds.has(rec.id);
                return (
                  <tr
                    key={rec.id}
                    onClick={() => toggleSelect(rec.id)}
                    className={`transition cursor-pointer ${
                      isSelected
                        ? 'bg-blue-50/70 border-l-4 border-l-[#185ABD] text-slate-900 font-medium'
                        : 'bg-slate-50/50 opacity-60 hover:opacity-100 hover:bg-slate-100'
                    }`}
                  >
                    <td className="p-2 text-center border-r border-slate-100">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSelect(rec.id)}
                        className="accent-[#185ABD] cursor-pointer"
                      />
                    </td>
                    <td className="p-2 font-medium border-r border-slate-100">{rec.firstName}</td>
                    <td className="p-2 border-r border-slate-100">{rec.lastName}</td>
                    <td className="p-2 border-r border-slate-100">{rec.company || '—'}</td>
                    <td className="p-2 border-r border-slate-100">{rec.address1 || '—'}</td>
                    <td className="p-2 border-r border-slate-100">{rec.city || '—'}</td>
                    <td className="p-2 border-r border-slate-100">{rec.state || '—'}</td>
                    <td className="p-2 font-mono border-r border-slate-100">{rec.zipCode || '—'}</td>
                    <td className="p-2 text-slate-500 border-r border-slate-100">{rec.email || '—'}</td>
                    <td className="p-2 text-center">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteRecipient(rec.id);
                        }}
                        className="p-1 hover:bg-rose-100 text-slate-400 hover:text-rose-600 rounded transition cursor-pointer"
                        title="Delete entry"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Footer Statistics & Controls */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-slate-200/80 border-t border-slate-300 rounded-b-lg">
          <div className="text-slate-600 font-mono text-[11px]">
            {selectedIds.size} of {recipients.length} recipients selected for merge
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setRecipientListOpen(false)}
              className="px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 rounded transition cursor-pointer shadow-2xs dark:bg-[#2A2A2A] dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveAndClose}
              className="px-4 py-1.5 bg-[#185ABD] dark:bg-[#2B2B2B] text-white dark:border-b dark:border-[#383838] hover:bg-[#114A9B] text-white rounded font-semibold transition cursor-pointer shadow-xs"
            >
              OK
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
