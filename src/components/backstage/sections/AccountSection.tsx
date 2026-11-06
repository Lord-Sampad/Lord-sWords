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
      <h1 className="text-2xl font-bold text-slate-900 border-b pb-3">Account</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* User Profile */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">
          <h3 className="text-xs font-bold text-[#185ABD] uppercase tracking-wider">User Information</h3>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-[#185ABD] text-white font-bold text-lg flex items-center justify-center shadow-sm">
              EU
            </div>
            <div>
              <h4 className="font-bold text-sm text-slate-900">Executive User</h4>
              <span className="text-xs text-slate-500">sampadchakrabarty81@gmail.com</span>
              <span className="inline-block mt-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                Connected · Local Admin
              </span>
            </div>
          </div>

          {/* Office Theme Setting */}
          <div className="pt-3 border-t border-slate-200">
            <label className="text-xs font-semibold text-slate-700 block mb-1.5">Office Theme</label>
            <select
              value={theme}
              onChange={(e) => onThemeChange(e.target.value as OfficeAppTheme)}
              className="w-full bg-white dark:bg-[#2D2D2D] border border-slate-300 dark:border-slate-600 rounded px-3 py-1.5 text-xs text-slate-800 dark:text-slate-100"
            >
              <option value="colorful">Colorful (Word 365 Blue)</option>
              <option value="dark">Dark (Office Black / Dark Gray)</option>
              <option value="light">White / Light</option>
              <option value="system">Use System Setting</option>
            </select>
          </div>
        </div>

        {/* Product Information */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-3">
          <h3 className="text-xs font-bold text-[#185ABD] uppercase tracking-wider">Product Information</h3>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#185ABD] rounded-lg flex items-center justify-center shadow-sm text-white font-black text-lg">
              W
            </div>
            <div>
              <h4 className="font-bold text-sm text-slate-900">DocuWord Pro for Windows</h4>
              <span className="text-xs text-slate-500">Microsoft Word 365 Architecture Edition</span>
            </div>
          </div>

          <div className="space-y-1.5 text-xs text-slate-600 pt-2 border-t border-slate-200">
            <div className="flex justify-between">
              <span>Version:</span>
              <span className="font-mono text-slate-800">24.10 (Build 17928.20156)</span>
            </div>
            <div className="flex justify-between">
              <span>Architecture:</span>
              <span className="font-mono text-slate-800">64-bit WebAssembly & Native Desktop</span>
            </div>
            <div className="flex justify-between">
              <span>License:</span>
              <span className="font-semibold text-emerald-600">Active · Standalone Offline</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
