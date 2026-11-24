import React, { useState, useEffect } from 'react';
import {
  X,
  Check,
  FileText,
  Calendar,
  Sparkles,
  Layout,
  Sliders,
  Trash2,
  ChevronRight,
} from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';

interface HeaderFooterModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HeaderFooterModal: React.FC<HeaderFooterModalProps> = ({ isOpen, onClose }) => {
  const { metadata, setHeaderFooter } = useDocumentStore();

  const [activeTab, setActiveTab] = useState<'header' | 'footer' | 'options'>('header');

  // Header State
  const [showHeader, setShowHeader] = useState<boolean>(metadata.showHeader ?? false);
  const [headerStyle, setHeaderStyle] = useState<string>(metadata.headerStyle || 'austin');
  const [headerText, setHeaderText] = useState<string>(metadata.headerText || '');
  const [headerLeft, setHeaderLeft] = useState<string>('');
  const [headerRight, setHeaderRight] = useState<string>('');

  // Footer State
  const [showFooter, setShowFooter] = useState<boolean>(metadata.showFooter ?? false);
  const [footerStyle, setFooterStyle] = useState<string>(metadata.footerStyle || 'austin');
  const [footerText, setFooterText] = useState<string>(metadata.footerText || '');
  const [footerLeft, setFooterLeft] = useState<string>('');
  const [footerRight, setFooterRight] = useState<string>('');

  // Document Options
  const [differentFirstPage, setDifferentFirstPage] = useState<boolean>(metadata.differentFirstPage || false);
  const [headerTopDist, setHeaderTopDist] = useState<number>(metadata.headerDistanceFromTop ?? 0.5);
  const [footerBottomDist, setFooterBottomDist] = useState<number>(metadata.footerDistanceFromBottom ?? 0.5);

  useEffect(() => {
    if (isOpen) {
      setShowHeader(metadata.showHeader ?? false);
      setHeaderStyle(metadata.headerStyle || 'austin');
      setHeaderText(metadata.headerText || '');
      setShowFooter(metadata.showFooter ?? false);
      setFooterStyle(metadata.footerStyle || 'austin');
      setFooterText(metadata.footerText || '');
      setDifferentFirstPage(metadata.differentFirstPage || false);
      setHeaderTopDist(metadata.headerDistanceFromTop ?? 0.5);
      setFooterBottomDist(metadata.footerDistanceFromBottom ?? 0.5);
    }
  }, [isOpen, metadata]);

  if (!isOpen) return null;

  const handleApply = () => {
    // Combine 3-column text if applicable
    let finalHeader = headerText.trim();
    if (headerStyle === 'three_columns') {
      const parts = [headerLeft.trim(), headerText.trim(), headerRight.trim()].filter(Boolean);
      finalHeader = parts.join('   |   ');
    }

    let finalFooter = footerText.trim();
    if (footerStyle === 'three_columns') {
      const parts = [footerLeft.trim(), footerText.trim(), footerRight.trim()].filter(Boolean);
      finalFooter = parts.join('   |   ');
    }

    setHeaderFooter(finalHeader, finalFooter, showHeader, showFooter, {
      headerStyle,
      footerStyle,
      differentFirstPage,
      headerDistanceFromTop: headerTopDist,
      footerDistanceFromBottom: footerBottomDist,
    });

    onClose();
  };

  const handleClearAll = () => {
    setShowHeader(false);
    setHeaderText('');
    setHeaderLeft('');
    setHeaderRight('');
    setShowFooter(false);
    setFooterText('');
    setFooterLeft('');
    setFooterRight('');
    setHeaderFooter('', '', false, false, {
      headerStyle: 'none',
      footerStyle: 'none',
      differentFirstPage: false,
    });
    onClose();
  };

  const insertTagIntoHeader = (tag: string) => {
    setHeaderText((prev) => (prev ? `${prev} ${tag}` : tag));
  };

