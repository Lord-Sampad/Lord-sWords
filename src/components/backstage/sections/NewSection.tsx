import React, { useState, useMemo } from 'react';
import {
  FileText,
  Search,
  Plus,
  Briefcase,
  GraduationCap,
  FileSpreadsheet,
  Megaphone,
  CheckSquare,
  Award,
  Layers,
  Sparkles,
} from 'lucide-react';
import { DOCUMENT_TEMPLATES } from '../../../lib/templates';
import { DESIGNED_PAGES } from '../../../lib/designedPages';
import { useDocumentStore } from '../../../store/documentStore';
import { usePluginStore } from '../../../store/pluginStore';
import { useCurlyTemplatesStore, SavedCurlyTemplate } from '../../../store/curlyTemplatesStore';

export interface TemplateCardItem {
  id: string;
  name: string;
  category: string;
  description: string;
  badge: string;
  isCoverPage?: boolean;
  savedCurlyTemplate?: SavedCurlyTemplate;
}

export const renderPaperPreview = (id: string, isBlank: boolean) => {
  if (isBlank) {
    return (
      <div className="w-10 h-10 rounded-full bg-brand-primary/10 flex items-center justify-center">
        <Plus className="w-6 h-6 text-brand-primary stroke-[2.5]" />
      </div>
    );
  }

  switch (id) {
    case 'executive_proposal':
    case 'sideline':
      return (
        <div className="w-full h-full flex flex-row relative overflow-hidden bg-white rounded-xs border border-slate-200">
          {/* Left accent band */}
          <div className="w-3.5 bg-sky-900 h-full shrink-0 flex flex-col justify-end p-0.5">
            <div className="w-1.5 h-1.5 rounded-full bg-amber-400" />
          </div>
          <div className="flex-1 p-1.5 flex flex-col justify-between">
            <div className="space-y-1">
              <div className="h-1.5 w-3/4 bg-sky-900 rounded-xs" />
              <div className="h-1 w-1/2 bg-amber-500 rounded-xs" />
            </div>
            <div className="space-y-0.5">
              <div className="h-0.5 w-full bg-slate-300 rounded-xs" />
              <div className="h-0.5 w-5/6 bg-slate-300 rounded-xs" />
              <div className="h-0.5 w-2/3 bg-slate-300 rounded-xs" />
            </div>
            <div className="h-2 w-full bg-slate-100 border border-slate-200 rounded-xs" />
          </div>
        </div>
      );

    case 'project_status':
    case 'banded':
      return (
        <div className="w-full h-full flex flex-col relative overflow-hidden bg-white rounded-xs border border-slate-200">
          <div className="h-3 bg-slate-800 w-full shrink-0 flex items-center px-1">
            <div className="h-1 w-8 bg-sky-400 rounded-xs" />
          </div>
          <div className="h-0.5 bg-sky-500 w-full" />
          <div className="flex-1 p-1.5 flex flex-col justify-between">
            <div className="space-y-0.5">
              <div className="h-1 w-2/3 bg-slate-700 rounded-xs" />
              <div className="h-0.5 w-1/3 bg-slate-400 rounded-xs" />
            </div>
            <div className="grid grid-cols-3 gap-0.5">
              <div className="h-2.5 bg-emerald-50 border border-emerald-200 rounded-xs" />
              <div className="h-2.5 bg-amber-50 border border-amber-200 rounded-xs" />
              <div className="h-2.5 bg-sky-50 border border-sky-200 rounded-xs" />
            </div>
            <div className="h-2 w-full bg-slate-100 border border-slate-200 rounded-xs" />
          </div>
          <div className="h-1.5 bg-slate-800 w-full" />
        </div>
      );

    case 'formal_letterhead':
      return (
        <div className="w-full h-full flex flex-col relative overflow-hidden bg-white rounded-xs border border-slate-200">
          <div className="h-2.5 bg-gradient-to-r from-blue-700 to-indigo-800 w-full flex items-center px-1 justify-between">
            <div className="h-1 w-4 bg-white/80 rounded-xs" />
            <div className="h-1 w-2 bg-amber-300 rounded-xs" />
          </div>
          <div className="flex-1 p-1.5 flex flex-col justify-between">
            <div className="space-y-0.5">
              <div className="h-0.5 w-1/3 bg-slate-400 rounded-xs" />
              <div className="h-0.5 w-1/4 bg-slate-400 rounded-xs" />
            </div>
            <div className="space-y-0.5 my-auto">
              <div className="h-0.5 w-full bg-slate-300 rounded-xs" />
              <div className="h-0.5 w-full bg-slate-300 rounded-xs" />
              <div className="h-0.5 w-4/5 bg-slate-300 rounded-xs" />
              <div className="h-0.5 w-full bg-slate-300 rounded-xs" />
              <div className="h-0.5 w-3/4 bg-slate-300 rounded-xs" />
            </div>
            <div className="h-1 w-6 bg-slate-500 rounded-xs mt-1" />
          </div>
        </div>
      );

    case 'executive_resume':
    case 'grid':
      return (
        <div className="w-full h-full flex flex-row relative overflow-hidden bg-white rounded-xs border border-slate-200">
          <div className="w-5 bg-slate-800 h-full shrink-0 p-1 flex flex-col gap-1">
            <div className="w-2.5 h-2.5 rounded-full bg-sky-400 mx-auto" />
            <div className="h-0.5 w-full bg-slate-600 rounded-xs mt-1" />
            <div className="h-0.5 w-3/4 bg-slate-600 rounded-xs" />
            <div className="h-0.5 w-full bg-slate-600 rounded-xs" />
          </div>
          <div className="flex-1 p-1.5 flex flex-col gap-1 justify-between">
            <div className="space-y-0.5">
              <div className="h-1.5 w-3/4 bg-slate-800 rounded-xs" />
              <div className="h-0.5 w-1/2 bg-sky-600 rounded-xs" />
            </div>
            <div className="space-y-0.5">
              <div className="h-0.5 w-full bg-slate-300 rounded-xs" />
              <div className="h-0.5 w-5/6 bg-slate-300 rounded-xs" />
              <div className="h-0.5 w-4/5 bg-slate-300 rounded-xs" />
            </div>
            <div className="space-y-0.5">
              <div className="h-0.5 w-full bg-slate-300 rounded-xs" />
              <div className="h-0.5 w-2/3 bg-slate-300 rounded-xs" />
            </div>
          </div>
        </div>
      );

    case 'modern_cover_letter':
      return (
        <div className="w-full h-full flex flex-row relative overflow-hidden bg-white rounded-xs border border-slate-200">
          <div className="w-1.5 bg-teal-600 h-full shrink-0" />
          <div className="flex-1 p-1.5 flex flex-col justify-between">
            <div className="space-y-0.5">
              <div className="h-1 w-1/2 bg-teal-800 rounded-xs" />
              <div className="h-0.5 w-1/3 bg-slate-400 rounded-xs" />
            </div>
            <div className="space-y-0.5">
              <div className="h-0.5 w-full bg-slate-300 rounded-xs" />
              <div className="h-0.5 w-full bg-slate-300 rounded-xs" />
              <div className="h-0.5 w-5/6 bg-slate-300 rounded-xs" />
              <div className="h-0.5 w-full bg-slate-300 rounded-xs" />
              <div className="h-0.5 w-3/4 bg-slate-300 rounded-xs" />
            </div>
            <div className="h-1 w-6 bg-slate-600 rounded-xs" />
          </div>
        </div>
      );

    case 'academic_paper':
      return (
        <div className="w-full h-full flex flex-col relative overflow-hidden bg-white rounded-xs border border-slate-200 p-1.5 justify-between">
          <div className="flex flex-col items-center space-y-0.5 border-b border-slate-200 pb-1">
            <div className="h-1.5 w-3/4 bg-purple-900 rounded-xs" />
            <div className="h-0.5 w-1/2 bg-slate-500 rounded-xs" />
          </div>
          <div className="bg-purple-50 p-1 border-l-2 border-purple-600">
            <div className="h-0.5 w-full bg-purple-300 rounded-xs" />
            <div className="h-0.5 w-4/5 bg-purple-300 rounded-xs mt-0.5" />
          </div>
          <div className="grid grid-cols-2 gap-1">
            <div className="space-y-0.5">
              <div className="h-0.5 w-full bg-slate-300 rounded-xs" />
              <div className="h-0.5 w-4/5 bg-slate-300 rounded-xs" />
            </div>
            <div className="space-y-0.5">
              <div className="h-0.5 w-full bg-slate-300 rounded-xs" />
              <div className="h-0.5 w-3/4 bg-slate-300 rounded-xs" />
            </div>
          </div>
        </div>
      );

    case 'meeting_minutes':
      return (
        <div className="w-full h-full flex flex-col relative overflow-hidden bg-white rounded-xs border border-slate-200 p-1.5 justify-between">
          <div className="flex items-center justify-between border-b border-amber-300 pb-1">
            <div className="h-1.5 w-2/3 bg-amber-900 rounded-xs" />
            <div className="h-1 w-3 bg-amber-500 rounded-xs" />
          </div>
          <div className="border border-slate-200 rounded-xs divide-y divide-slate-100">
            <div className="h-1.5 bg-amber-50 flex items-center px-0.5">
              <div className="h-0.5 w-full bg-amber-400 rounded-xs" />
            </div>
            <div className="h-1.5 flex items-center px-0.5">
              <div className="h-0.5 w-3/4 bg-slate-300 rounded-xs" />
            </div>
            <div className="h-1.5 flex items-center px-0.5">
              <div className="h-0.5 w-4/5 bg-slate-300 rounded-xs" />
            </div>
          </div>
          <div className="space-y-0.5">
            <div className="h-0.5 w-full bg-slate-300 rounded-xs" />
            <div className="h-0.5 w-2/3 bg-slate-300 rounded-xs" />
          </div>
        </div>
      );

    case 'commercial_invoice':
      return (
        <div className="w-full h-full flex flex-col relative overflow-hidden bg-white rounded-xs border border-slate-200 p-1.5 justify-between">
          <div className="flex items-center justify-between border-b border-slate-300 pb-1">
            <div className="h-1.5 w-1/3 bg-emerald-800 rounded-xs" />
            <div className="h-1.5 w-6 bg-slate-700 rounded-xs" />
          </div>
          <div className="border border-slate-200 rounded-xs divide-y divide-slate-100">
            <div className="h-1.5 bg-slate-800 flex items-center px-0.5">
              <div className="h-0.5 w-full bg-white/70 rounded-xs" />
            </div>
            <div className="h-1.5 flex items-center px-0.5">
              <div className="h-0.5 w-5/6 bg-slate-300 rounded-xs" />
            </div>
            <div className="h-1.5 flex items-center px-0.5">
              <div className="h-0.5 w-2/3 bg-slate-300 rounded-xs" />
            </div>
          </div>
          <div className="flex justify-end">
            <div className="h-2 w-8 bg-emerald-100 border border-emerald-300 rounded-xs" />
          </div>
        </div>
      );

    case 'sop_policy':
      return (
        <div className="w-full h-full flex flex-col relative overflow-hidden bg-white rounded-xs border border-slate-200 p-1.5 justify-between">
          <div className="border-2 border-indigo-900 p-0.5 rounded-xs flex items-center justify-between">
            <div className="h-1 w-1/2 bg-indigo-900 rounded-xs" />
            <div className="h-0.5 w-4 bg-indigo-400 rounded-xs" />
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-1">
              <div className="w-1.5 h-1.5 bg-indigo-600 rounded-xs" />
              <div className="h-0.5 flex-1 bg-slate-300 rounded-xs" />
            </div>
            <div className="flex items-center gap-1">
              <div className="w-1.5 h-1.5 bg-indigo-600 rounded-xs" />
              <div className="h-0.5 flex-1 bg-slate-300 rounded-xs" />
            </div>
          </div>
          <div className="h-1 w-full bg-slate-100 border border-slate-200 rounded-xs" />
        </div>
      );

    case 'certificate_award':
    case 'executive_frame':
      return (
        <div className="w-full h-full flex flex-col relative overflow-hidden bg-amber-50/40 rounded-xs border border-amber-300 p-1 items-center justify-between">
          <div className="w-full h-full border-2 border-amber-600 p-0.5 flex flex-col items-center justify-between">
            <div className="w-full h-full border border-amber-400 p-1 flex flex-col items-center justify-between">
              <div className="w-2.5 h-2.5 rounded-full border border-amber-600 bg-amber-100 flex items-center justify-center">
                <div className="w-1 h-1 rounded-full bg-amber-600" />
              </div>
              <div className="space-y-0.5 flex flex-col items-center">
                <div className="h-1 w-10 bg-amber-900 rounded-xs" />
                <div className="h-0.5 w-6 bg-slate-500 rounded-xs" />
              </div>
              <div className="flex justify-between w-full px-1">
                <div className="h-0.5 w-4 bg-slate-400" />
                <div className="h-0.5 w-4 bg-slate-400" />
              </div>
            </div>
          </div>
        </div>
      );

    case 'creative_brief':
    case 'facet':
      return (
        <div className="w-full h-full flex flex-col relative overflow-hidden bg-white rounded-xs border border-slate-200">
          <div className="h-4 bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-700 w-full p-1 flex flex-col justify-end">
            <div className="h-1 w-8 bg-white rounded-xs" />
          </div>
          <div className="flex-1 p-1.5 flex flex-col justify-between">
            <div className="flex gap-1">
              <div className="h-1.5 w-4 bg-purple-100 border border-purple-300 rounded-xs" />
              <div className="h-1.5 w-4 bg-violet-100 border border-violet-300 rounded-xs" />
            </div>
            <div className="space-y-0.5">
              <div className="h-0.5 w-full bg-slate-300 rounded-xs" />
              <div className="h-0.5 w-4/5 bg-slate-300 rounded-xs" />
            </div>
            <div className="h-2 w-full bg-slate-100 border border-slate-200 rounded-xs" />
          </div>
        </div>
      );

    case 'integral':
      return (
        <div className="w-full h-full flex flex-col relative overflow-hidden bg-white rounded-xs border border-slate-200 p-1.5 justify-between">
          <div className="flex items-start gap-1">
            <div className="w-1.5 h-8 bg-teal-800 rounded-xs shrink-0" />
            <div className="space-y-1 flex-1">
              <div className="h-2 w-3/4 bg-teal-950 rounded-xs" />
              <div className="h-1 w-1/2 bg-teal-600 rounded-xs" />
            </div>
          </div>
          <div className="space-y-0.5">
            <div className="h-0.5 w-full bg-slate-300 rounded-xs" />
            <div className="h-0.5 w-3/4 bg-slate-300 rounded-xs" />
          </div>
        </div>
      );

    case 'ion':
      return (
        <div className="w-full h-full flex flex-col relative overflow-hidden bg-white rounded-xs border border-slate-200">
          <div className="h-5 bg-slate-900 w-full p-1 flex flex-col justify-between">
            <div className="h-1 w-1/3 bg-cyan-400 rounded-xs" />
            <div className="h-1.5 w-3/4 bg-white rounded-xs" />
          </div>
          <div className="h-0.5 bg-cyan-400 w-full" />
          <div className="flex-1 p-1.5 space-y-0.5">
            <div className="h-0.5 w-full bg-slate-300 rounded-xs" />
            <div className="h-0.5 w-4/5 bg-slate-300 rounded-xs" />
          </div>
        </div>
      );

    case 'sidebar_callout':
      return (
        <div className="w-full h-full flex flex-row relative overflow-hidden bg-white rounded-xs border border-slate-200 p-1.5 gap-1">
          <div className="flex-1 space-y-0.5">
            <div className="h-1.5 w-3/4 bg-slate-800 rounded-xs mb-1" />
            <div className="h-0.5 w-full bg-slate-300 rounded-xs" />
            <div className="h-0.5 w-full bg-slate-300 rounded-xs" />
            <div className="h-0.5 w-2/3 bg-slate-300 rounded-xs" />
          </div>
          <div className="w-7 bg-amber-50 border-l-2 border-amber-500 p-0.5 rounded-xs space-y-0.5">
            <div className="h-1 w-4 bg-amber-700 rounded-xs" />
            <div className="h-0.5 w-full bg-amber-300 rounded-xs" />
            <div className="h-0.5 w-4/5 bg-amber-300 rounded-xs" />
          </div>
        </div>
      );

    case 'accent_section_header':
      return (
        <div className="w-full h-full flex flex-col relative overflow-hidden bg-white rounded-xs border border-slate-200 p-1.5 justify-between">
          <div className="border-l-2 border-blue-600 pl-1 space-y-0.5">
            <div className="h-1 w-1/3 bg-blue-600 rounded-xs" />
            <div className="h-1.5 w-3/4 bg-slate-900 rounded-xs" />
          </div>
          <div className="space-y-0.5">
            <div className="h-0.5 w-full bg-slate-300 rounded-xs" />
            <div className="h-0.5 w-full bg-slate-300 rounded-xs" />
            <div className="h-0.5 w-3/4 bg-slate-300 rounded-xs" />
          </div>
        </div>
      );

    default:
      return (
        <div className="w-full h-full flex flex-col justify-between p-1.5 bg-white rounded-xs border border-slate-200">
          <div className="flex items-center justify-between">
            <div className="h-1.5 w-6 bg-surface-border rounded-full" />
            <FileText className="w-4 h-4 text-brand-primary" />
          </div>
          <div className="space-y-1">
            <div className="h-1 w-full bg-surface-border rounded-full" />
            <div className="h-1 w-4/5 bg-surface-border rounded-full" />
            <div className="h-1 w-3/5 bg-surface-border rounded-full" />
          </div>
        </div>
      );
  }
};

