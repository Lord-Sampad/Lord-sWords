import React from 'react';
import { OfficeAppTheme, useDocumentStore } from '../../../store/documentStore';

interface AccountSectionProps {
  theme: OfficeAppTheme;
  onThemeChange: (newTheme: OfficeAppTheme) => void;
}

export const AccountSection: React.FC<AccountSectionProps> = ({
  theme,
  onThemeChange,
}) => {
  const authorName = useDocumentStore((s) => s.metadata.author?.trim() || 'Local User');
  const initials = authorName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'SW';

  return (
    <div className="max-w-4xl space-y-6">
      <h1 className="text-2xl font-bold text-surface-text border-b border-surface-border pb-3">Account</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* User Profile */}
        <div className="bg-backstage-card-bg border border-backstage-border rounded-xl p-5 space-y-4">
          <h3 className="text-xs font-bold text-brand-primary uppercase tracking-wider">User Information</h3>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-brand-primary text-white font-bold text-lg flex items-center justify-center shadow-sm">
              {initials}
            </div>
            <div>
              <h4 className="font-bold text-sm text-surface-text">{authorName}</h4>
              <span className="text-xs text-surface-text-muted block">Local workspace profile</span>
              <span className="inline-block mt-1 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/30">
                Offline Profile
              </span>
            </div>
          </div>

          {/* Theme Setting */}
          <div className="pt-3 border-t border-surface-border">
            <label className="text-xs font-semibold text-surface-text block mb-1.5">Theme</label>
            <select
              value={theme}
              onChange={(e) => onThemeChange(e.target.value as OfficeAppTheme)}
              className="w-full bg-input-bg border border-input-border rounded px-3 py-1.5 text-xs text-input-text focus:border-brand-primary focus:outline-none"
            >
              <option value="colorful">Colorful Light (Signet Blue)</option>
              <option value="colorful-dark">Colorful Dark (Deep Blue)</option>
              <option value="dark">Dark (Charcoal)</option>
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
              <h4 className="font-bold text-sm text-surface-text">Signet Word</h4>
              <span className="text-xs text-surface-text-muted">Desktop Document Editor</span>
            </div>
          </div>

          <div className="space-y-1.5 text-xs text-surface-text-muted pt-2 border-t border-surface-border">
            <div className="flex justify-between">
              <span>Version:</span>
              <span className="font-mono text-surface-text">1.0</span>
            </div>
            <div className="flex justify-between">
              <span>Format Support:</span>
              <span className="text-surface-text">DOCX, ODT, PDF, RTF, HTML, TXT</span>
            </div>
            <div className="flex justify-between">
              <span>Storage:</span>
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">Local Offline Workspace</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
