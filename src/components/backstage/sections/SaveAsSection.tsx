import React from 'react';
import { Laptop, Save } from 'lucide-react';

interface SaveAsSectionProps {
  fileName: string;
  setFileName: (name: string) => void;
  format: 'docx' | 'pdf' | 'odt' | 'txt' | 'html';
  setFormat: (fmt: 'docx' | 'pdf' | 'odt' | 'txt' | 'html') => void;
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
      <h1 className="text-2xl font-bold text-slate-900 border-b pb-3">Save As</h1>
      <p className="text-xs text-slate-600">
        Save a new copy of your document to your device in your preferred file format:
      </p>

      <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 space-y-5">
        {/* File Name */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">File Name</label>
          <input
            type="text"
            value={fileName}
            onChange={(e) => setFileName(e.target.value)}
            className="w-full bg-white border border-slate-300 rounded-md px-3 py-2 text-xs text-slate-900 outline-none focus:border-[#185ABD] focus:ring-1 focus:ring-[#185ABD]"
            placeholder="Enter file name..."
          />
        </div>

        {/* Format Selection Cards */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-2">Save as type</label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { id: 'docx', label: 'Word Document (.docx)', desc: 'Standard Microsoft Word format' },
              { id: 'pdf', label: 'PDF Document (.pdf)', desc: 'Fixed layout for printing and sharing' },
              { id: 'odt', label: 'OpenDocument Text (.odt)', desc: 'LibreOffice & open standards' },
              { id: 'txt', label: 'Plain Text (.txt)', desc: 'Unformatted plain text' },
              { id: 'html', label: 'Web Page (.html)', desc: 'Standalone formatted HTML' },
            ].map((fmt) => (
              <button
                key={fmt.id}
                onClick={() => setFormat(fmt.id as any)}
                className={`text-left p-3 rounded-lg border transition cursor-pointer flex flex-col justify-between ${
                  format === fmt.id
                    ? 'border-[#185ABD] bg-blue-50/70 ring-2 ring-[#185ABD]/20'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <div className="font-semibold text-xs text-slate-800">{fmt.label}</div>
                <div className="text-[10px] text-slate-500 mt-1">{fmt.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Save Destination */}
        <div className="p-3 bg-white border border-slate-200 rounded-lg flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Laptop className="w-5 h-5 text-[#185ABD]" />
            <div>
              <span className="text-xs font-semibold text-slate-800 block">Destination: This PC / Downloads</span>
              <span className="text-[10px] text-slate-400">File will download directly to your default browser downloads folder.</span>
            </div>
          </div>
          <span className="text-[11px] text-emerald-600 font-semibold bg-emerald-50 px-2.5 py-1 rounded-full">
            Ready
          </span>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3 pt-2">
          <button
            onClick={onSave}
            className="bg-[#185ABD] hover:bg-[#104A9B] text-white px-6 py-2.5 rounded text-xs font-semibold transition flex items-center gap-2 cursor-pointer shadow-xs"
          >
            <Save className="w-4 h-4" />
            <span>Save Copy</span>
          </button>
          <button
            onClick={onCancel}
            className="bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 px-5 py-2.5 rounded text-xs font-medium transition cursor-pointer"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
