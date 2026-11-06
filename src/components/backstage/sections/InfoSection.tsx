import React from 'react';
import { Calendar, Clock, User, Save } from 'lucide-react';
import { useDocumentStore } from '../../../store/documentStore';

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
    lastAutoSavedAt,
  } = useDocumentStore();

  return (
    <div className="max-w-4xl space-y-6">
      <h1 className="text-2xl font-bold text-slate-900 border-b pb-3">Document Information</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Properties Box */}
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-5 space-y-4">
          <h2 className="text-sm font-semibold text-[#185ABD] uppercase tracking-wider">Properties</h2>

          <div className="grid grid-cols-2 gap-4 text-xs">
            <div>
              <span className="text-slate-500 block">Title</span>
              <span className="font-semibold text-slate-800">{metadata.title || 'Untitled Document'}</span>
            </div>
            <div>
              <span className="text-slate-500 block">Word Count</span>
              <span className="font-semibold text-slate-800 font-mono tabular-nums">{metadata.wordCount} words</span>
            </div>
            <div>
              <span className="text-slate-500 block">Characters</span>
              <span className="font-semibold text-slate-800 font-mono tabular-nums">{metadata.charCount}</span>
            </div>
            <div>
              <span className="text-slate-500 block">Reading Time</span>
              <span className="font-semibold text-slate-800">~{metadata.readingTimeMinutes} min</span>
            </div>
            <div>
              <span className="text-slate-500 block">Page Size</span>
              <span className="font-semibold text-slate-800 uppercase">{metadata.pageSize || 'a4'}</span>
            </div>
            <div>
              <span className="text-slate-500 block">Orientation</span>
              <span className="font-semibold text-slate-800 capitalize">{metadata.orientation || 'portrait'}</span>
            </div>
            <div className="col-span-2 pt-1 border-t border-slate-200 flex items-center justify-between">
              <div>
                <span className="text-slate-500 block">Page Numbers</span>
                <span className="font-semibold text-slate-800 capitalize">
                  {(metadata.pageNumberFormat || 'page_x_of_y').replace(/_/g, ' ')} ({metadata.pageNumberPosition || 'right'})
                </span>
              </div>
              <button
                onClick={() => setPageNumberModalOpen(true)}
                className="text-xs text-[#185ABD] font-semibold hover:underline bg-white px-2 py-1 rounded border border-slate-200 shadow-2xs"
              >
                Configure...
              </button>
            </div>
          </div>
        </div>

        {/* Related Dates & People */}
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-5 space-y-4">
          <h2 className="text-sm font-semibold text-[#185ABD] uppercase tracking-wider">Dates & Author</h2>

          <div className="space-y-3 text-xs">
            <div className="flex items-center gap-3">
              <Calendar className="w-4 h-4 text-slate-400" />
              <div>
                <span className="text-slate-500 block">Created</span>
                <span className="font-medium text-slate-700">{new Date(metadata.createdAt || Date.now()).toLocaleString()}</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Clock className="w-4 h-4 text-slate-400" />
              <div>
                <span className="text-slate-500 block">Last Modified</span>
                <span className="font-medium text-slate-700">{new Date(metadata.updatedAt || Date.now()).toLocaleString()}</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <User className="w-4 h-4 text-slate-400" />
              <div>
                <span className="text-slate-500 block">Author</span>
                <span className="font-medium text-slate-700">{metadata.author || 'Executive User'}</span>
              </div>
            </div>
            <div className="flex items-center gap-3 pt-2 border-t border-slate-200">
              <Save className="w-4 h-4 text-emerald-600" />
              <div>
                <span className="text-slate-500 block">Auto-Save Protection</span>
                <span className="font-medium text-slate-700">
                  {isAutoSaveEnabled ? 'Enabled (Every 30 seconds)' : 'Disabled'}
                  {lastAutoSavedAt && ` · Saved at ${new Date(lastAutoSavedAt).toLocaleTimeString()}`}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="flex items-center gap-3 pt-4 border-t border-slate-200">
        <button
          onClick={onReturnToDoc}
          className="bg-[#185ABD] hover:bg-[#104A9B] text-white px-5 py-2 rounded text-xs font-medium transition cursor-pointer"
        >
          Return to Document
        </button>
        <button
          onClick={onGoToSaveAs}
          className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-5 py-2 rounded text-xs font-medium transition cursor-pointer"
        >
          Save As Copy
        </button>
        <button
          onClick={onGoToExport}
          className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-5 py-2 rounded text-xs font-medium transition cursor-pointer"
        >
          Export Formats
        </button>
      </div>
    </div>
  );
};
