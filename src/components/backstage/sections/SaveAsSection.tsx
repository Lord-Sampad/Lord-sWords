import React from 'react';
import { Laptop, Save } from 'lucide-react';

export type SaveAsFormat = 'docx' | 'pdf' | 'odt' | 'rtf' | 'txt' | 'html' | 'md';

interface SaveAsSectionProps {
  fileName: string;
  setFileName: (name: string) => void;
  format: SaveAsFormat;
  setFormat: (fmt: SaveAsFormat) => void;
  onSave: () => void;
  onCancel: () => void;
}

export const SaveAsSection: React.FC<SaveAsSectionProps> = ({
  fileName,
  setFileName,
  format,
  setFormat,
  onSave,
  onCancel,
}) => {
  return (
    <div className="max-w-4xl space-y-6">
      <h1 className="text-2xl font-bold text-surface-text border-b border-surface-border pb-3">Save As</h1>
      <p className="text-xs text-surface-text-muted">
        Save a new copy of your document to your device in your preferred file format:
      </p>

      <div className="bg-backstage-card-bg border border-backstage-border rounded-xl p-6 space-y-5">
        {/* File Name */}
        <div>
          <label className="block text-xs font-semibold text-surface-text mb-1.5">File Name</label>
          <input
            type="text"
            value={fileName}
            onChange={(e) => setFileName(e.target.value)}
            className="w-full bg-input-bg border border-input-border rounded-md px-3 py-2 text-xs text-input-text outline-none focus:border-brand-primary"
            placeholder="Enter file name..."
          />
        </div>

        {/* Format Selection Cards */}
        <div>
          <label className="block text-xs font-semibold text-surface-text mb-2">Save as type</label>
          <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {[
              { id: 'docx', label: 'Word Document (.docx)', desc: 'Standard Microsoft Word format' },
              { id: 'pdf', label: 'PDF Document (.pdf)', desc: 'High-DPI fixed layout for printing and sharing' },
              { id: 'odt', label: 'OpenDocument Text (.odt)', desc: 'Apache OpenOffice & LibreOffice' },
              { id: 'rtf', label: 'Rich Text Format (.rtf)', desc: 'WordPad, TextEdit & cross-platform' },
              { id: 'txt', label: 'Plain Text (.txt)', desc: 'Unformatted plain text' },
              { id: 'html', label: 'Web Page (.html)', desc: 'Standalone formatted HTML web page' },
              { id: 'md', label: 'Markdown (.md)', desc: 'GitHub Flavored Markdown for notes' },
            ].map((fmt) => (
              <button
                key={fmt.id}
                onClick={() => setFormat(fmt.id as SaveAsFormat)}
                className={`text-left p-3 rounded-lg border transition cursor-pointer flex flex-col justify-between ${
                  format === fmt.id
                    ? 'border-brand-primary bg-brand-primary/10 ring-2 ring-brand-primary/20'
                    : 'border-surface-border bg-surface-primary hover:bg-surface-hover'
                }`}
              >
                <div className="font-semibold text-xs text-surface-text">{fmt.label}</div>
                <div className="text-[10px] text-surface-text-muted mt-1">{fmt.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Save Destination */}
        <div className="p-3 bg-surface-primary border border-surface-border rounded-lg flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Laptop className="w-5 h-5 text-brand-primary" />
            <div>
              <span className="text-xs font-semibold text-surface-text block">Destination: This PC / Downloads</span>
              <span className="text-[10px] text-surface-text-muted">File will download directly to your default browser downloads folder.</span>
            </div>
          </div>
          <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
            Ready
          </span>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3 pt-2">
          <button
            onClick={onSave}
            className="bg-brand-primary hover:bg-brand-primary-hover text-white px-6 py-2.5 rounded text-xs font-semibold transition flex items-center gap-2 cursor-pointer shadow-xs"
          >
            <Save className="w-4 h-4" />
            <span>Save Copy</span>
          </button>
          <button
            onClick={onCancel}
            className="bg-dialog-btn-secondary-bg hover:bg-dialog-btn-secondary-hover text-dialog-btn-secondary-text border border-dialog-btn-secondary-border px-5 py-2.5 rounded text-xs font-medium transition cursor-pointer"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