  const insertTagIntoFooter = (tag: string) => {
    setFooterText((prev) => (prev ? `${prev} ${tag}` : tag));
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs select-none">
      <div className="bg-white dark:bg-[#1E1E1E] text-slate-800 dark:text-slate-100 rounded-xl shadow-2xl border border-slate-300 dark:border-[#383838] w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-[90vh]">
        {/* Titlebar */}
        <div className="bg-dialog-header-bg text-dialog-header-text border-b border-dialog-border px-4 py-2.5 flex items-center justify-between shrink-0 select-none">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-brand-primary shrink-0" />
            <div>
              <h3 className="font-semibold text-xs tracking-wide">Header & Footer Design & Formatting</h3>
              <p className="text-[10.5px] text-dialog-text-muted">Document Structure & Layout</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded text-dialog-text-muted hover:text-dialog-text hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="bg-slate-100 px-5 pt-2 border-b border-slate-200 flex items-center gap-1 shrink-0 text-xs">
          <button
            onClick={() => setActiveTab('header')}
            className={`px-3.5 py-2 font-semibold rounded-t-md transition flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'header'
                ? 'bg-white text-[#185ABD] border-t-2 border-t-[#185ABD] border-x border-slate-200 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {activeTab === 'header' ? <Check className="w-3.5 h-3.5 text-[#185ABD]" /> : <Layout className="w-3.5 h-3.5" />}
            <span>Header Setup</span>
          </button>
          <button
            onClick={() => setActiveTab('footer')}
            className={`px-3.5 py-2 font-semibold rounded-t-md transition flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'footer'
                ? 'bg-white text-[#185ABD] border-t-2 border-t-[#185ABD] border-x border-slate-200 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {activeTab === 'footer' ? <Check className="w-3.5 h-3.5 text-[#185ABD]" /> : <Layout className="w-3.5 h-3.5 rotate-180" />}
            <span>Footer Setup</span>
          </button>
          <button
            onClick={() => setActiveTab('options')}
            className={`px-3.5 py-2 font-semibold rounded-t-md transition flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'options'
                ? 'bg-white text-[#185ABD] border-t-2 border-t-[#185ABD] border-x border-slate-200 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {activeTab === 'options' ? <Check className="w-3.5 h-3.5 text-[#185ABD]" /> : <Sliders className="w-3.5 h-3.5" />}
            <span>Options & Margins</span>
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1 text-xs text-slate-700">
          {/* TAB 1: HEADER */}
          {activeTab === 'header' && (
            <div className="space-y-4">
              {/* Header Toggle */}
              <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-lg dark:bg-[#252526] dark:border-slate-700">
                <div>
                  <span className="font-semibold text-slate-800 block text-xs">Enable Document Header</span>
                  <span className="text-[11px] text-slate-500">
                    Displays header text or styling across top margins
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={showHeader}
                  onChange={(e) => setShowHeader(e.target.checked)}
                  className="w-4 h-4 rounded text-[#185ABD] accent-[#185ABD] cursor-pointer"
                />
              </div>

              {/* Built-in Header Gallery Styles */}
              <div>
                <label className="block text-slate-700 font-semibold mb-1.5 uppercase tracking-wider text-[10px]">
                  Header Gallery Styles:
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'austin', name: 'Austin (Underline)', desc: 'Document title with clean lower border line' },
                    { id: 'banded', name: 'Banded Header', desc: 'Light blue subtle background banner bar' },
                    { id: 'three_columns', name: 'Three Columns', desc: 'Left title, center date, right department' },
                    { id: 'minimal', name: 'Minimalist Clean', desc: 'Simple small text without divider rule' },
                    { id: 'corporate', name: 'Corporate Formal', desc: 'Bold title with page badge' },
                    { id: 'none', name: 'None (Clean Page)', desc: 'Completely blank top margin' },
                  ].map((style) => (
                    <button
                      key={style.id}
                      onClick={() => {
                        setHeaderStyle(style.id);
                        if (style.id === 'none') setShowHeader(false);
                        else setShowHeader(true);
                      }}
                      className={`relative p-2.5 rounded-lg border text-left transition flex flex-col justify-between cursor-pointer ${
                        headerStyle === style.id
                          ? 'border-[#185ABD] bg-blue-50/80 ring-2 ring-[#185ABD]/30 font-semibold shadow-xs'
                          : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      {headerStyle === style.id && (
                        <Check className="w-3.5 h-3.5 text-[#185ABD] absolute top-2 right-2" />
                      )}
                      <span className="font-semibold text-slate-800 text-xs block truncate pr-4">{style.name}</span>
                      <span className="text-[10px] text-slate-400 mt-1 line-clamp-2">{style.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Header Text Input */}
              {headerStyle !== 'three_columns' ? (
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">
                    Header Title / Subject:
                  </label>
                  <input
                    type="text"
                    value={headerText}
                    onChange={(e) => setHeaderText(e.target.value)}
                    placeholder="Enter document header text (e.g. Quarterly Strategic Report)"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white dark:bg-[#202020] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-[#383838] outline-none focus:border-[#185ABD] focus:ring-1 focus:ring-[#185ABD]"
                  />
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-slate-600 mb-1 text-[11px] font-medium">Left Zone:</label>
                    <input
                      type="text"
                      value={headerLeft}
                      onChange={(e) => setHeaderLeft(e.target.value)}
                      placeholder="e.g. Company Name"
                      className="w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white dark:bg-[#202020] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-[#383838] outline-none focus:border-[#185ABD]"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 mb-1 text-[11px] font-medium">Center Zone:</label>
                    <input
                      type="text"
                      value={headerText}
                      onChange={(e) => setHeaderText(e.target.value)}
                      placeholder="e.g. Document Title"
                      className="w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white dark:bg-[#202020] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-[#383838] outline-none focus:border-[#185ABD]"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 mb-1 text-[11px] font-medium">Right Zone:</label>
                    <input
                      type="text"
                      value={headerRight}
                      onChange={(e) => setHeaderRight(e.target.value)}
                      placeholder="e.g. Department"
                      className="w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white dark:bg-[#202020] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-[#383838] outline-none focus:border-[#185ABD]"
                    />
                  </div>
                </div>
              )}

              {/* Quick Tags Insert */}
              <div>
                <span className="block text-slate-500 text-[11px] font-medium mb-1.5">
                  Quick Insert Field Codes:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => insertTagIntoHeader(new Date().toLocaleDateString())}
                    className="px-2 py-1 bg-slate-100 hover:bg-blue-50 hover:text-[#185ABD] rounded text-[11px] border border-slate-200 transition"
                  >
                    + Today's Date
                  </button>
                  <button
                    type="button"
                    onClick={() => insertTagIntoHeader(metadata.title || 'Document Title')}
                    className="px-2 py-1 bg-slate-100 hover:bg-blue-50 hover:text-[#185ABD] rounded text-[11px] border border-slate-200 transition"
                  >
                    + Document Title
                  </button>
                  <button
                    type="button"
                    onClick={() => insertTagIntoHeader(metadata.author || 'Author')}
                    className="px-2 py-1 bg-slate-100 hover:bg-blue-50 hover:text-[#185ABD] rounded text-[11px] border border-slate-200 transition"
                  >
                    + Author Name
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: FOOTER */}
          {activeTab === 'footer' && (
            <div className="space-y-4">
              {/* Footer Toggle */}
              <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-lg dark:bg-[#252526] dark:border-slate-700">
                <div>
                  <span className="font-semibold text-slate-800 block text-xs">Enable Document Footer</span>
                  <span className="text-[11px] text-slate-500">
                    Displays footer notice or disclaimer across bottom margins
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={showFooter}
                  onChange={(e) => setShowFooter(e.target.checked)}
                  className="w-4 h-4 rounded text-[#185ABD] accent-[#185ABD] cursor-pointer"
                />
              </div>

              {/* Built-in Footer Gallery Styles */}
              <div>
                <label className="block text-slate-700 font-semibold mb-1.5 uppercase tracking-wider text-[10px]">
                  Footer Gallery Styles:
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'austin', name: 'Austin (Standard)', desc: 'Document notice with upper divider line' },
                    { id: 'banded', name: 'Banded Shading', desc: 'Subtle light grey footer banner bar' },
                    { id: 'three_columns', name: 'Three Columns', desc: 'Confidentiality notice, author, date' },
                    { id: 'minimal', name: 'Minimalist Clean', desc: 'Clean unbordered footer text' },
                    { id: 'legal', name: 'Legal / Copyright', desc: 'All rights reserved disclaimer' },
                    { id: 'none', name: 'None (Clean Page)', desc: 'Completely blank bottom margin' },
                  ].map((style) => (
                    <button
                      key={style.id}
                      onClick={() => {
                        setFooterStyle(style.id);
                        if (style.id === 'none') setShowFooter(false);
                        else setShowFooter(true);
                      }}
                      className={`relative p-2.5 rounded-lg border text-left transition flex flex-col justify-between cursor-pointer ${
                        footerStyle === style.id
                          ? 'border-[#185ABD] bg-blue-50/80 ring-2 ring-[#185ABD]/30 font-semibold shadow-xs'
                          : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      {footerStyle === style.id && (
                        <Check className="w-3.5 h-3.5 text-[#185ABD] absolute top-2 right-2" />
                      )}
                      <span className="font-semibold text-slate-800 text-xs block truncate pr-4">{style.name}</span>
                      <span className="text-[10px] text-slate-400 mt-1 line-clamp-2">{style.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Footer Text Input */}
              {footerStyle !== 'three_columns' ? (
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">
                    Footer Text / Confidentiality Notice:
                  </label>
                  <input
                    type="text"
                    value={footerText}
                    onChange={(e) => setFooterText(e.target.value)}
                    placeholder="Enter footer notice (e.g. Confidential · Internal Business Use Only)"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white dark:bg-[#202020] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-[#383838] outline-none focus:border-[#185ABD] focus:ring-1 focus:ring-[#185ABD]"
                  />
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-slate-600 mb-1 text-[11px] font-medium">Left Notice:</label>
                    <input
                      type="text"
                      value={footerLeft}
                      onChange={(e) => setFooterLeft(e.target.value)}
                      placeholder="e.g. Confidential"
                      className="w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white dark:bg-[#202020] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-[#383838] outline-none focus:border-[#185ABD]"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 mb-1 text-[11px] font-medium">Center Text:</label>
                    <input
                      type="text"
                      value={footerText}
                      onChange={(e) => setFooterText(e.target.value)}
                      placeholder="e.g. Lord's Word Suite"
                      className="w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white dark:bg-[#202020] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-[#383838] outline-none focus:border-[#185ABD]"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 mb-1 text-[11px] font-medium">Right Notice:</label>
                    <input
                      type="text"
                      value={footerRight}
                      onChange={(e) => setFooterRight(e.target.value)}
                      placeholder="e.g. Draft 1.0"
                      className="w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white dark:bg-[#202020] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-[#383838] outline-none focus:border-[#185ABD]"
                    />
                  </div>
                </div>
              )}

              {/* Quick Tags Insert */}
              <div>
                <span className="block text-slate-500 text-[11px] font-medium mb-1.5">
                  Quick Insert Field Codes:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => insertTagIntoFooter('Confidential · Do Not Distribute')}
                    className="px-2 py-1 bg-slate-100 hover:bg-blue-50 hover:text-[#185ABD] rounded text-[11px] border border-slate-200 transition"
                  >
                    + "Confidential"
                  </button>
                  <button
                    type="button"
                    onClick={() => insertTagIntoFooter(`© ${new Date().getFullYear()} All Rights Reserved`)}
                    className="px-2 py-1 bg-slate-100 hover:bg-blue-50 hover:text-[#185ABD] rounded text-[11px] border border-slate-200 transition"
                  >
                    + Copyright Notice
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: OPTIONS & MARGINS */}
          {activeTab === 'options' && (
            <div className="space-y-4">
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-3 dark:bg-[#252526] dark:border-slate-700">
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={differentFirstPage}
                    onChange={(e) => setDifferentFirstPage(e.target.checked)}
                    className="w-4 h-4 rounded text-[#185ABD] accent-[#185ABD] mt-0.5"
                  />
                  <div>
                    <span className="font-semibold text-slate-800 text-xs block">Different First Page</span>
                    <span className="text-[11px] text-slate-500">
                      Suppress headers, footers, and page numbers on the first page (cover / title page)
                    </span>
                  </div>
                </label>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-1.5 dark:bg-[#252526] dark:border-slate-700">
                  <label className="block font-semibold text-slate-700 text-xs">
                    Header from Top (inches):
                  </label>
                  <input
                    type="number"
                    min="0.1"
                    max="2.0"
                    step="0.1"
                    value={headerTopDist}
                    onChange={(e) => setHeaderTopDist(parseFloat(e.target.value) || 0.5)}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded bg-white dark:bg-[#202020] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-[#383838] outline-none focus:border-[#185ABD]"
                  />
                  <span className="text-[10px] text-slate-400">Default Word margin: 0.5"</span>
                </div>

                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-1.5 dark:bg-[#252526] dark:border-slate-700">
                  <label className="block font-semibold text-slate-700 text-xs">
                    Footer from Bottom (inches):
                  </label>
                  <input
                    type="number"
                    min="0.1"
                    max="2.0"
                    step="0.1"
                    value={footerBottomDist}
                    onChange={(e) => setFooterBottomDist(parseFloat(e.target.value) || 0.5)}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded bg-white dark:bg-[#202020] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-[#383838] outline-none focus:border-[#185ABD]"
                  />
                  <span className="text-[10px] text-slate-400">Default Word margin: 0.5"</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="bg-slate-50 border-t border-slate-200 px-5 py-3 flex items-center justify-between shrink-0 dark:bg-[#252526] dark:border-slate-700">
          <button
            onClick={handleClearAll}
            className="px-3 py-1.5 text-xs text-rose-600 hover:bg-rose-50 rounded-md transition flex items-center gap-1.5 font-medium border border-rose-200"
            title="Remove all headers, footers and page numbering for a clean page"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Reset to Clean Slate</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-3.5 py-1.5 text-xs text-slate-600 hover:bg-slate-200 rounded-md transition"
            >
              Cancel
            </button>
            <button
              onClick={handleApply}
              className="px-4 py-1.5 text-xs font-semibold bg-[#185ABD] dark:bg-[#2B2B2B] text-white dark:border-b dark:border-[#383838] hover:bg-[#104A9B] text-white rounded-md shadow-sm flex items-center gap-1.5 transition"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Apply Formatting</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
