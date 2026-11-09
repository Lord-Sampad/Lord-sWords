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
        return <Plus className="w-8 h-8 text-brand-primary stroke-[2.5]" />;
      case 'executive_report':
        return <Briefcase className="w-6 h-6 text-indigo-500" />;
      case 'academic_paper':
        return <GraduationCap className="w-6 h-6 text-purple-500" />;
      case 'resume':
        return <FileSpreadsheet className="w-6 h-6 text-emerald-500" />;
      case 'meeting_minutes':
        return <CheckSquare className="w-6 h-6 text-amber-500" />;
      case 'newsletter':
        return <Megaphone className="w-6 h-6 text-pink-500" />;
      default:
        return <FileText className="w-6 h-6 text-brand-primary" />;
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-in fade-in duration-200">
      {/* Header & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-surface-border">
        <div>
          <h1 className="text-2xl font-bold text-surface-text tracking-tight">
            New Document
          </h1>
          <p className="text-xs text-surface-text-muted mt-1">
            Start from a blank document or select from professional Office 365 templates.
          </p>
        </div>

        {/* Template Search Bar */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-surface-text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Search all templates..."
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

      {/* Templates Grid */}
      {filteredTemplates.length === 0 ? (
        <div className="py-16 text-center text-surface-text-muted text-xs">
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
                    loadTemplate(tmpl.id);
                  }
                }}
              >
                {/* Paper Preview Graphic */}
                <div className="w-full flex-1 flex flex-col items-center justify-center mb-2">
                  <div
                    className={`w-20 h-24 rounded shadow-xs border flex flex-col items-center justify-center transition-transform group-hover:scale-105 ${
                      isBlank
                        ? 'bg-gradient-to-b from-surface-primary to-brand-primary/10 border-brand-primary/30'
                        : 'bg-surface-primary border-surface-border p-2'
                    }`}
                  >
                    {isBlank ? (
                      <div className="w-10 h-10 rounded-full bg-brand-primary/10 flex items-center justify-center">
                        <Plus className="w-6 h-6 text-brand-primary stroke-[2.5]" />
                      </div>
                    ) : (
                      <div className="w-full h-full flex flex-col justify-between">
                        <div className="flex items-center justify-between">
                          <div className="h-1.5 w-6 bg-surface-border rounded-full" />
                          {getTemplateIcon(tmpl.id)}
                        </div>
                        <div className="space-y-1">
                          <div className="h-1 w-full bg-surface-border rounded-full" />
                          <div className="h-1 w-4/5 bg-surface-border rounded-full" />
                          <div className="h-1 w-3/5 bg-surface-border rounded-full" />
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Details */}
                <div>
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-[10px] font-semibold text-brand-primary uppercase tracking-wider">
                      {tmpl.badge}
                    </span>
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
