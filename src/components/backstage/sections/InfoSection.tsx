import React from 'react';
import { Calendar, Clock, User, Save } from 'lucide-react';
import { useDocumentStore, formatAutoSaveInterval } from '../../../store/documentStore';

interface InfoSectionProps {
  onReturnToDoc: () => void;
  onGoToSaveAs: () => void;
  onGoToExport: () => void;
}

export const InfoSection: React.FC<InfoSectionProps> = ({
  onReturnToDoc,
  onGoToSaveAs,
  onGoToExport,
}) => {
  const {
    metadata,
    setPageNumberModalOpen,
    isAutoSaveEnabled,
    autoSaveIntervalSeconds,
    lastAutoSavedAt,
  } = useDocumentStore();

  return (
    <div className="max-w-4xl space-y-6">
      <h1 className="text-2xl font-bold text-surface-text border-b border-surface-border pb-3">Document Information</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Properties Box */}
        <div className="bg-backstage-card-bg border border-backstage-border rounded-lg p-5 space-y-4">
          <h2 className="text-sm font-semibold text-brand-primary uppercase tracking-wider">Properties</h2>

          <div className="grid grid-cols-2 gap-4 text-xs">
            <div>
              <span className="text-surface-text-muted block">Title</span>
              <span className="font-semibold text-surface-text">{metadata.title || 'Untitled document'}</span>
            </div>
            <div>
              <span className="text-surface-text-muted block">Word Count</span>
              <span className="font-semibold text-surface-text font-mono tabular-nums">{metadata.wordCount} words</span>
            </div>
            <div>
              <span className="text-surface-text-muted block">Characters</span>
              <span className="font-semibold text-surface-text font-mono tabular-nums">{metadata.charCount}</span>
            </div>
            <div>
              <span className="text-surface-text-muted block">Reading Time</span>
              <span className="font-semibold text-surface-text">~{metadata.readingTimeMinutes} min</span>
            </div>
            <div>
              <span className="text-surface-text-muted block">Page Size</span>
              <span className="font-semibold text-surface-text uppercase">{metadata.pageSize || 'a4'}</span>
            </div>
            <div>
              <span className="text-surface-text-muted block">Orientation</span>
              <span className="font-semibold text-surface-text capitalize">{metadata.orientation || 'portrait'}</span>
            </div>
            <div className="col-span-2 pt-1 border-t border-surface-border flex items-center justify-between">
              <div>
                <span className="text-surface-text-muted block">Page Numbers</span>
                <span className="font-semibold text-surface-text capitalize">
                  {(metadata.pageNumberFormat || 'page_x_of_y').replace(/_/g, ' ')} ({metadata.pageNumberPosition || 'right'})
                </span>
              </div>
              <button
                onClick={() => setPageNumberModalOpen(true)}
                className="text-xs text-brand-primary font-semibold hover:underline bg-surface-primary px-2 py-1 rounded border border-surface-border shadow-2xs"
              >
                Configure...
              </button>
            </div>
          </div>
        </div>

        {/* Related Dates & People */}
        <div className="bg-backstage-card-bg border border-backstage-border rounded-lg p-5 space-y-4">
          <h2 className="text-sm font-semibold text-brand-primary uppercase tracking-wider">Dates & Author</h2>

          <div className="space-y-3 text-xs">
            <div className="flex items-center gap-3">
              <Calendar className="w-4 h-4 text-surface-text-muted" />
              <div>
                <span className="text-surface-text-muted block">Created</span>
                <span className="font-medium text-surface-text">{new Date(metadata.createdAt || Date.now()).toLocaleString()}</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Clock className="w-4 h-4 text-surface-text-muted" />
              <div>
                <span className="text-surface-text-muted block">Last Modified</span>
                <span className="font-medium text-surface-text">{new Date(metadata.updatedAt || Date.now()).toLocaleString()}</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <User className="w-4 h-4 text-surface-text-muted" />
              <div>
                <span className="text-surface-text-muted block">Author</span>
                <span className="font-medium text-surface-text">{metadata.author || 'Executive User'}</span>
              </div>
            </div>
            <div className="flex items-center gap-3 pt-2 border-t border-surface-border">
              <Save className="w-4 h-4 text-emerald-500" />
              <div>
                <span className="text-surface-text-muted block">Auto-Save Protection</span>
                <span className="font-medium text-surface-text">
                  {isAutoSaveEnabled && autoSaveIntervalSeconds > 0
                    ? `Enabled (Every ${formatAutoSaveInterval(autoSaveIntervalSeconds)})`
                    : 'Disabled'}
                  {lastAutoSavedAt && ` · Saved at ${new Date(lastAutoSavedAt).toLocaleTimeString()}`}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="flex items-center gap-3 pt-4 border-t border-surface-border">
        <button
          onClick={onReturnToDoc}
          className="bg-brand-primary hover:bg-brand-primary-hover text-white px-5 py-2 rounded text-xs font-medium transition cursor-pointer"
        >
          Return to Document
        </button>
        <button
          onClick={onGoToSaveAs}
          className="bg-dialog-btn-secondary-bg hover:bg-dialog-btn-secondary-hover text-dialog-btn-secondary-text border border-dialog-btn-secondary-border px-5 py-2 rounded text-xs font-medium transition cursor-pointer"
        >
          Save As Copy
        </button>
        <button
          onClick={onGoToExport}
          className="bg-dialog-btn-secondary-bg hover:bg-dialog-btn-secondary-hover text-dialog-btn-secondary-text border border-dialog-btn-secondary-border px-5 py-2 rounded text-xs font-medium transition cursor-pointer"
        >
          Export Formats
        </button>
      </div>
    </div>
  );
};
