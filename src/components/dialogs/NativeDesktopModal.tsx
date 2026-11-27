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
      <div className="bg-dialog-bg text-dialog-text rounded-xl shadow-2xl border border-dialog-border w-full max-w-xl overflow-hidden">
        {/* Titlebar */}
        <div className="bg-dialog-header-bg text-dialog-header-text border-b border-dialog-border px-4 py-2.5 flex items-center justify-between select-none">
          <div className="flex items-center gap-2.5">
            <FileCode2 className="w-5 h-5 text-brand-primary" />
            <div>
              <h3 className="font-semibold text-xs tracking-wide text-dialog-header-text">Native Windows .exe App Architecture</h3>
              <p className="text-[10px] text-dialog-text-muted">Rust Tauri v2 Desktop Packaging & Execution</p>
            </div>
          </div>
          <button
            onClick={() => setDesktopModalOpen(false)}
            className="w-7 h-7 flex items-center justify-center rounded text-dialog-text-muted hover:text-dialog-text hover:bg-black/5 dark:hover:bg-white/10 transition cursor-pointer"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-4 text-xs">
          <p className="text-dialog-text leading-relaxed">
            Signet Word is fully architected as a native Windows desktop application with <strong>Rust Tauri v2</strong>.
            The complete source configuration is ready in <code className="bg-dialog-panel-bg border border-dialog-panel-border text-brand-primary font-mono px-1 py-0.5 rounded">src-tauri/</code>.
          </p>

          {/* Key Advantages */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-dialog-panel-bg border border-dialog-panel-border rounded-lg p-3">
              <Cpu className="w-4 h-4 text-brand-primary mb-1.5" />
              <h4 className="font-semibold text-dialog-text text-[11px] mb-0.5">Native Rust Core</h4>
              <p className="text-[10px] text-dialog-text-muted">Low RAM usage (~40MB) using Windows native WebView2 runtime.</p>
            </div>
            <div className="bg-dialog-panel-bg border border-dialog-panel-border rounded-lg p-3">
              <HardDrive className="w-4 h-4 text-emerald-500 mb-1.5" />
              <h4 className="font-semibold text-dialog-text text-[11px] mb-0.5">100% Offline</h4>
              <p className="text-[10px] text-dialog-text-muted">Full word processing, formatting, and export without cloud lock-in.</p>
            </div>
            <div className="bg-dialog-panel-bg border border-dialog-panel-border rounded-lg p-3">
              <ShieldCheck className="w-4 h-4 text-indigo-500 mb-1.5" />
              <h4 className="font-semibold text-dialog-text text-[11px] mb-0.5">Windows Installer</h4>
              <p className="text-[10px] text-dialog-text-muted">Generates standalone .exe and NSIS setup installer packages.</p>
            </div>
          </div>

          {/* Terminal Command */}
          <div>
            <label className="block text-dialog-text font-semibold mb-1 flex items-center gap-1.5">
              <Terminal className="w-3.5 h-3.5 text-dialog-text-muted" />
              <span>Compilation Command:</span>
            </label>
            <div className="bg-slate-900 text-emerald-400 p-3 rounded-lg font-mono flex items-center justify-between text-xs shadow-inner">
              <span>{buildCommand}</span>
              <button
                onClick={handleCopy}
                className="bg-white/10 hover:bg-white/20 text-white px-2 py-1 rounded text-[11px] flex items-center gap-1 transition cursor-pointer"
              >
                {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>

          {/* Output path info */}
          <div className="bg-brand-primary/10 border border-brand-primary/20 rounded-lg p-3 text-[11px] text-brand-primary">
            <span className="font-semibold block mb-0.5">Compiled Windows .exe output path:</span>
            <span className="font-mono text-dialog-text">src-tauri/target/release/bundle/nsis/Signet_Word_1.0.0_x64-setup.exe</span>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-dialog-footer-bg px-6 py-3 border-t border-dialog-footer-border flex justify-end gap-2">
          <button
            onClick={() => setDesktopModalOpen(false)}
            className="px-4 py-2 bg-brand-primary hover:bg-brand-hover text-white font-semibold rounded-md text-xs transition cursor-pointer shadow-xs"
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
};
