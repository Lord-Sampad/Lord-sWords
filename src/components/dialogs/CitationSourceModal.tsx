import React, { useState, useEffect } from 'react';
import { X, Book, Plus, Trash2, Edit2, Copy, Check, Quote, Globe, FileText } from 'lucide-react';
import { TauriDocxService } from '../../services/tauriDocxService';
import { CitationSource } from '../../types/document';
import { useDocumentStore } from '../../store/documentStore';

interface CitationSourceModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'manage' | 'create';
  onCitationInserted?: () => void;
}

export const CitationSourceModal: React.FC<CitationSourceModalProps> = ({
  isOpen,
  onClose,
  initialMode = 'manage',
  onCitationInserted,
}) => {
  const [sources, setSources] = useState<CitationSource[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState<boolean>(initialMode === 'create');
  const [activeStyle, setActiveStyle] = useState<string>('APA');

  // Form state
  const [formData, setFormData] = useState<CitationSource>({
    id: `src-${Date.now()}`,
    type: 'book',
    author: '',
    title: '',
    year: new Date().getFullYear().toString(),
    city: '',
    publisher: '',
    journalName: '',
    volume: '',
    issue: '',
    pages: '',
    url: '',
  });

  useEffect(() => {
    if (isOpen) {
      const eng = TauriDocxService.getEngine();
      const currentSources = Object.values(eng.document.citations || {});
      setSources(currentSources);
      setActiveStyle(eng.document.citation_style || 'APA');
      if (currentSources.length > 0 && !selectedId) {
        setSelectedId(currentSources[0].id);
      }
      if (initialMode === 'create') {
        setIsEditing(true);
        setFormData({
          id: `src-${Date.now()}`,
          type: 'book',
          author: '',
          title: '',
          year: new Date().getFullYear().toString(),
          city: '',
          publisher: '',
          journalName: '',
          volume: '',
          issue: '',
          pages: '',
          url: '',
        });
      } else {
        setIsEditing(false);
      }
    }
  }, [isOpen, initialMode]);

  if (!isOpen) return null;

  const handleSaveSource = () => {
    if (!formData.author.trim() || !formData.title.trim()) {
      useDocumentStore.getState().showMessageBox({ title: 'Citation Source', message: 'Please provide at least an Author and Title for the citation source.', type: 'warning' });
      return;
    }

    TauriDocxService.addCitationSource(formData);
    const eng = TauriDocxService.getEngine();
    const updated = Object.values(eng.document.citations || {});
    setSources(updated);
    setSelectedId(formData.id);
    setIsEditing(false);
  };

  const handleDeleteSource = (id: string) => {
    const eng = TauriDocxService.getEngine();
    if (eng.document.citations) {
      delete eng.document.citations[id];
    }
    const updated = Object.values(eng.document.citations || {});
    setSources(updated);
    if (selectedId === id) {
      setSelectedId(updated[0]?.id || null);
    }
  };

  const dispatchCanvasRefresh = (scrollToCaret = true) => {
    window.dispatchEvent(
      new CustomEvent('signetword:canvas-updated', {
        detail: { pages: TauriDocxService.getEngine().pages, scrollToCaret },
      })
    );
  };

  const handleInsertSelected = () => {
    if (!selectedId) return;
    TauriDocxService.setCitationStyle(activeStyle);
    TauriDocxService.insertCitation(selectedId, activeStyle);
    dispatchCanvasRefresh(true);
    if (onCitationInserted) onCitationInserted();
    onClose();
  };

  const selectedSource = sources.find((s) => s.id === selectedId);

  const formatPreview = (src: CitationSource, style: string) => {
    if (style === 'APA') {
      return `${src.author || 'Author'} (${src.year || 'n.d.'}). ${src.title || 'Title'}. ${
        src.publisher ? `${src.publisher}.` : ''
      } ${src.journalName ? `${src.journalName}, ${src.volume || '1'}(${src.issue || '1'}), ${src.pages || 'pp'}.` : ''}`;
    } else if (style === 'MLA') {
      return `${src.author || 'Author'}. "${src.title || 'Title'}." ${
        src.journalName || src.publisher || 'Print'
      }, ${src.year || 'n.d.'}.`;
    } else if (style === 'IEEE') {
      return `[1] ${src.author || 'Author'}, "${src.title || 'Title'}," ${
        src.journalName || src.publisher || ''
      }, ${src.year || 'n.d.'}.`;
    } else {
      return `${src.author || 'Author'} (${src.year || 'n.d.'}). ${src.title || 'Title'}. ${src.publisher || ''}.`;
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs select-none">
      <div className="bg-white dark:bg-[#1E1E1E] text-slate-800 dark:text-slate-100 rounded-lg shadow-2xl border border-slate-300 dark:border-[#333] w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="bg-dialog-header-bg text-dialog-header-text border-b border-dialog-border px-4 py-2.5 flex items-center justify-between select-none">
          <div className="flex items-center gap-2">
            <Book className="w-4 h-4 text-brand-primary shrink-0" />
            <span className="font-semibold text-xs tracking-wide">
              {isEditing ? 'Create / Edit Citation Source' : 'Manage Citation Sources'}
            </span>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded text-dialog-text-muted hover:text-dialog-text hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 flex-1 overflow-y-auto space-y-4 text-xs">
          {isEditing ? (
            /* Editing / Creating Form */
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Type of Source
                  </label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                    className="w-full px-2.5 py-1.5 bg-white dark:bg-[#2A2A2A] border border-slate-300 dark:border-slate-700 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  >
                    <option value="book">Book</option>
                    <option value="journal">Journal Article</option>
                    <option value="article">Article in a Periodical</option>
                    <option value="conference">Conference Proceedings</option>
                    <option value="report">Report</option>
                    <option value="website">Website</option>
                    <option value="misc">Miscellaneous</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Author (Last, First)
                  </label>
                  <input
                    type="text"
                    value={formData.author}
                    onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                    placeholder="e.g. Smith, John"
                    className="w-full px-2.5 py-1.5 bg-white dark:bg-[#2A2A2A] border border-slate-300 dark:border-slate-700 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Title
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Principles of Modern Computing"
                  className="w-full px-2.5 py-1.5 bg-white dark:bg-[#2A2A2A] border border-slate-300 dark:border-slate-700 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Year
                  </label>
                  <input
                    type="text"
                    value={formData.year}
                    onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                    placeholder="2024"
                    className="w-full px-2.5 py-1.5 bg-white dark:bg-[#2A2A2A] border border-slate-300 dark:border-slate-700 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    City / Location
                  </label>
                  <input
                    type="text"
                    value={formData.city || ''}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    placeholder="New York"
                    className="w-full px-2.5 py-1.5 bg-white dark:bg-[#2A2A2A] border border-slate-300 dark:border-slate-700 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Publisher / Organization
                  </label>
                  <input
                    type="text"
                    value={formData.publisher || ''}
                    onChange={(e) => setFormData({ ...formData, publisher: e.target.value })}
                    placeholder="Academic Press"
                    className="w-full px-2.5 py-1.5 bg-white dark:bg-[#2A2A2A] border border-slate-300 dark:border-slate-700 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>

              {formData.type === 'journal' && (
                <div className="grid grid-cols-4 gap-2 pt-1 border-t border-slate-200 dark:border-slate-700">
                  <div className="col-span-2">
                    <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Journal Name
                    </label>
                    <input
                      type="text"
                      value={formData.journalName || ''}
                      onChange={(e) => setFormData({ ...formData, journalName: e.target.value })}
                      placeholder="Journal of Computer Science"
                      className="w-full px-2.5 py-1.5 bg-white dark:bg-[#2A2A2A] border border-slate-300 dark:border-slate-700 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Volume / Issue
                    </label>
                    <input
                      type="text"
                      value={formData.volume || ''}
                      onChange={(e) => setFormData({ ...formData, volume: e.target.value })}
                      placeholder="Vol 12, No 3"
                      className="w-full px-2.5 py-1.5 bg-white dark:bg-[#2A2A2A] border border-slate-300 dark:border-slate-700 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Pages
                    </label>
                    <input
                      type="text"
                      value={formData.pages || ''}
                      onChange={(e) => setFormData({ ...formData, pages: e.target.value })}
                      placeholder="45-67"
                      className="w-full px-2.5 py-1.5 bg-white dark:bg-[#2A2A2A] border border-slate-300 dark:border-slate-700 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                </div>
              )}

              {formData.type === 'website' && (
                <div className="pt-1 border-t border-slate-200 dark:border-slate-700">
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    URL / Web Address
                  </label>
                  <input
                    type="text"
                    value={formData.url || ''}
                    onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                    placeholder="https://example.org/article"
                    className="w-full px-2.5 py-1.5 bg-white dark:bg-[#2A2A2A] border border-slate-300 dark:border-slate-700 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              )}

              {/* Form Buttons */}
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-3.5 py-1.5 rounded border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 font-medium"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveSource}
                  className="px-4 py-1.5 rounded bg-[#185ABD] hover:bg-[#154fa8] text-white font-medium shadow-xs"
                >
                  Save Source
                </button>
              </div>
            </div>
          ) : (
            /* Sources List View */
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="font-semibold text-slate-800 dark:text-slate-200">
                  Document Citation Sources ({sources.length})
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-slate-500 dark:text-slate-400">Style:</span>
                  <select
                    value={activeStyle}
                    onChange={(e) => {
                      setActiveStyle(e.target.value);
                      TauriDocxService.setCitationStyle(e.target.value);
                      dispatchCanvasRefresh(false);
                    }}
                    className="px-2 py-1 bg-white dark:bg-[#2A2A2A] border border-slate-300 dark:border-slate-700 rounded"
                  >
                    <option value="APA">APA</option>
                    <option value="MLA">MLA</option>
                    <option value="Chicago">Chicago</option>
                    <option value="IEEE">IEEE</option>
                  </select>
                  <button
                    onClick={() => {
                      setFormData({
                        id: `src-${Date.now()}`,
                        type: 'book',
                        author: '',
                        title: '',
                        year: new Date().getFullYear().toString(),
                        city: '',
                        publisher: '',
                        journalName: '',
                        volume: '',
                        issue: '',
                        pages: '',
                        url: '',
                      });
                      setIsEditing(true);
                    }}
                    className="px-2.5 py-1 bg-blue-50 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300 hover:bg-blue-100 rounded border border-blue-200 dark:border-blue-800 font-medium flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>New Source</span>
                  </button>
                </div>
              </div>

              {/* List */}
              <div className="border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden max-h-56 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                {sources.length === 0 ? (
                  <div className="p-6 text-center text-slate-400">
                    No citation sources added yet. Click "+ New Source" to create one.
                  </div>
                ) : (
                  sources.map((src) => (
                    <div
                      key={src.id}
                      onClick={() => setSelectedId(src.id)}
                      className={`p-3 flex items-center justify-between cursor-pointer transition ${
                        selectedId === src.id
                          ? 'bg-blue-50/80 dark:bg-blue-950/40 border-l-4 border-l-[#185ABD]'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        {selectedId === src.id && (
                          <Check className="w-4 h-4 text-[#185ABD] shrink-0 mt-0.5" />
                        )}
                        <div>
                          <div className="font-semibold text-slate-800 dark:text-slate-200">
                            {src.author} ({src.year}) — <span className="italic">{src.title}</span>
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 capitalize">
                            Type: {src.type} {src.publisher ? `• ${src.publisher}` : ''}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setFormData(src);
                            setIsEditing(true);
                          }}
                          className="p-1 hover:bg-slate-200 dark:hover:bg-slate-700 rounded text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                          title="Edit Source"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteSource(src.id);
                          }}
                          className="p-1 hover:bg-red-100 dark:hover:bg-red-950 rounded text-red-500"
                          title="Delete Source"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Preview Box */}
              {selectedSource && (
                <div className="bg-slate-50 dark:bg-[#121212] border border-slate-200 dark:border-slate-700 rounded-lg p-3.5 space-y-2">
                  <div className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                    {activeStyle} Bibliography Preview
                  </div>
                  <div className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed font-serif">
                    {formatPreview(selectedSource, activeStyle)}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    Inline Citation Format:{' '}
                    <span className="font-semibold text-blue-600 dark:text-blue-400">
                      {activeStyle === 'IEEE'
                        ? '[1]'
                        : `(${selectedSource.author.split(',')[0]}, ${selectedSource.year})`}
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-slate-100 dark:bg-[#252526] px-4 py-2.5 flex items-center justify-between border-t border-slate-200 dark:border-slate-700">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            {sources.length} sources registered
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-3.5 py-1.5 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#2A2A2A] hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-medium text-xs transition"
            >
              Close
            </button>
            {!isEditing && selectedSource && (
              <button
                onClick={handleInsertSelected}
                className="px-4 py-1.5 rounded bg-[#185ABD] hover:bg-[#154fa8] text-white font-medium text-xs shadow-xs transition flex items-center gap-1.5"
              >
                <Quote className="w-3.5 h-3.5" />
                <span>Insert Citation into Text</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
