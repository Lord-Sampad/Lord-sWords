import React, { useMemo } from 'react';
import {
  FolderOpen,
  ArrowRight,
  Clock,
  Trash2,
  Sparkles,
} from 'lucide-react';
import { DocxFileIcon } from '../../icons/DocxFileIcon';
import { DOCUMENT_TEMPLATES } from '../../../lib/templates';
import { useDocumentStore } from '../../../store/documentStore';
import { BackstageSection } from '../../../types/document';
import { renderPaperPreview } from './NewSection';
import {
  DesktopContextMenu,
  DesktopContextMenuItem,
  useDesktopContextMenu,
} from '../../shared/DesktopContextMenu';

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
  const { menuState: homeMenu, openMenu: openHomeMenu, closeMenu: closeHomeMenu } =
    useDesktopContextMenu<
      | { kind: 'template'; id: string; name: string }
      | { kind: 'recent'; doc: (typeof recentDocuments)[number] }
    >();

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

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-200">
      {/* 1. Header Greeting & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-surface-border">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-surface-text tracking-tight">
            {greeting}
          </h1>
          <p className="text-xs text-surface-text-muted mt-1">
            Start a new document or pick up where you left off.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={onOpenFileClick}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-surface-text bg-backstage-card-bg border border-backstage-border rounded-md hover:bg-surface-hover shadow-2xs transition cursor-pointer"
            title="Open an existing document from your device"
          >
            <FolderOpen className="w-4 h-4 text-amber-500" />
            <span>Browse Files...</span>
          </button>
        </div>
      </div>

      {/* 2. New Templates Section */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-surface-text uppercase tracking-wider flex items-center gap-2">
            <span>New</span>
          </h2>
          <button
            onClick={() => onNavigateToSection('new')}
            className="text-xs font-medium text-brand-primary hover:underline flex items-center gap-1 cursor-pointer"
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
                onContextMenu={(e) => openHomeMenu(e, { kind: 'template', id: tmpl.id, name: tmpl.name })}
                className={`group relative bg-backstage-card-bg border rounded-lg p-3.5 cursor-pointer transition-all flex flex-col justify-between h-52 text-left shadow-2xs hover:shadow-md ${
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
                  </div>
                  <h3 className="font-semibold text-xs text-surface-text group-hover:text-brand-primary transition truncate">
                    {tmpl.name}
                  </h3>
                  <p className="text-[11px] text-surface-text-muted line-clamp-1 mt-0.5">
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
            <Clock className="w-4 h-4 text-surface-text-muted" />
            <h2 className="text-sm font-bold text-surface-text uppercase tracking-wider">
              Recent Documents
            </h2>
          </div>
          <span className="text-xs text-surface-text-muted">
            {recentDocuments.length} document{recentDocuments.length === 1 ? '' : 's'}
          </span>
        </div>

        {recentDocuments.length === 0 ? (
          <div className="bg-backstage-card-bg/50 border border-dashed border-backstage-border rounded-lg p-8 text-center">
            <div className="w-12 h-12 mx-auto rounded-full bg-brand-primary/10 flex items-center justify-center mb-3">
              <DocxFileIcon className="w-6 h-6 shrink-0" active />
            </div>
            <h3 className="text-sm font-semibold text-surface-text mb-1">
              No recent documents yet
            </h3>
            <p className="text-xs text-surface-text-muted max-w-sm mx-auto mb-4">
              Select "Blank document" above to start writing, or browse your PC to open an existing Word (.docx) file.
            </p>
            <button
              onClick={onOpenFileClick}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-brand-primary hover:bg-brand-primary-hover rounded-md transition shadow-2xs cursor-pointer"
            >
              <FolderOpen className="w-4 h-4" />
              <span>Browse Documents</span>
            </button>
          </div>
        ) : (
          <div className="border border-backstage-border rounded-lg overflow-hidden bg-backstage-card-bg divide-y divide-surface-border shadow-2xs">
            {recentDocuments.map((doc) => (
              <div
                key={doc.id}
                onClick={() => {
                  if (!doc.content || !doc.content.trim()) {
                    useDocumentStore.getState().showMessageBox({
                      title: 'File Not Found',
                      message: `Cannot open "${doc.title}". The file is not present on this device or has been moved, renamed, or deleted.`,
                      type: 'error',
                    });
                    return;
                  }
                  loadDocument(doc.title, doc.content);
                  onCloseBackstage();
                }}
                onContextMenu={(e) => openHomeMenu(e, { kind: 'recent', doc })}
                className="group p-3 sm:px-4 sm:py-3.5 hover:bg-surface-hover flex items-center justify-between transition cursor-pointer"
              >
                <div className="flex items-center gap-3.5 min-w-0 flex-1 mr-3">
                  <div className="w-9 h-9 rounded bg-brand-primary/10 border border-brand-primary/20 flex items-center justify-center shrink-0 group-hover:bg-brand-primary/20 transition">
                    <DocxFileIcon className="w-5 h-5 shrink-0" active />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="font-semibold text-xs text-surface-text group-hover:text-brand-primary transition truncate">
                      {doc.title}
                    </h4>
                    <div className="flex items-center gap-2 mt-0.5 text-[11px] text-surface-text-muted truncate">
                      <span>{doc.updatedAt}</span>
                      <span>•</span>
                      <span>{doc.wordCount} words</span>
                      {doc.previewSnippet && (
                        <>
                          <span className="hidden md:inline">•</span>
                          <span className="hidden md:inline truncate max-w-md italic text-surface-text-muted">
                            {doc.previewSnippet}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[11px] font-semibold text-brand-primary opacity-0 group-hover:opacity-100 transition px-2 py-1 rounded bg-brand-primary/10">
                    Open
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteRecentDocument(doc.id);
                    }}
                    className="p-1.5 text-surface-text-muted hover:text-rose-600 hover:bg-rose-500/10 rounded transition cursor-pointer"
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
      <DesktopContextMenu
        isOpen={homeMenu.isOpen}
        x={homeMenu.x}
        y={homeMenu.y}
        onClose={closeHomeMenu}
        testId="backstage-home-context-menu"
        ariaLabel="Document Item Context Menu"
        items={(() => {
          const p = homeMenu.payload;
          if (!p) return [];
          if (p.kind === 'template') {
            return [
              { type: 'header', label: p.name },
              {
                type: 'item',
                id: 'home-open-template',
                label: 'Create from Template',
                icon: <Sparkles className="w-3.5 h-3.5" />,
                onSelect: () => loadTemplate(p.id),
              },
            ];
          }
          const list: DesktopContextMenuItem[] = [
            { type: 'header', label: p.doc.title },
            {
              type: 'item',
              id: 'home-open-recent',
              label: 'Open Document',
              icon: <DocxFileIcon className="w-3.5 h-3.5 shrink-0" active />,
              onSelect: () => {
                if (!p.doc.content || !p.doc.content.trim()) {
                  useDocumentStore.getState().showMessageBox({
                    title: 'File Not Found',
                    message: `Cannot open "${p.doc.title}". The file is not present on this device or has been moved, renamed, or deleted.`,
                    type: 'error',
                  });
                  return;
                }
                loadDocument(p.doc.title, p.doc.content);
                onCloseBackstage();
              },
            },
            {
              type: 'item',
              id: 'home-remove-recent',
              label: 'Remove from Recent',
              danger: true,
              icon: <Trash2 className="w-3.5 h-3.5" />,
              onSelect: () => deleteRecentDocument(p.doc.id),
            },
          ];
          return list;
        })()}
      />
    </div>
  );
};
