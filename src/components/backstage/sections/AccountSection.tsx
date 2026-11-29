import React from 'react';
import { OfficeAppTheme } from '../../../store/documentStore';

interface AccountSectionProps {
  theme: OfficeAppTheme;
  onThemeChange: (newTheme: OfficeAppTheme) => void;
}

export const AccountSection: React.FC<AccountSectionProps> = ({
  theme,
  onThemeChange,
}) => {
  return (
    <div className="max-w-4xl space-y-6">
      <h1 className="text-2xl font-bold text-surface-text border-b border-surface-border pb-3">Account</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* User Profile */}
        <div className="bg-backstage-card-bg border border-backstage-border rounded-xl p-5 space-y-4">
          <h3 className="text-xs font-bold text-brand-primary uppercase tracking-wider">User Information</h3>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-brand-primary text-white font-bold text-lg flex items-center justify-center shadow-sm">
              EU
            </div>
            <div>
              <h4 className="font-bold text-sm text-surface-text">Executive User</h4>
              <span className="text-xs text-surface-text-muted">sampadchakrabarty81@gmail.com</span>
              <span className="inline-block mt-1 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/30">
                Connected · Local Admin
              </span>
            </div>
          </div>

          {/* Office Theme Setting */}
          <div className="pt-3 border-t border-surface-border">
            <label className="text-xs font-semibold text-surface-text block mb-1.5">Office Theme</label>
            <select
              value={theme}
              onChange={(e) => onThemeChange(e.target.value as OfficeAppTheme)}
              className="w-full bg-input-bg border border-input-border rounded px-3 py-1.5 text-xs text-input-text focus:border-brand-primary focus:outline-none"
            >
              <option value="colorful">Colorful Light (Word Blue)</option>
              <option value="colorful-dark">Colorful Dark (Branded Dark)</option>
              <option value="dark">Dark (Office Black / Dark Gray)</option>
              <option value="light">White / Light</option>
              <option value="system">Use System Setting</option>
            </select>
          </div>
        </div>

        {/* Product Information */}
        <div className="bg-backstage-card-bg border border-backstage-border rounded-xl p-5 space-y-3">
          <h3 className="text-xs font-bold text-brand-primary uppercase tracking-wider">Product Information</h3>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg overflow-hidden shadow-sm border border-slate-200 dark:border-slate-700 shrink-0">
              <img src="/app-icon.png" alt="Signet Word" className="w-full h-full object-cover" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-surface-text">Signet Word for Windows</h4>
              <span className="text-xs text-surface-text-muted">Microsoft Word 365 Architecture Edition</span>
            </div>
          </div>

          <div className="space-y-1.5 text-xs text-surface-text-muted pt-2 border-t border-surface-border">
            <div className="flex justify-between">
              <span>Version:</span>
              <span className="font-mono text-surface-text">24.10 (Build 17928.20156)</span>
            </div>
            <div className="flex justify-between">
              <span>Architecture:</span>
              <span className="font-mono text-surface-text">64-bit WebAssembly & Native Desktop</span>
            </div>
            <div className="flex justify-between">
              <span>License:</span>
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">Active · Standalone Offline</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
