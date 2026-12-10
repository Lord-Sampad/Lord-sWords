import React, { useState, useEffect } from 'react';
import { X, Type, Check, Plus } from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';
import { usePluginStore } from '../../store/pluginStore';
import { CustomColorsSection } from '../shared/CustomColorsSection';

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
  const { isFontDialogOpen, setFontDialogOpen, activeFormatting, openCustomColorEditor } = useDocumentStore();
  const banglaRuntime = usePluginStore((s) => s.getBanglaRuntime());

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

  useEffect(() => {
    if (isFontDialogOpen) {
      if (activeFormatting.fontName) {
        setFontFamily(activeFormatting.fontName);
      }
      if (activeFormatting.fontSize) {
        const num = activeFormatting.fontSize.replace(/[^0-9.]/g, '');
        if (num) setFontSize(num);
      }
      if (activeFormatting.bold && activeFormatting.italic) {
        setFontStyle('Bold Italic');
      } else if (activeFormatting.bold) {
        setFontStyle('Bold');
      } else if (activeFormatting.italic) {
        setFontStyle('Italic');
      } else {
        setFontStyle('Regular');
      }
      if (activeFormatting.color) {
        setFontColor(activeFormatting.color);
      }
      setUnderlineStyle(activeFormatting.underline ? 'solid' : 'none');
      setStrikethrough(Boolean(activeFormatting.strikethrough));
      setSubscript(Boolean(activeFormatting.subscript));
      setSuperscript(Boolean(activeFormatting.superscript));
    }
  }, [isFontDialogOpen, activeFormatting]);

  if (!isFontDialogOpen) return null;

  const banglaFontNames = banglaRuntime?.BANGLA_FONTS?.map((f) => f.name) || [];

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
    ...banglaFontNames,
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 select-none anim-fade backdrop-blur-xs no-print">
      <div className="bg-dialog-bg text-dialog-text border border-dialog-border rounded-lg shadow-2xl w-full max-w-xl overflow-hidden text-xs anim-modal-pop">
        {/* Titlebar */}
        <div className="bg-dialog-header-bg text-dialog-header-text border-b border-dialog-border px-4 py-2.5 flex items-center justify-between select-none">
          <div className="flex items-center gap-2">
            <Type className="w-4 h-4 text-brand-primary shrink-0" />
            <span className="font-semibold text-xs tracking-wide">Font</span>
          </div>
          <button
            onClick={() => setFontDialogOpen(false)}
            className="w-7 h-7 flex items-center justify-center rounded text-dialog-text-muted hover:text-dialog-text hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            title="Close"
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
              <label className="text-[11px] font-semibold text-dialog-text-muted mb-1">Font:</label>
              <input
                type="text"
                value={fontFamily}
                onChange={(e) => setFontFamily(e.target.value)}
                className="border border-input-border rounded px-2 py-1 text-xs bg-input-bg text-input-text outline-none focus:border-brand-primary mb-1"
              />
              <div className="border border-input-border rounded bg-input-bg text-input-text h-28 overflow-y-auto">
                {fontFamilies.map((f) => (
                  <div
                    key={f}
                    onClick={() => setFontFamily(f)}
                    style={{ fontFamily: f }}
                    className={`px-2 py-1 cursor-pointer transition flex items-center justify-between ${
                      fontFamily === f ? 'bg-brand-primary text-white font-semibold' : 'hover:bg-surface-hover text-dialog-text'
                    }`}
                  >
                    <span>{f}</span>
                    {fontFamily === f && <Check className="w-3.5 h-3.5 text-white" />}
                  </div>
                ))}
              </div>
            </div>

            {/* Font Style */}
            <div className="flex flex-col">
              <label className="text-[11px] font-semibold text-dialog-text-muted mb-1">Font style:</label>
              <input
                type="text"
                value={fontStyle}
                readOnly
                className="border border-input-border rounded px-2 py-1 text-xs bg-input-bg text-input-text outline-none mb-1"
              />
              <div className="border border-input-border rounded bg-input-bg text-input-text h-28 overflow-y-auto">
                {fontStyles.map((s) => (
                  <div
                    key={s}
                    onClick={() => setFontStyle(s)}
                    className={`px-2 py-1 cursor-pointer transition flex items-center justify-between ${
                      fontStyle === s ? 'bg-brand-primary text-white font-semibold' : 'hover:bg-surface-hover text-dialog-text'
                    }`}
                  >
                    <span>{s}</span>
                    {fontStyle === s && <Check className="w-3.5 h-3.5 text-white" />}
                  </div>
                ))}
              </div>
            </div>

            {/* Size */}
            <div className="flex flex-col">
              <label className="text-[11px] font-semibold text-dialog-text-muted mb-1">Size:</label>
              <input
                type="text"
                value={fontSize}
                onChange={(e) => setFontSize(e.target.value)}
                className="border border-input-border rounded px-2 py-1 text-xs bg-input-bg text-input-text outline-none focus:border-brand-primary mb-1"
              />
              <div className="border border-input-border rounded bg-input-bg text-input-text h-28 overflow-y-auto">
                {fontSizes.map((sz) => (
                  <div
                    key={sz}
                    onClick={() => setFontSize(sz)}
                    className={`px-2 py-1 cursor-pointer transition flex items-center justify-between ${
                      fontSize === sz ? 'bg-brand-primary text-white font-semibold' : 'hover:bg-surface-hover text-dialog-text'
                    }`}
                  >
                    <span>{sz}</span>
                    {fontSize === sz && <Check className="w-3.5 h-3.5 text-white" />}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Middle: Font color, Underline style, Underline color */}
          <div className="grid grid-cols-3 gap-3 pt-2 border-t border-dialog-border">
            <div>
              <label className="text-[11px] font-semibold text-dialog-text-muted mb-1 block">Font color:</label>
              <div className="flex items-center gap-1.5 border border-input-border rounded px-2 py-1 bg-input-bg text-input-text">
                <input
                  type="color"
                  value={fontColor}
                  onChange={(e) => setFontColor(e.target.value)}
                  className="w-5 h-5 rounded cursor-pointer border-0 p-0"
                />
                <span className="font-mono text-xs flex-1">{fontColor}</span>
                <button
                  type="button"
                  onClick={() =>
                    openCustomColorEditor({
                      initialColor: fontColor,
                      title: 'Custom Font Color',
                      onApply: (hex) => setFontColor(hex),
                    })
                  }
                  className="w-5 h-5 rounded border border-dashed border-slate-400 hover:border-brand-primary hover:text-brand-primary flex items-center justify-center cursor-pointer transition"
                  title="Add custom color"
                  aria-label="Add custom font color"
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>
              <CustomColorsSection
                currentColor={fontColor}
                onSelectColor={(hex) => setFontColor(hex)}
                editorTitle="Custom Font Color"
                swatchClassName="w-4 h-4"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-dialog-text-muted mb-1 block">Underline style:</label>
              <select
                value={underlineStyle}
                onChange={(e) => setUnderlineStyle(e.target.value)}
                className="w-full border border-input-border rounded px-2 py-1.5 bg-input-bg text-input-text text-xs outline-none focus:border-brand-primary"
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
              <label className="text-[11px] font-semibold text-dialog-text-muted mb-1 block">Underline color:</label>
              <div className="flex items-center gap-1.5 border border-input-border rounded px-2 py-1 bg-input-bg text-input-text">
                <input
                  type="color"
                  value={underlineColor}
                  onChange={(e) => setUnderlineColor(e.target.value)}
                  className="w-5 h-5 rounded cursor-pointer border-0 p-0"
                />
                <span className="font-mono text-xs flex-1">{underlineColor}</span>
                <button
                  type="button"
                  onClick={() =>
                    openCustomColorEditor({
                      initialColor: underlineColor,
                      title: 'Custom Underline Color',
                      onApply: (hex) => setUnderlineColor(hex),
                    })
                  }
                  className="w-5 h-5 rounded border border-dashed border-slate-400 hover:border-brand-primary hover:text-brand-primary flex items-center justify-center cursor-pointer transition"
                  title="Add custom color"
                  aria-label="Add custom underline color"
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>
              <CustomColorsSection
                currentColor={underlineColor}
                onSelectColor={(hex) => setUnderlineColor(hex)}
                editorTitle="Custom Underline Color"
                swatchClassName="w-4 h-4"
              />
            </div>
          </div>

          {/* Effects Checkboxes */}
          <div className="pt-2 border-t border-dialog-border">
            <span className="text-[11px] font-semibold text-dialog-text-muted block mb-1.5">Effects</span>
            <div className="grid grid-cols-3 gap-2 text-dialog-text">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={strikethrough}
                  onChange={(e) => setStrikethrough(e.target.checked)}
                  className="accent-brand-primary rounded"
                />
                <span>Strikethrough</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={doubleStrikethrough}
                  onChange={(e) => setDoubleStrikethrough(e.target.checked)}
                  className="accent-brand-primary rounded"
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
                  className="accent-brand-primary rounded"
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
                  className="accent-brand-primary rounded"
                />
                <span>Subscript</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={allCaps}
                  onChange={(e) => setAllCaps(e.target.checked)}
                  className="accent-brand-primary rounded"
                />
                <span>All caps</span>
              </label>
            </div>
          </div>

          {/* Live Preview Box */}
          <div className="pt-2 border-t border-dialog-border">
            <span className="text-[11px] font-semibold text-dialog-text-muted block mb-1">Preview</span>
            <div className="border border-dialog-panel-border rounded bg-dialog-panel-bg text-dialog-text p-4 h-20 flex items-center justify-center overflow-hidden">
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
        <div className="bg-dialog-footer-bg px-4 py-2.5 border-t border-dialog-footer-border flex items-center justify-end gap-2">
          <button
            onClick={() => setFontDialogOpen(false)}
            className="px-4 py-1.5 rounded border border-dialog-btn-secondary-border bg-dialog-btn-secondary-bg hover:bg-dialog-btn-secondary-hover text-dialog-btn-secondary-text transition cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={handleApply}
            className="px-5 py-1.5 rounded bg-brand-primary hover:bg-brand-primary-hover text-white font-medium shadow-xs transition cursor-pointer"
          >
            OK
          </button>
        </div>
      </div>
    </div>
  );
};
