import React, { useState } from 'react';
import { X, Type, Check } from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';

interface FontDialogProps {
  onApplyFontSettings?: (settings: {
    fontFamily: string;
    fontSize: string;
    bold: boolean;
    italic: boolean;
    color: string;
    underline: string;
    strikethrough: boolean;
  }) => void;
}

export const FontDialog: React.FC<FontDialogProps> = ({ onApplyFontSettings }) => {
  const { isFontDialogOpen, setFontDialogOpen, activeFormatting } = useDocumentStore();

  const [fontFamily, setFontFamily] = useState('Aptos');
  const [fontStyle, setFontStyle] = useState<'Regular' | 'Italic' | 'Bold' | 'Bold Italic'>('Regular');
  const [fontSize, setFontSize] = useState('12');
  const [fontColor, setFontColor] = useState('#000000');
  const [underlineStyle, setUnderlineStyle] = useState('none');
  const [underlineColor, setUnderlineColor] = useState('#000000');
  const [strikethrough, setStrikethrough] = useState(false);
  const [doubleStrikethrough, setDoubleStrikethrough] = useState(false);
  const [superscript, setSuperscript] = useState(false);
  const [subscript, setSubscript] = useState(false);
  const [allCaps, setAllCaps] = useState(false);

  if (!isFontDialogOpen) return null;

  const fontFamilies = [
    'Aptos',
    'Calibri',
    'Arial',
    'Times New Roman',
    'Georgia',
    'Segoe UI',
    'Garamond',
    'JetBrains Mono',
    'Courier New',
    'Trebuchet MS',
  ];

  const fontStyles: Array<'Regular' | 'Italic' | 'Bold' | 'Bold Italic'> = [
    'Regular',
    'Italic',
    'Bold',
    'Bold Italic',
  ];

  const fontSizes = ['8', '9', '10', '11', '12', '14', '16', '18', '20', '22', '24', '26', '28', '36', '48', '72'];

  const handleApply = () => {
    const isBold = fontStyle.includes('Bold');
    const isItalic = fontStyle.includes('Italic');

    if (onApplyFontSettings) {
      onApplyFontSettings({
        fontFamily,
        fontSize: `${fontSize}pt`,
        bold: isBold,
        italic: isItalic,
        color: fontColor,
        underline: underlineStyle,
        strikethrough,
      });
    } else {
      document.execCommand('fontName', false, fontFamily);
      document.execCommand('fontSize', false, fontSize);
      if (isBold) document.execCommand('bold', false);
      if (isItalic) document.execCommand('italic', false);
      if (fontColor) document.execCommand('foreColor', false, fontColor);
      if (strikethrough) document.execCommand('strikeThrough', false);
    }

    setFontDialogOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 select-none animate-in fade-in duration-100 no-print">
      <div className="bg-[#FBFBFA] dark:bg-[#202020] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-[#383838] rounded-lg shadow-2xl border border-slate-300 w-full max-w-xl overflow-hidden text-slate-800 text-xs">
        {/* Titlebar */}
        <div className="bg-[#185ABD] dark:bg-[#2B2B2B] text-white dark:border-b dark:border-[#383838] text-white px-4 py-2 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Type className="w-4 h-4 text-white" />
            <span className="font-semibold text-xs">Font</span>
          </div>
          <button
            onClick={() => setFontDialogOpen(false)}
            className="p-1 hover:bg-white/20 rounded text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 space-y-4">
          {/* Top Triplet: Font, Font Style, Size */}
          <div className="grid grid-cols-3 gap-3">
            {/* Font Family */}
            <div className="flex flex-col">
              <label className="text-[11px] font-semibold text-slate-600 mb-1">Font:</label>
              <input
                type="text"
                value={fontFamily}
                onChange={(e) => setFontFamily(e.target.value)}
                className="border border-slate-300 dark:border-slate-700 rounded px-2 py-1 text-xs bg-white dark:bg-[#2A2A2A] text-slate-800 dark:text-slate-100 outline-none mb-1"
              />
              <div className="border border-slate-300 dark:border-slate-700 rounded bg-white dark:bg-[#2A2A2A] text-slate-800 dark:text-slate-100 h-28 overflow-y-auto">
                {fontFamilies.map((f) => (
                  <div
                    key={f}
                    onClick={() => setFontFamily(f)}
                    style={{ fontFamily: f }}
                    className={`px-2 py-1 cursor-pointer transition ${
                      fontFamily === f ? 'bg-[#185ABD] text-white font-medium' : 'hover:bg-slate-100'
                    }`}
                  >
                    {f}
                  </div>
                ))}
              </div>
            </div>

            {/* Font Style */}
            <div className="flex flex-col">
              <label className="text-[11px] font-semibold text-slate-600 mb-1">Font style:</label>
              <input
                type="text"
                value={fontStyle}
                readOnly
                className="border border-slate-300 dark:border-slate-700 rounded px-2 py-1 text-xs bg-white dark:bg-[#2A2A2A] text-slate-800 dark:text-slate-100 outline-none mb-1"
              />
              <div className="border border-slate-300 dark:border-slate-700 rounded bg-white dark:bg-[#2A2A2A] text-slate-800 dark:text-slate-100 h-28 overflow-y-auto">
                {fontStyles.map((s) => (
                  <div
                    key={s}
                    onClick={() => setFontStyle(s)}
                    className={`px-2 py-1 cursor-pointer transition ${
                      fontStyle === s ? 'bg-[#185ABD] text-white font-medium' : 'hover:bg-slate-100'
                    }`}
                  >
                    {s}
                  </div>
                ))}
              </div>
            </div>

            {/* Size */}
            <div className="flex flex-col">
              <label className="text-[11px] font-semibold text-slate-600 mb-1">Size:</label>
              <input
                type="text"
                value={fontSize}
                onChange={(e) => setFontSize(e.target.value)}
                className="border border-slate-300 dark:border-slate-700 rounded px-2 py-1 text-xs bg-white dark:bg-[#2A2A2A] text-slate-800 dark:text-slate-100 outline-none mb-1"
              />
              <div className="border border-slate-300 dark:border-slate-700 rounded bg-white dark:bg-[#2A2A2A] text-slate-800 dark:text-slate-100 h-28 overflow-y-auto">
                {fontSizes.map((sz) => (
                  <div
                    key={sz}
                    onClick={() => setFontSize(sz)}
                    className={`px-2 py-1 cursor-pointer transition ${
                      fontSize === sz ? 'bg-[#185ABD] text-white font-medium' : 'hover:bg-slate-100'
                    }`}
                  >
                    {sz}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Middle: Font color, Underline style, Underline color */}
          <div className="grid grid-cols-3 gap-3 pt-2 border-t border-slate-200">
            <div>
              <label className="text-[11px] font-semibold text-slate-600 mb-1 block">Font color:</label>
              <div className="flex items-center gap-1.5 border border-slate-300 dark:border-slate-700 rounded px-2 py-1 bg-white dark:bg-[#2A2A2A] text-slate-800 dark:text-slate-100">
                <input
                  type="color"
                  value={fontColor}
                  onChange={(e) => setFontColor(e.target.value)}
                  className="w-5 h-5 rounded cursor-pointer border-0 p-0"
                />
                <span className="font-mono text-xs">{fontColor}</span>
              </div>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-600 mb-1 block">Underline style:</label>
              <select
                value={underlineStyle}
                onChange={(e) => setUnderlineStyle(e.target.value)}
                className="w-full border border-slate-300 rounded px-2 py-1.5 bg-white dark:bg-[#202020] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-[#383838] text-xs outline-none"
              >
                <option value="none">(none)</option>
                <option value="solid">Single</option>
                <option value="double">Double</option>
                <option value="dotted">Dotted</option>
                <option value="dashed">Dashed</option>
                <option value="wavy">Wavy</option>
              </select>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-600 mb-1 block">Underline color:</label>
              <div className="flex items-center gap-1.5 border border-slate-300 dark:border-slate-700 rounded px-2 py-1 bg-white dark:bg-[#2A2A2A] text-slate-800 dark:text-slate-100">
                <input
                  type="color"
                  value={underlineColor}
                  onChange={(e) => setUnderlineColor(e.target.value)}
                  className="w-5 h-5 rounded cursor-pointer border-0 p-0"
                />
                <span className="font-mono text-xs">{underlineColor}</span>
              </div>
            </div>
          </div>

          {/* Effects Checkboxes */}
          <div className="pt-2 border-t border-slate-200">
            <span className="text-[11px] font-semibold text-slate-600 block mb-1.5">Effects</span>
            <div className="grid grid-cols-3 gap-2">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={strikethrough}
                  onChange={(e) => setStrikethrough(e.target.checked)}
                  className="accent-[#185ABD] rounded"
                />
                <span>Strikethrough</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={doubleStrikethrough}
                  onChange={(e) => setDoubleStrikethrough(e.target.checked)}
                  className="accent-[#185ABD] rounded"
                />
                <span>Double strikethrough</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={superscript}
                  onChange={(e) => {
                    setSuperscript(e.target.checked);
                    if (e.target.checked) setSubscript(false);
                  }}
                  className="accent-[#185ABD] rounded"
                />
                <span>Superscript</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={subscript}
                  onChange={(e) => {
                    setSubscript(e.target.checked);
                    if (e.target.checked) setSuperscript(false);
                  }}
                  className="accent-[#185ABD] rounded"
                />
                <span>Subscript</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={allCaps}
                  onChange={(e) => setAllCaps(e.target.checked)}
                  className="accent-[#185ABD] rounded"
                />
                <span>All caps</span>
              </label>
            </div>
          </div>

          {/* Live Preview Box */}
          <div className="pt-2 border-t border-slate-200">
            <span className="text-[11px] font-semibold text-slate-600 block mb-1">Preview</span>
            <div className="border border-slate-300 dark:border-slate-700 rounded bg-white dark:bg-[#2A2A2A] text-slate-800 dark:text-slate-100 p-4 h-20 flex items-center justify-center overflow-hidden">
              <span
                style={{
                  fontFamily,
                  fontSize: `${Math.min(parseInt(fontSize) || 12, 28)}pt`,
                  fontWeight: fontStyle.includes('Bold') ? 'bold' : 'normal',
                  fontStyle: fontStyle.includes('Italic') ? 'italic' : 'normal',
                  color: fontColor,
                  textDecoration: [
                    underlineStyle !== 'none' ? 'underline' : '',
                    strikethrough ? 'line-through' : '',
                  ]
                    .filter(Boolean)
                    .join(' ') || undefined,
                  textDecorationStyle: underlineStyle !== 'none' ? (underlineStyle as any) : undefined,
                  textDecorationColor: underlineColor,
                  textTransform: allCaps ? 'uppercase' : undefined,
                }}
              >
                The quick brown fox jumps over the lazy dog.
              </span>
            </div>
          </div>
        </div>

        {/* Footer Buttons */}
        <div className="bg-[#F3F2F1] dark:bg-[#252526] px-4 py-2.5 border-t border-slate-300 dark:border-slate-700 flex items-center justify-end gap-2">
          <button
            onClick={() => setFontDialogOpen(false)}
            className="px-4 py-1.5 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#2A2A2A] hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition"
          >
            Cancel
          </button>
          <button
            onClick={handleApply}
            className="px-5 py-1.5 rounded bg-[#185ABD] dark:bg-[#2B2B2B] text-white dark:border-b dark:border-[#383838] hover:bg-[#104A9B] text-white font-medium shadow-xs transition"
          >
            OK
          </button>
        </div>
      </div>
    </div>
  );
};
