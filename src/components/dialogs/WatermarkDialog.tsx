import React, { useState } from 'react';
import { X, Check } from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';
import { WatermarkRibbonIcon } from '../icons';

export const WatermarkDialog: React.FC = () => {
  const { isWatermarkDialogOpen, setWatermarkDialogOpen, metadata, setWatermark } = useDocumentStore();

  const currentWatermark = metadata.watermark;

  const [mode, setMode] = useState<'none' | 'text'>('text');
  const [text, setText] = useState<string>(currentWatermark?.text || 'CONFIDENTIAL');
  const [font, setFont] = useState<string>(currentWatermark?.font || 'Calibri');
  const [fontSize, setFontSize] = useState<number>(currentWatermark?.fontSize || 72);
  const [color, setColor] = useState<string>(currentWatermark?.color || '#CBD5E1');
  const [layout, setLayout] = useState<'diagonal' | 'horizontal'>(currentWatermark?.layout || 'diagonal');
  const [semitransparent, setSemitransparent] = useState<boolean>(
    currentWatermark ? (currentWatermark.opacity || 0.15) < 0.5 : true
  );

  if (!isWatermarkDialogOpen) return null;

  const handleApply = () => {
    if (mode === 'none') {
      setWatermark(null);
    } else {
      setWatermark({
        enabled: true,
        type: 'text',
        text: text.trim() || 'CONFIDENTIAL',
        font,
        fontSize,
        color,
        layout,
        opacity: semitransparent ? 0.15 : 0.45,
        isCustom: true,
      });
    }
  };

  const handleOk = () => {
    handleApply();
    setWatermarkDialogOpen(false);
  };

  return (
    <div
      className="fixed inset-0 bg-black/40 backdrop-blur-2xs flex items-center justify-center z-50 animate-in fade-in duration-150"
      onClick={() => setWatermarkDialogOpen(false)}
    >
      <div
        className="bg-white dark:bg-[#1E1E1E] text-slate-800 dark:text-slate-100 rounded-lg shadow-2xl border border-slate-300 dark:border-[#383838] w-full max-w-md p-5 text-slate-800 relative animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Titlebar */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <WatermarkRibbonIcon />
            <h3 className="font-semibold text-slate-900 text-sm">Printed Watermark</h3>
          </div>
          <button
            onClick={() => setWatermarkDialogOpen(false)}
            className="p-1 text-slate-400 hover:text-slate-600 rounded transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Options Body */}
        <div className="mt-4 space-y-4 text-xs">
          {/* Mode 1: No Watermark */}
          <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-700">
            <input
              type="radio"
              name="watermarkMode"
              checked={mode === 'none'}
              onChange={() => setMode('none')}
              className="text-[#185ABD] focus:ring-[#185ABD]"
            />
            <span>No watermark</span>
          </label>

          {/* Mode 2: Text Watermark */}
          <div className="space-y-3">
            <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-700">
              <input
                type="radio"
                name="watermarkMode"
                checked={mode === 'text'}
                onChange={() => setMode('text')}
                className="text-[#185ABD] focus:ring-[#185ABD]"
              />
              <span>Text watermark</span>
            </label>

            <div
              className={`pl-6 space-y-3 border-l-2 border-slate-200 ml-2 transition-opacity ${
                mode !== 'text' ? 'opacity-40 pointer-events-none' : ''
              }`}
            >
              {/* Text Input */}
              <div className="grid grid-cols-3 items-center gap-2">
                <span className="text-slate-600 font-medium">Text:</span>
                <div className="col-span-2">
                  <input
                    type="text"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    list="watermark-text-suggestions"
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs bg-white dark:bg-[#202020] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-[#383838] focus:outline-none focus:border-[#185ABD] focus:ring-1 focus:ring-[#185ABD]"
                    placeholder="e.g. DRAFT, CONFIDENTIAL"
                  />
                  <datalist id="watermark-text-suggestions">
                    <option value="CONFIDENTIAL" />
                    <option value="DO NOT COPY" />
                    <option value="DRAFT" />
                    <option value="SAMPLE" />
                    <option value="URGENT" />
                    <option value="ORIGINAL" />
                    <option value="TOP SECRET" />
                  </datalist>
                </div>
              </div>

              {/* Font */}
              <div className="grid grid-cols-3 items-center gap-2">
                <span className="text-slate-600 font-medium">Font:</span>
                <select
                  value={font}
                  onChange={(e) => setFont(e.target.value)}
                  className="col-span-2 px-2.5 py-1.5 border border-slate-300 dark:border-slate-700 rounded text-xs bg-white dark:bg-[#2A2A2A] text-slate-800 dark:text-slate-100 focus:outline-none focus:border-[#185ABD]"
                >
                  <option value="Calibri">Calibri</option>
                  <option value="Aptos">Aptos</option>
                  <option value="Arial">Arial</option>
                  <option value="Times New Roman">Times New Roman</option>
                  <option value="Georgia">Georgia</option>
                  <option value="Century Gothic">Century Gothic</option>
                  <option value="Trebuchet MS">Trebuchet MS</option>
                </select>
              </div>

              {/* Size */}
              <div className="grid grid-cols-3 items-center gap-2">
                <span className="text-slate-600 font-medium">Size:</span>
                <select
                  value={fontSize}
                  onChange={(e) => setFontSize(Number(e.target.value))}
                  className="col-span-2 px-2.5 py-1.5 border border-slate-300 dark:border-slate-700 rounded text-xs bg-white dark:bg-[#2A2A2A] text-slate-800 dark:text-slate-100 focus:outline-none focus:border-[#185ABD]"
                >
                  <option value={36}>36 pt</option>
                  <option value={44}>44 pt</option>
                  <option value={54}>54 pt</option>
                  <option value={72}>72 pt (Auto)</option>
                  <option value={96}>96 pt</option>
                  <option value={120}>120 pt</option>
                </select>
              </div>

              {/* Color */}
              <div className="grid grid-cols-3 items-center gap-2">
                <span className="text-slate-600 font-medium">Color:</span>
                <div className="col-span-2 flex items-center gap-2">
                  <input
                    type="color"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    className="w-7 h-7 rounded border border-slate-300 p-0.5 cursor-pointer"
                  />
                  <span className="font-mono text-[11px] text-slate-500">{color.toUpperCase()}</span>
                </div>
              </div>

              {/* Semitransparent Checkbox */}
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="semitransparent-check"
                  checked={semitransparent}
                  onChange={(e) => setSemitransparent(e.target.checked)}
                  className="rounded text-[#185ABD] focus:ring-[#185ABD]"
                />
                <label htmlFor="semitransparent-check" className="text-slate-600 cursor-pointer">
                  Semitransparent (Washout)
                </label>
              </div>

              {/* Layout: Diagonal vs Horizontal */}
              <div className="grid grid-cols-3 items-center gap-2 pt-1">
                <span className="text-slate-600 font-medium">Layout:</span>
                <div className="col-span-2 flex items-center gap-4">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="radio"
                      name="watermarkLayout"
                      checked={layout === 'diagonal'}
                      onChange={() => setLayout('diagonal')}
                      className="text-[#185ABD]"
                    />
                    <span>Diagonal (-45°)</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="radio"
                      name="watermarkLayout"
                      checked={layout === 'horizontal'}
                      onChange={() => setLayout('horizontal')}
                      className="text-[#185ABD]"
                    />
                    <span>Horizontal</span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Buttons */}
        <div className="flex items-center justify-end gap-2 mt-6 pt-3 border-t border-slate-200 dark:border-slate-700">
          <button
            onClick={() => {
              setWatermark(null);
              setWatermarkDialogOpen(false);
            }}
            className="px-3 py-1.5 text-xs text-rose-600 hover:bg-rose-50 rounded transition cursor-pointer mr-auto"
          >
            Remove Watermark
          </button>
          <button
            onClick={() => setWatermarkDialogOpen(false)}
            className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded transition cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={handleApply}
            className="px-3 py-1.5 text-xs border border-slate-300 text-slate-700 hover:bg-slate-100 rounded transition cursor-pointer font-medium"
          >
            Apply
          </button>
          <button
            onClick={handleOk}
            className="px-4 py-1.5 text-xs bg-[#185ABD] dark:bg-[#2B2B2B] text-white dark:border-b dark:border-[#383838] hover:bg-[#104A9B] text-white font-medium rounded transition shadow-xs cursor-pointer flex items-center gap-1"
          >
            <Check className="w-3.5 h-3.5" />
            <span>OK</span>
          </button>
        </div>
      </div>
    </div>
  );
};
