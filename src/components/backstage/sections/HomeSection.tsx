import React, { useMemo } from 'react';
import {
  FileText,
  FolderOpen,
  Plus,
  ArrowRight,
  Clock,
  Trash2,
  Sparkles,
  FileSpreadsheet,
  Briefcase,
  GraduationCap,
  Megaphone,
  CheckSquare,
} from 'lucide-react';
import { DOCUMENT_TEMPLATES } from '../../../lib/templates';
import { useDocumentStore } from '../../../store/documentStore';
import { BackstageSection } from '../../../types/document';

interface HomeSectionProps {
  onOpenFileClick: () => void;
  onCloseBackstage: () => void;
  onNavigateToSection: (section: BackstageSection) => void;
}

export const HomeSection: React.FC<HomeSectionProps> = ({
  onOpenFileClick,
  onCloseBackstage,
  onNavigateToSection,
}) => {
  const { recentDocuments, loadTemplate, loadDocument, deleteRecentDocument, content } =
    useDocumentStore();

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  }, []);

  // Featured templates for the Home row (Blank + top 5)
  const featuredTemplates = useMemo(() => {
    return DOCUMENT_TEMPLATES.slice(0, 5);
  }, []);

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
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-200">
      {/* 1. Header Greeting & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-zinc-700">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-800 dark:text-slate-100 tracking-tight">
              {greeting}
            </h1>
            <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 px-2.5 py-0.5 rounded-full">
              <Sparkles className="w-3 h-3 text-amber-500" />
              Word 365
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
            Create a clean new document or resume your recent work offline.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={onOpenFileClick}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-zinc-800 border border-slate-300 dark:border-zinc-600 rounded-md hover:bg-slate-50 dark:hover:bg-zinc-700 hover:border-slate-400 shadow-2xs transition cursor-pointer"
            title="Open an existing Word or text document from your device"
          >
            <FolderOpen className="w-4 h-4 text-amber-500" />
            <span>Browse Files...</span>
          </button>
        </div>
      </div>

      {/* 2. New Templates Section */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-2">
            <span>New</span>
          </h2>
          <button
            onClick={() => onNavigateToSection('new')}
            className="text-xs font-medium text-[#185ABD] dark:text-blue-400 hover:underline flex items-center gap-1 cursor-pointer"
          >
            <span>More templates</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {featuredTemplates.map((tmpl) => {
            const isBlank = tmpl.id === 'blank';
            return (
              <div
                key={tmpl.id}
                onClick={() => loadTemplate(tmpl.id)}
                className={`group relative bg-white dark:bg-zinc-900 border rounded-lg p-3.5 cursor-pointer transition-all flex flex-col justify-between h-52 text-left shadow-2xs hover:shadow-md ${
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
                  <p className="text-[11px] text-slate-500 dark:text-zinc-400 line-clamp-1 mt-0.5">
                    {tmpl.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Recent Documents Section */}
      <section className="space-y-3 pt-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-slate-400" />
            <h2 className="text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
              Recent Documents
            </h2>
          </div>
          <span className="text-xs text-slate-400 dark:text-zinc-500">
            {recentDocuments.length} document{recentDocuments.length === 1 ? '' : 's'}
          </span>
        </div>

        {recentDocuments.length === 0 ? (
          <div className="bg-slate-50 dark:bg-zinc-900/60 border border-dashed border-slate-200 dark:border-zinc-700 rounded-lg p-8 text-center">
            <div className="w-12 h-12 mx-auto rounded-full bg-blue-50 dark:bg-blue-950/60 flex items-center justify-center mb-3">
              <FileText className="w-6 h-6 text-[#185ABD] dark:text-blue-400" />
            </div>
            <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1">
              No recent documents yet
            </h3>
            <p className="text-xs text-slate-400 dark:text-zinc-500 max-w-sm mx-auto mb-4">
              Select "Blank document" above to start writing, or browse your PC to open an existing Word (.docx) file.
            </p>
            <button
              onClick={onOpenFileClick}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#185ABD] hover:bg-[#104A9B] rounded-md transition shadow-2xs cursor-pointer"
            >
              <FolderOpen className="w-4 h-4" />
              <span>Browse Documents</span>
            </button>
          </div>
        ) : (
          <div className="border border-slate-200 dark:border-zinc-700 rounded-lg overflow-hidden bg-white dark:bg-zinc-900 divide-y divide-slate-100 dark:divide-zinc-800 shadow-2xs">
            {recentDocuments.map((doc) => (
              <div
                key={doc.id}
                onClick={() => {
                  loadDocument(doc.title, doc.content || content);
                  onCloseBackstage();
                }}
                className="group p-3 sm:px-4 sm:py-3.5 hover:bg-blue-50/50 dark:hover:bg-zinc-800/70 flex items-center justify-between transition cursor-pointer"
              >
                <div className="flex items-center gap-3.5 min-w-0 flex-1 mr-3">
                  <div className="w-9 h-9 rounded bg-blue-50 dark:bg-blue-950/70 border border-blue-100 dark:border-blue-900/40 flex items-center justify-center shrink-0 group-hover:bg-blue-100/70 dark:group-hover:bg-blue-900/60 transition">
                    <FileText className="w-5 h-5 text-[#185ABD] dark:text-blue-400" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="font-semibold text-xs text-slate-800 dark:text-slate-100 group-hover:text-[#185ABD] dark:group-hover:text-blue-400 transition truncate">
                      {doc.title}
                    </h4>
                    <div className="flex items-center gap-2 mt-0.5 text-[11px] text-slate-400 dark:text-zinc-400 truncate">
                      <span>{doc.updatedAt}</span>
                      <span>•</span>
                      <span>{doc.wordCount} words</span>
                      {doc.previewSnippet && (
                        <>
                          <span className="hidden md:inline">•</span>
                          <span className="hidden md:inline truncate max-w-md italic text-slate-400 dark:text-zinc-500">
                            {doc.previewSnippet}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[11px] font-semibold text-[#185ABD] dark:text-blue-400 opacity-0 group-hover:opacity-100 transition px-2 py-1 rounded bg-blue-50 dark:bg-blue-950/60">
                    Open
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteRecentDocument(doc.id);
                    }}
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded transition cursor-pointer"
                    title="Remove from recents"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
