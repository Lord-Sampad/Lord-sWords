import React, { useState } from 'react';
import { OfficeAppTheme } from '../../../store/documentStore';
import { useDocumentStore } from '../../../store/documentStore';

interface OptionsSectionProps {
  onApplyTheme: (theme: OfficeAppTheme) => void;
  onCloseBackstage: () => void;
  onShowToast: (msg: string) => void;
}

export const OptionsSection: React.FC<OptionsSectionProps> = ({
  onApplyTheme,
  onCloseBackstage,
  onShowToast,
}) => {
  const {
    metadata,
    appTheme,
    showFormattingMarks,
    toggleFormattingMarks,
    isSpellCheckEnabled,
    toggleSpellCheck,
    isAutoSaveEnabled,
    toggleAutoSave,
  } = useDocumentStore();

  const [optionsActiveTab, setOptionsActiveTab] = useState<
    'general' | 'display' | 'proofing' | 'save' | 'language' | 'advanced'
  >('general');
  const [optUserName, setOptUserName] = useState(metadata.author || 'Executive User');
  const [optTheme, setOptTheme] = useState<OfficeAppTheme>(appTheme);
  const [optAutoSaveInterval, setOptAutoSaveInterval] = useState('30');
  const [optDefaultFormat, setOptDefaultFormat] = useState('docx');

  const handleThemeChange = (newTheme: OfficeAppTheme) => {
    setOptTheme(newTheme);
    onApplyTheme(newTheme);
  };

  return (
    <div className="max-w-5xl space-y-5">
      <h1 className="text-2xl font-bold text-surface-text border-b border-surface-border pb-3">Word Options</h1>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        {/* Options Category Tabs (Left) */}
        <div className="md:col-span-3 space-y-1 bg-backstage-card-bg p-2 rounded-lg border border-backstage-border">
          {[
            { id: 'general', label: 'General' },
            { id: 'display', label: 'Display' },
            { id: 'proofing', label: 'Proofing' },
            { id: 'save', label: 'Save' },
            { id: 'language', label: 'Language' },
            { id: 'advanced', label: 'Advanced' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setOptionsActiveTab(tab.id as any)}
              className={`w-full text-left px-3 py-2 rounded text-xs font-medium transition cursor-pointer ${
                optionsActiveTab === tab.id
                  ? 'bg-brand-primary text-white font-semibold shadow-2xs'
                  : 'text-surface-text hover:bg-surface-hover'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Options Setting Body (Right) */}
        <div className="md:col-span-9 bg-backstage-card-bg border border-backstage-border rounded-lg p-6 space-y-6">
          {/* 1. General Tab */}
          {optionsActiveTab === 'general' && (
            <div className="space-y-5">
              <h3 className="font-bold text-sm text-surface-text border-b border-surface-border pb-2">User Interface & Personalization</h3>
              <div>
                <label className="block text-xs font-medium text-surface-text mb-1">User Name</label>
                <input
                  type="text"
                  value={optUserName}
                  onChange={(e) => setOptUserName(e.target.value)}
                  className="w-72 bg-input-bg border border-input-border rounded px-3 py-1.5 text-xs text-input-text focus:border-brand-primary focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-surface-text mb-1">Office Theme</label>
                <select
                  value={optTheme}
                  onChange={(e) => handleThemeChange(e.target.value as OfficeAppTheme)}
                  className="w-72 bg-input-bg border border-input-border rounded px-3 py-1.5 text-xs text-input-text focus:border-brand-primary focus:outline-none"
                >
                  <option value="colorful">Colorful (Word 365 Blue)</option>
                  <option value="dark">Dark (Office Black / Dark Gray)</option>
                  <option value="light">White / Light</option>
                  <option value="system">Use System Setting</option>
                </select>
                <span className="text-[10px] text-surface-text-muted block mt-1">
                  Switch between Word Dark Mode, Light Mode, Colorful, or sync with Windows system setting.
                </span>
              </div>
            </div>
          )}

          {/* 2. Display Tab */}
          {optionsActiveTab === 'display' && (
            <div className="space-y-4">
              <h3 className="font-bold text-sm text-surface-text border-b border-surface-border pb-2">Always show these formatting marks on the screen</h3>
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-xs text-surface-text cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showFormattingMarks}
                    onChange={toggleFormattingMarks}
                    className="rounded text-brand-primary"
                  />
                  <span>Paragraph marks (¶)</span>
                </label>
                <label className="flex items-center gap-2 text-xs text-surface-text cursor-pointer">
                  <input type="checkbox" defaultChecked className="rounded text-brand-primary" />
                  <span>Spaces between words (·)</span>
                </label>
                <label className="flex items-center gap-2 text-xs text-surface-text cursor-pointer">
                  <input type="checkbox" defaultChecked className="rounded text-brand-primary" />
                  <span>Hidden text</span>
                </label>
              </div>
            </div>
          )}

          {/* 3. Proofing Tab */}
          {optionsActiveTab === 'proofing' && (
            <div className="space-y-4">
              <h3 className="font-bold text-sm text-surface-text border-b border-surface-border pb-2">When correcting spelling and grammar in Word</h3>
              <div className="space-y-2.5">
                <label className="flex items-center gap-2 text-xs text-surface-text cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isSpellCheckEnabled}
                    onChange={toggleSpellCheck}
                    className="rounded text-brand-primary"
                  />
                  <span className="font-medium">Check spelling as you type</span>
                </label>
                <label className="flex items-center gap-2 text-xs text-surface-text cursor-pointer">
                  <input type="checkbox" defaultChecked className="rounded text-brand-primary" />
                  <span>Ignore words in UPPERCASE</span>
                </label>
                <label className="flex items-center gap-2 text-xs text-surface-text cursor-pointer">
                  <input type="checkbox" defaultChecked className="rounded text-brand-primary" />
                  <span>Ignore words that contain numbers</span>
                </label>
              </div>
            </div>
          )}

          {/* 4. Save Tab */}
          {optionsActiveTab === 'save' && (
            <div className="space-y-4">
              <h3 className="font-bold text-sm text-surface-text border-b border-surface-border pb-2">Save documents</h3>
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-surface-text mb-1">Save files in this format:</label>
                  <select
                    value={optDefaultFormat}
                    onChange={(e) => setOptDefaultFormat(e.target.value)}
                    className="w-72 bg-input-bg border border-input-border rounded px-3 py-1.5 text-xs text-input-text focus:border-brand-primary focus:outline-none"
                  >
                    <option value="docx">Word Document (*.docx)</option>
                    <option value="pdf">PDF Document (*.pdf)</option>
                    <option value="odt">OpenDocument Text (*.odt)</option>
                  </select>
                </div>

                <div className="pt-2">
                  <label className="flex items-center gap-2 text-xs text-surface-text cursor-pointer mb-2">
                    <input
                      type="checkbox"
                      checked={isAutoSaveEnabled}
                      onChange={toggleAutoSave}
                      className="rounded text-brand-primary"
                    />
                    <span className="font-medium">Save AutoRecover information every 30 seconds</span>
                  </label>
                  <span className="text-[11px] text-surface-text-muted block">
                    AutoRecover file location: Local Storage (`docuword_current_doc_v1`)
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* 5. Language Tab */}
          {optionsActiveTab === 'language' && (
            <div className="space-y-4">
              <h3 className="font-bold text-sm text-surface-text border-b border-surface-border pb-2">Office authoring languages and proofing</h3>
              <div className="p-3 bg-surface-primary border border-surface-border rounded text-xs space-y-1">
                <span className="font-semibold text-surface-text">English (United States) &lt;preferred&gt;</span>
                <span className="text-emerald-600 dark:text-emerald-400 block text-[11px]">Proofing installed · Standard dictionary active</span>
              </div>
            </div>
          )}

          {/* 6. Advanced Tab */}
          {optionsActiveTab === 'advanced' && (
            <div className="space-y-4">
              <h3 className="font-bold text-sm text-surface-text border-b border-surface-border pb-2">Advanced Editing Options</h3>
              <div className="space-y-2 text-xs text-surface-text">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" defaultChecked className="rounded text-brand-primary" />
                  <span>Typing replaces selected text</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" defaultChecked className="rounded text-brand-primary" />
                  <span>When selecting, automatically select entire word</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" defaultChecked className="rounded text-brand-primary" />
                  <span>Allow text to be dragged and dropped</span>
                </label>
              </div>
            </div>
          )}

          {/* OK / Cancel Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-surface-border">
            <button
              onClick={() => {
                onApplyTheme(optTheme);
                onShowToast('Options & Office Theme applied successfully!');
                onCloseBackstage();
              }}
              className="bg-brand-primary hover:bg-brand-primary-hover text-white px-5 py-2 rounded text-xs font-semibold transition cursor-pointer"
            >
              OK
            </button>
            <button
              onClick={onCloseBackstage}
              className="bg-dialog-btn-secondary-bg hover:bg-dialog-btn-secondary-hover text-dialog-btn-secondary-text border border-dialog-btn-secondary-border px-5 py-2 rounded text-xs font-medium transition cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
