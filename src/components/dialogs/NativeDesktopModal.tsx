import React, { useState } from 'react';
import { X, FileCode2, Copy, Check, Terminal, ShieldCheck, Cpu, HardDrive } from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';

export const NativeDesktopModal: React.FC = () => {
  const { isDesktopModalOpen, setDesktopModalOpen } = useDocumentStore();
  const [copied, setCopied] = useState(false);

  if (!isDesktopModalOpen) return null;

  const buildCommand = `npm run tauri:build`;

  const handleCopy = () => {
    navigator.clipboard.writeText(buildCommand);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 select-none animate-in fade-in duration-150 no-print">
      <div className="bg-white dark:bg-[#1E1E1E] text-slate-800 dark:text-slate-100 rounded-xl shadow-2xl border border-slate-300 dark:border-[#383838] w-full max-w-xl overflow-hidden text-slate-800">
        {/* Titlebar */}
        <div className="bg-gradient-to-r from-[#185ABD] to-[#104A9B] text-white px-5 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <FileCode2 className="w-5 h-5 text-cyan-300" />
            <div>
              <h3 className="font-bold text-sm">Native Windows .exe App Architecture</h3>
              <p className="text-[10px] text-white/70">Rust Tauri v2 Desktop Packaging & Execution</p>
            </div>
          </div>
          <button
            onClick={() => setDesktopModalOpen(false)}
            className="p-1 hover:bg-white/20 rounded-md text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-4 text-xs">
          <p className="text-slate-600 leading-relaxed">
            DocuWord Pro is fully architected as a native Windows desktop application with <strong>Rust Tauri v2</strong>.
            The complete source configuration is ready in <code className="bg-slate-100 text-blue-800 font-mono px-1 py-0.5 rounded">src-tauri/</code>.
          </p>

          {/* Key Advantages */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 dark:bg-[#252526] dark:border-slate-700">
              <Cpu className="w-4 h-4 text-[#185ABD] mb-1.5" />
              <h4 className="font-semibold text-slate-800 text-[11px] mb-0.5">Native Rust Core</h4>
              <p className="text-[10px] text-slate-500">Low RAM usage (~40MB) using Windows native WebView2 runtime.</p>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 dark:bg-[#252526] dark:border-slate-700">
              <HardDrive className="w-4 h-4 text-emerald-600 mb-1.5" />
              <h4 className="font-semibold text-slate-800 text-[11px] mb-0.5">100% Offline</h4>
              <p className="text-[10px] text-slate-500">Full word processing, formatting, and export without cloud lock-in.</p>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 dark:bg-[#252526] dark:border-slate-700">
              <ShieldCheck className="w-4 h-4 text-indigo-600 mb-1.5" />
              <h4 className="font-semibold text-slate-800 text-[11px] mb-0.5">Windows Installer</h4>
              <p className="text-[10px] text-slate-500">Generates standalone .exe and NSIS setup installer packages.</p>
            </div>
          </div>

          {/* Terminal Command */}
          <div>
            <label className="block text-slate-700 font-semibold mb-1 flex items-center gap-1.5">
              <Terminal className="w-3.5 h-3.5 text-slate-500" />
              <span>Compilation Command:</span>
            </label>
            <div className="bg-slate-900 text-emerald-400 p-3 rounded-lg font-mono flex items-center justify-between text-xs shadow-inner">
              <span>{buildCommand}</span>
              <button
                onClick={handleCopy}
                className="bg-white/10 hover:bg-white/20 text-white px-2 py-1 rounded text-[11px] flex items-center gap-1 transition"
              >
                {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>

          {/* Output path info */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-[11px] text-blue-900">
            <span className="font-semibold block mb-0.5">Compiled Windows .exe output path:</span>
            <span className="font-mono text-slate-700">src-tauri/target/release/bundle/nsis/DocuWord_Pro_1.0.0_x64-setup.exe</span>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-50 px-6 py-3 border-t border-slate-200 flex justify-end gap-2 dark:bg-[#252526] dark:border-slate-700">
          <button
            onClick={() => setDesktopModalOpen(false)}
            className="px-4 py-2 bg-[#185ABD] dark:bg-[#2B2B2B] text-white dark:border-b dark:border-[#383838] hover:bg-[#104A9B] text-white font-semibold rounded-md text-xs transition"
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
};
