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
} from 'lucide-react';
import { DOCUMENT_TEMPLATES } from '../../../lib/templates';
import { useDocumentStore } from '../../../store/documentStore';

export const NewSection: React.FC = () => {
  const { loadTemplate } = useDocumentStore();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const categories = useMemo(() => {
    const cats = new Set<string>(['All']);
    DOCUMENT_TEMPLATES.forEach((t) => {
      if (t.category) cats.add(t.category);
    });
    return Array.from(cats);
  }, []);

  const filteredTemplates = useMemo(() => {
    return DOCUMENT_TEMPLATES.filter((tmpl) => {
      const matchesCategory = selectedCategory === 'All' || tmpl.category === selectedCategory;
      const matchesQuery =
        !searchQuery.trim() ||
        tmpl.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tmpl.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tmpl.badge.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesQuery;
    });
  }, [selectedCategory, searchQuery]);

  const getTemplateIcon = (id: string) => {
    switch (id) {
      case 'blank':
        return <Plus className="w-8 h-8 text-[#185ABD] dark:text-blue-400 stroke-[2.5]" />;
      case 'executive_report':
        return <Briefcase className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />;
      case 'academic_paper':
        return <GraduationCap className="w-6 h-6 text-purple-600 dark:text-purple-400" />;
      case 'resume':
        return <FileSpreadsheet className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />;
      case 'meeting_minutes':
        return <CheckSquare className="w-6 h-6 text-amber-600 dark:text-amber-400" />;
      case 'newsletter':
        return <Megaphone className="w-6 h-6 text-pink-600 dark:text-pink-400" />;
      default:
        return <FileText className="w-6 h-6 text-[#185ABD] dark:text-blue-400" />;
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-in fade-in duration-200">
      {/* Header & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-zinc-700">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100 tracking-tight">
            New Document
          </h1>
          <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
            Start from a blank document or select from professional Office 365 templates.
          </p>
        </div>

        {/* Template Search Bar */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Search all templates..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-md focus:outline-hidden focus:border-[#185ABD] dark:focus:border-blue-500 text-slate-800 dark:text-slate-200 placeholder-slate-400"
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
                ? 'bg-[#185ABD] text-white shadow-2xs'
                : 'bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 hover:bg-slate-200 dark:hover:bg-zinc-700'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Templates Grid */}
      {filteredTemplates.length === 0 ? (
        <div className="py-16 text-center text-slate-400 dark:text-zinc-500 text-xs">
          No templates found matching "{searchQuery}".
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {filteredTemplates.map((tmpl) => {
            const isBlank = tmpl.id === 'blank';
            return (
              <div
                key={tmpl.id}
                onClick={() => loadTemplate(tmpl.id)}
                className={`group relative bg-white dark:bg-zinc-900 border rounded-lg p-3.5 cursor-pointer transition-all flex flex-col justify-between h-56 text-left shadow-2xs hover:shadow-md ${
                  isBlank
                    ? 'border-blue-300 dark:border-blue-700 hover:border-[#185ABD] dark:hover:border-blue-400 ring-1 ring-blue-100 dark:ring-blue-900/30'
                    : 'border-slate-200 dark:border-zinc-700 hover:border-[#185ABD] dark:hover:border-blue-400'
                }`}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    loadTemplate(tmpl.id);
                  }
                }}
              >
                {/* Paper Preview Graphic */}
                <div className="w-full flex-1 flex flex-col items-center justify-center mb-2">
                  <div
                    className={`w-20 h-24 rounded shadow-xs border flex flex-col items-center justify-center transition-transform group-hover:scale-105 ${
                      isBlank
                        ? 'bg-gradient-to-b from-white to-blue-50/40 dark:from-zinc-800 dark:to-zinc-800/60 border-blue-200 dark:border-blue-800'
                        : 'bg-white dark:bg-zinc-800 border-slate-200 dark:border-zinc-700 p-2'
                    }`}
                  >
                    {isBlank ? (
                      <div className="w-10 h-10 rounded-full bg-blue-50 dark:bg-blue-950 flex items-center justify-center">
                        <Plus className="w-6 h-6 text-[#185ABD] dark:text-blue-400 stroke-[2.5]" />
                      </div>
                    ) : (
                      <div className="w-full h-full flex flex-col justify-between">
                        <div className="flex items-center justify-between">
                          <div className="h-1.5 w-6 bg-slate-300 dark:bg-zinc-600 rounded-full" />
                          {getTemplateIcon(tmpl.id)}
                        </div>
                        <div className="space-y-1">
                          <div className="h-1 w-full bg-slate-200 dark:bg-zinc-700 rounded-full" />
                          <div className="h-1 w-4/5 bg-slate-200 dark:bg-zinc-700 rounded-full" />
                          <div className="h-1 w-3/5 bg-slate-200 dark:bg-zinc-700 rounded-full" />
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Details */}
                <div>
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-[10px] font-semibold text-blue-700 dark:text-blue-300 uppercase tracking-wider">
                      {tmpl.badge}
                    </span>
                  </div>
                  <h3 className="font-semibold text-xs text-slate-800 dark:text-slate-100 group-hover:text-[#185ABD] dark:group-hover:text-blue-400 transition truncate">
                    {tmpl.name}
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-zinc-400 line-clamp-2 mt-0.5">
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
