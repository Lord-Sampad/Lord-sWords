import React from 'react';
import { useDocumentStore } from '../../../store/documentStore';
import { TauriDocxService } from '../../../services/tauriDocxService';
import {
  exportToDocx,
  exportToPdf,
  exportToOdt,
  exportToTxt,
  exportToHtml,
} from '../../../lib/exportEngine';

interface ExportSectionProps {
  onCloseBackstage: () => void;
}

export const ExportSection: React.FC<ExportSectionProps> = ({ onCloseBackstage }) => {
  const { metadata, content } = useDocumentStore();

  return (
    <div className="max-w-4xl space-y-6">
      <h1 className="text-2xl font-bold text-slate-900 border-b pb-3">Export Document (All Formats)</h1>
      <p className="text-xs text-slate-600">
        Generate native files directly in your browser or local system without uploading to any remote server:
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* .docx */}
        <div className="border border-slate-200 hover:border-[#185ABD] rounded-lg p-5 bg-white shadow-xs transition flex flex-col justify-between">
          <div>
            <div className="w-9 h-9 bg-blue-100 rounded flex items-center justify-center text-[#185ABD] font-bold text-xs mb-3">
              DOCX
            </div>
            <h3 className="font-bold text-sm text-slate-900 mb-1">Microsoft Word (.docx)</h3>
            <p className="text-xs text-slate-500 mb-4">
              Standard OpenXML file compatible with desktop Microsoft Office, Google Docs, and LibreOffice.
            </p>
          </div>
          <button
            onClick={() => exportToDocx(metadata.title, TauriDocxService.getEngine().toHtml() || content, {
              margins: metadata.margins,
              orientation: metadata.orientation as any,
            })}
            className="w-full bg-[#185ABD] hover:bg-[#104A9B] text-white py-2 rounded text-xs font-semibold transition cursor-pointer"
          >
            Download .docx
          </button>
        </div>

        {/* .pdf */}
        <div className="border border-slate-200 hover:border-[#185ABD] rounded-lg p-5 bg-white shadow-xs transition flex flex-col justify-between">
          <div>
            <div className="w-9 h-9 bg-rose-100 rounded flex items-center justify-center text-rose-600 font-bold text-xs mb-3">
              PDF
            </div>
            <h3 className="font-bold text-sm text-slate-900 mb-1">Portable Document Format (.pdf)</h3>
            <p className="text-xs text-slate-500 mb-4">
              High-resolution vector document ready for professional printing, sharing, and archiving.
            </p>
          </div>
          <button
            onClick={() => {
              onCloseBackstage();
              exportToPdf(metadata.title);
            }}
            className="w-full bg-rose-600 hover:bg-rose-700 text-white py-2 rounded text-xs font-semibold transition cursor-pointer"
          >
            Print / Save as PDF
          </button>
        </div>

        {/* .odt */}
        <div className="border border-slate-200 hover:border-[#185ABD] rounded-lg p-5 bg-white shadow-xs transition flex flex-col justify-between">
          <div>
            <div className="w-9 h-9 bg-emerald-100 rounded flex items-center justify-center text-emerald-600 font-bold text-xs mb-3">
              ODT
            </div>
            <h3 className="font-bold text-sm text-slate-900 mb-1">OpenDocument Text (.odt)</h3>
            <p className="text-xs text-slate-500 mb-4">
              Open standard OASIS format supported by LibreOffice, Apache OpenOffice, and AbiWord.
            </p>
          </div>
          <button
            onClick={() => exportToOdt(metadata.title, TauriDocxService.getEngine().toHtml() || content)}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-2 rounded text-xs font-semibold transition cursor-pointer"
          >
            Download .odt
          </button>
        </div>

        {/* .txt & .html */}
        <div className="border border-slate-200 hover:border-[#185ABD] rounded-lg p-5 bg-white shadow-xs transition flex flex-col justify-between">
          <div>
            <div className="w-9 h-9 bg-slate-100 rounded flex items-center justify-center text-slate-700 font-bold text-xs mb-3">
              TXT/HTML
            </div>
            <h3 className="font-bold text-sm text-slate-900 mb-1">Plain Text or HTML</h3>
            <p className="text-xs text-slate-500 mb-4">
              Clean plain text for code editors, or standalone HTML file with embedded styling.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => exportToTxt(metadata.title, content)}
              className="flex-1 bg-slate-700 hover:bg-slate-800 text-white py-2 rounded text-xs font-semibold transition cursor-pointer"
            >
              .txt
            </button>
            <button
              onClick={() => exportToHtml(metadata.title, TauriDocxService.getEngine().toHtml() || content)}
              className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 py-2 rounded text-xs font-semibold transition cursor-pointer"
            >
              .html
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