export const NewSection: React.FC = () => {
  const { loadTemplate, loadDocument } = useDocumentStore();
  const isCurlyActive = usePluginStore((s) =>
    Boolean(s.installedPlugins['curly-templates']?.enabled && s.loadedRuntimes['curly-templates'])
  );
  const savedCurlyTemplates = useCurlyTemplatesStore((s) => s.savedTemplates);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Combine full document templates, saved Curly Templates (if plugin active), and designed pages
  const allItems: TemplateCardItem[] = useMemo(() => {
    const list: TemplateCardItem[] = DOCUMENT_TEMPLATES.map((t) => ({
      id: t.id,
      name: t.name,
      category: t.category,
      description: t.description,
      badge: t.badge,
      isCoverPage: false,
    }));

    if (isCurlyActive) {
      savedCurlyTemplates.forEach((ct) => {
        list.push({
          id: ct.id,
          name: ct.name,
          category: 'Saved Curly Templates',
          description: ct.description,
          badge: `${ct.tags.length} tags`,
          savedCurlyTemplate: ct,
        });
      });
    }

    DESIGNED_PAGES.forEach((dp) => {
      list.push({
        id: dp.id,
        name: dp.name,
        category: 'Cover Pages & Side Layouts',
        description: dp.description,
        badge: dp.badge || 'Designed Layout',
        isCoverPage: true,
      });
    });

    return list;
  }, [isCurlyActive, savedCurlyTemplates]);

  const categories = useMemo(() => {
    const cats = new Set<string>(['All']);
    allItems.forEach((t) => {
      if (t.category) cats.add(t.category);
    });
    return Array.from(cats);
  }, [allItems]);

  const filteredItems = useMemo(() => {
    return allItems.filter((tmpl) => {
      const matchesCategory = selectedCategory === 'All' || tmpl.category === selectedCategory;
      const matchesQuery =
        !searchQuery.trim() ||
        tmpl.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tmpl.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tmpl.badge.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesQuery;
    });
  }, [allItems, selectedCategory, searchQuery]);

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-in fade-in duration-200">
      {/* Header & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-surface-border">
        <div>
          <h1 className="text-2xl font-bold text-surface-text tracking-tight">
            New Document
          </h1>
          <p className="text-xs text-surface-text-muted mt-1">
            Start from a blank page, template, or cover design.
          </p>
        </div>

        {/* Template Search Bar */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-surface-text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Search templates & designs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-input-bg border border-input-border rounded-md focus:outline-none focus:border-brand-primary text-input-text placeholder-input-placeholder"
          />
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3 py-1 rounded-full text-xs font-medium transition cursor-pointer shrink-0 ${
              selectedCategory === cat
                ? 'bg-brand-primary text-white shadow-2xs'
                : 'bg-surface-secondary text-surface-text-muted hover:bg-surface-hover hover:text-surface-text'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Templates & Designed Pages Grid */}
      {filteredItems.length === 0 ? (
        <div className="py-16 text-center text-surface-text-muted text-xs">
          No templates or designs found matching "{searchQuery}".
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {filteredItems.map((tmpl) => {
            const isBlank = tmpl.id === 'blank';
            const openSelectedItem = () => {
              if (tmpl.savedCurlyTemplate) {
                const ct = tmpl.savedCurlyTemplate;
                loadDocument(ct.name, ct.htmlContent);
                const newDocId = useDocumentStore.getState().activeTabId;
                const curlyStore = useCurlyTemplatesStore.getState();
                curlyStore.activateDocument(newDocId, ct.htmlContent);
                ct.tags.forEach((t) => curlyStore.upsertTagDef(t));
                if (ct.filenamePattern) {
                  curlyStore.setFilenamePattern(ct.filenamePattern);
                }
                curlyStore.syncTagsFromContent(ct.htmlContent);
                curlyStore.setTaskPaneOpen(true);
              } else {
                loadTemplate(tmpl.id);
              }
            };
            return (
              <div
                key={tmpl.id}
                onClick={openSelectedItem}
                className={`group relative bg-backstage-card-bg border rounded-lg p-3.5 cursor-pointer transition-all flex flex-col justify-between h-56 text-left shadow-2xs hover:shadow-md ${
                  isBlank
                    ? 'border-brand-primary hover:border-brand-primary-hover ring-1 ring-brand-primary/20'
                    : 'border-backstage-border hover:border-brand-primary'
                }`}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openSelectedItem();
                  }
                }}
              >
                {/* Visual Paper Preview Graphic */}
                <div className="w-full flex-1 flex flex-col items-center justify-center mb-2">
                  <div
                    className={`w-20 h-24 rounded shadow-xs border flex flex-col items-center justify-center transition-transform group-hover:scale-105 ${
                      isBlank
                        ? 'bg-gradient-to-b from-surface-primary to-brand-primary/10 border-brand-primary/30'
                        : 'bg-surface-primary border-surface-border p-1.5'
                    }`}
                  >
                    {renderPaperPreview(tmpl.id, isBlank)}
                  </div>
                </div>

                {/* Details */}
                <div>
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-[10px] font-semibold text-brand-primary uppercase tracking-wider">
                      {tmpl.badge}
                    </span>
                    {tmpl.isCoverPage && (
                      <span className="text-[9px] px-1 py-0.2 rounded bg-sky-100 dark:bg-sky-950 text-sky-700 dark:text-sky-300 font-medium">
                        Layout
                      </span>
                    )}
                  </div>
                  <h3 className="font-semibold text-xs text-surface-text group-hover:text-brand-primary transition truncate">
                    {tmpl.name}
                  </h3>
                  <p className="text-[11px] text-surface-text-muted line-clamp-2 mt-0.5">
                    {tmpl.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
