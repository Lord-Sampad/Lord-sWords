import React, { useState, useEffect } from 'react';
import { X, Check, BookmarkPlus } from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';
import { WatermarkRibbonIcon } from '../icons';
import { CustomColorsSection } from '../shared/CustomColorsSection';

export const WatermarkDialog: React.FC = () => {
  const {
    isWatermarkDialogOpen,
    setWatermarkDialogOpen,
    metadata,
    setWatermark,
    addCustomWatermark,
  } = useDocumentStore();

  const [mode, setMode] = useState<'none' | 'text'>('none');
  const [text, setText] = useState<string>('CONFIDENTIAL');
  const [font, setFont] = useState<string>('Calibri');
  const [fontSize, setFontSize] = useState<number>(72);
  const [color, setColor] = useState<string>('#CBD5E1');
  const [layout, setLayout] = useState<'diagonal' | 'horizontal'>('diagonal');
  const [semitransparent, setSemitransparent] = useState<boolean>(true);
  const [presetName, setPresetName] = useState<string>('');
  const [presetFeedback, setPresetFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (isWatermarkDialogOpen) {
      const wm = metadata.watermark;
      setPresetFeedback(null);
      if (wm && wm.enabled) {
        setMode('text');
        setText(wm.text || 'CONFIDENTIAL');
        setFont(wm.font || 'Calibri');
        setFontSize(wm.fontSize || 72);
        setColor(wm.color || '#CBD5E1');
        setLayout(wm.layout || 'diagonal');
        setSemitransparent((wm.opacity ?? 0.15) < 0.5);
        setPresetName('');
      } else {
        setMode('none');
        setPresetName('');
      }
    }
  }, [isWatermarkDialogOpen, metadata.watermark]);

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

  const handleSavePreset = () => {
    const cleanText = text.trim() || 'CONFIDENTIAL';
    const saved = addCustomWatermark({
      name: presetName.trim() || cleanText,
      text: cleanText,
      font,
      fontSize,
      color,
      layout,
      opacity: semitransparent ? 0.15 : 0.45,
    });
    setPresetName('');
    setPresetFeedback(`Saved "${saved.name}" to Watermark gallery.`);
    setTimeout(() => setPresetFeedback(null), 3000);
  };

  return (
    <div
      className="fixed inset-0 bg-black/40 backdrop-blur-2xs flex items-center justify-center z-50 animate-in fade-in duration-150"
      onClick={() => setWatermarkDialogOpen(false)}
    >
      <div
        className="bg-dialog-bg text-dialog-text rounded-lg shadow-2xl border border-dialog-border w-full max-w-md max-h-[92vh] overflow-y-auto p-5 relative animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Titlebar */}
        <div className="flex items-center justify-between pb-3 border-b border-dialog-border">
          <div className="flex items-center gap-2">
            <WatermarkRibbonIcon />
            <h3 className="font-semibold text-dialog-text text-sm">Printed Watermark</h3>
          </div>
          <button
            onClick={() => setWatermarkDialogOpen(false)}
            className="p-1 text-dialog-text-muted hover:text-dialog-text rounded transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Options Body */}
        <div className="mt-4 space-y-3 text-xs">
          {/* Mode 1: No Watermark */}
          <label
            onClick={() => setMode('none')}
            className={`flex items-center justify-between p-2.5 rounded-lg border transition cursor-pointer ${
              mode === 'none'
                ? 'border-brand-primary bg-brand-primary/10 text-brand-primary font-semibold ring-1 ring-brand-primary/20'
                : 'border-dialog-panel-border bg-dialog-panel-bg hover:bg-surface-hover text-dialog-text'
            }`}
          >
            <div className="flex items-center gap-2">
              <input
                type="radio"
                name="watermarkMode"
                checked={mode === 'none'}
                onChange={() => setMode('none')}
                className="accent-brand-primary text-brand-primary focus:ring-brand-primary"
              />
              <span>No watermark</span>
            </div>
            {mode === 'none' && <Check className="w-4 h-4 text-brand-primary" />}
          </label>

          {/* Mode 2: Text Watermark */}
          <div className="space-y-3">
            <label
              onClick={() => setMode('text')}
              className={`flex items-center justify-between p-2.5 rounded-lg border transition cursor-pointer ${
                mode === 'text'
                  ? 'border-brand-primary bg-brand-primary/10 text-brand-primary font-semibold ring-1 ring-brand-primary/20'
                  : 'border-dialog-panel-border bg-dialog-panel-bg hover:bg-surface-hover text-dialog-text'
              }`}
            >
              <div className="flex items-center gap-2">
                <input
                  type="radio"
                  name="watermarkMode"
                  checked={mode === 'text'}
                  onChange={() => setMode('text')}
                  className="accent-brand-primary text-brand-primary focus:ring-brand-primary"
                />
                <span>Text watermark</span>
              </div>
              {mode === 'text' && <Check className="w-4 h-4 text-brand-primary" />}
            </label>

            <div
              className={`pl-6 space-y-3 border-l-2 border-dialog-panel-border ml-2 transition-opacity ${
                mode !== 'text' ? 'opacity-40 pointer-events-none' : ''
              }`}
            >
              {/* Text Input */}
              <div className="grid grid-cols-3 items-center gap-2">
                <span className="text-dialog-text font-medium">Text:</span>
                <div className="col-span-2">
                  <input
                    type="text"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    list="watermark-text-suggestions"
                    className="w-full px-2.5 py-1.5 border border-input-border rounded text-xs bg-input-bg text-input-text focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary"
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
                <span className="text-dialog-text font-medium">Font:</span>
                <select
                  value={font}
                  onChange={(e) => setFont(e.target.value)}
                  className="col-span-2 px-2.5 py-1.5 border border-input-border rounded text-xs bg-input-bg text-input-text focus:outline-none focus:border-brand-primary"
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
                <span className="text-dialog-text font-medium">Size:</span>
                <select
                  value={fontSize}
                  onChange={(e) => setFontSize(Number(e.target.value))}
                  className="col-span-2 px-2.5 py-1.5 border border-input-border rounded text-xs bg-input-bg text-input-text focus:outline-none focus:border-brand-primary"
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
              <div className="space-y-1">
                <div className="grid grid-cols-3 items-center gap-2">
                  <span className="text-dialog-text font-medium">Color:</span>
                  <div className="col-span-2 flex items-center gap-2">
                    <input
                      type="color"
                      value={color}
                      onChange={(e) => setColor(e.target.value)}
                      className="w-7 h-7 rounded border border-input-border p-0.5 cursor-pointer bg-input-bg"
                    />
                    <span className="font-mono text-[11px] text-dialog-text-muted">{color.toUpperCase()}</span>
                  </div>
                </div>
                <CustomColorsSection
                  currentColor={color}
                  onSelectColor={(hex) => setColor(hex)}
                  editorTitle="Custom Watermark Color"
                  swatchClassName="w-5 h-5"
                />
              </div>

              {/* Semitransparent Checkbox */}
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="semitransparent-check"
                  checked={semitransparent}
                  onChange={(e) => setSemitransparent(e.target.checked)}
                  className="rounded accent-brand-primary text-brand-primary focus:ring-brand-primary"
                />
                <label htmlFor="semitransparent-check" className="text-dialog-text cursor-pointer">
                  Semitransparent (Washout)
                </label>
              </div>

              {/* Layout: Diagonal vs Horizontal */}
              <div className="grid grid-cols-3 items-center gap-2 pt-1">
                <span className="text-dialog-text font-medium">Layout:</span>
                <div className="col-span-2 flex items-center gap-2">
                  <label
                    onClick={() => setLayout('diagonal')}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-xs transition cursor-pointer ${
                      layout === 'diagonal'
                        ? 'border-brand-primary bg-brand-primary/10 text-brand-primary font-semibold ring-1 ring-brand-primary/20'
                        : 'border-dialog-panel-border bg-dialog-panel-bg hover:bg-surface-hover text-dialog-text'
                    }`}
                  >
                    <input
                      type="radio"
                      name="watermarkLayout"
                      checked={layout === 'diagonal'}
                      onChange={() => setLayout('diagonal')}
                      className="accent-brand-primary text-brand-primary"
                    />
                    <span>Diagonal</span>
                    {layout === 'diagonal' && <Check className="w-3 h-3 text-brand-primary" />}
                  </label>
                  <label
                    onClick={() => setLayout('horizontal')}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-xs transition cursor-pointer ${
                      layout === 'horizontal'
                        ? 'border-brand-primary bg-brand-primary/10 text-brand-primary font-semibold ring-1 ring-brand-primary/20'
                        : 'border-dialog-panel-border bg-dialog-panel-bg hover:bg-surface-hover text-dialog-text'
                    }`}
                  >
                    <input
                      type="radio"
                      name="watermarkLayout"
                      checked={layout === 'horizontal'}
                      onChange={() => setLayout('horizontal')}
                      className="accent-brand-primary text-brand-primary"
                    />
                    <span>Horizontal</span>
                    {layout === 'horizontal' && <Check className="w-3 h-3 text-brand-primary" />}
                  </label>
                </div>
              </div>

              {/* Save Current Configuration as Named Preset */}
              <div className="pt-2.5 border-t border-dialog-panel-border space-y-1.5">
                <span className="text-[10.5px] font-semibold text-dialog-text-muted uppercase tracking-wider block">
                  Save as Named Preset
                </span>
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={presetName}
                    onChange={(e) => setPresetName(e.target.value)}
                    placeholder={`Preset name (default: ${text.trim() || 'CONFIDENTIAL'})`}
                    className="flex-1 px-2.5 py-1.5 border border-input-border rounded text-xs bg-input-bg text-input-text focus:outline-none focus:border-brand-primary"
                    aria-label="Watermark preset name"
                  />
                  <button
                    type="button"
                    onClick={handleSavePreset}
                    className="px-2.5 py-1.5 rounded text-xs font-medium bg-brand-primary/10 hover:bg-brand-primary/20 text-brand-primary border border-brand-primary/30 transition cursor-pointer inline-flex items-center gap-1 shrink-0"
                    title="Save current watermark settings as a reusable gallery preset"
                  >
                    <BookmarkPlus className="w-3.5 h-3.5" />
                    <span>Save Preset</span>
                  </button>
                </div>
                {presetFeedback && (
                  <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1">
                    <Check className="w-3 h-3" />
                    <span>{presetFeedback}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Footer Buttons */}
        <div className="flex items-center justify-end gap-2 mt-6 pt-3 border-t border-dialog-footer-border">
          <button
            onClick={() => {
              setWatermark(null);
              setWatermarkDialogOpen(false);
            }}
            className="px-3 py-1.5 text-xs text-rose-500 hover:bg-rose-500/10 rounded transition cursor-pointer mr-auto"
          >
            Remove Watermark
          </button>
          <button
            onClick={() => setWatermarkDialogOpen(false)}
            className="px-3 py-1.5 text-xs bg-dialog-btn-secondary-bg hover:bg-dialog-btn-secondary-hover border border-dialog-btn-secondary-border text-dialog-btn-secondary-text rounded transition cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={handleApply}
            className="px-3 py-1.5 text-xs bg-dialog-btn-secondary-bg hover:bg-dialog-btn-secondary-hover border border-dialog-btn-secondary-border text-dialog-btn-secondary-text rounded transition cursor-pointer font-medium"
          >
            Apply
          </button>
          <button
            onClick={handleOk}
            className="px-4 py-1.5 text-xs bg-brand-primary hover:bg-brand-hover text-white font-medium rounded transition shadow-xs cursor-pointer flex items-center gap-1"
          >
            <Check className="w-3.5 h-3.5" />
            <span>OK</span>
          </button>
        </div>
      </div>
    </div>
  );
};
