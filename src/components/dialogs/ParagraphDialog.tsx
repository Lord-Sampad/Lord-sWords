import React, { useState, useEffect } from 'react';
import { X, AlignLeft, AlignCenter, AlignRight, AlignJustify, Check } from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';

interface ParagraphDialogProps {
  onApplyParagraphSettings?: (settings: {
    align: string;
    lineSpacing: string;
    spaceBefore: number;
    spaceAfter: number;
  }) => void;
}

export const ParagraphDialog: React.FC<ParagraphDialogProps> = ({ onApplyParagraphSettings }) => {
  const { isParagraphDialogOpen, setParagraphDialogOpen, activeFormatting } = useDocumentStore();

  const [alignment, setAlignment] = useState('left');
  const [indentLeft, setIndentLeft] = useState('0');
  const [indentRight, setIndentRight] = useState('0');
  const [specialIndent, setSpecialIndent] = useState('none');
  const [spaceBefore, setSpaceBefore] = useState('0');
  const [spaceAfter, setSpaceAfter] = useState('8');
  const [lineSpacing, setLineSpacing] = useState('1.15');

  useEffect(() => {
    if (isParagraphDialogOpen) {
      if (activeFormatting.align) {
        setAlignment(activeFormatting.align);
      }
      if (activeFormatting.lineSpacing) {
        setLineSpacing(activeFormatting.lineSpacing);
      }
    }
  }, [isParagraphDialogOpen, activeFormatting]);

  if (!isParagraphDialogOpen) return null;

  const handleApply = () => {
    if (onApplyParagraphSettings) {
      onApplyParagraphSettings({
        align: alignment,
        lineSpacing,
        spaceBefore: parseInt(spaceBefore) || 0,
        spaceAfter: parseInt(spaceAfter) || 8,
      });
    } else {
      if (alignment === 'left') document.execCommand('justifyLeft', false);
      else if (alignment === 'center') document.execCommand('justifyCenter', false);
      else if (alignment === 'right') document.execCommand('justifyRight', false);
      else if (alignment === 'justify') document.execCommand('justifyFull', false);

      const sel = window.getSelection();
      if (sel && sel.rangeCount > 0) {
        const parent = sel.anchorNode?.parentElement;
        if (parent) {
          parent.style.lineHeight = lineSpacing;
          parent.style.marginBottom = `${spaceAfter}pt`;
          parent.style.marginTop = `${spaceBefore}pt`;
        }
      }
    }

    setParagraphDialogOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 select-none anim-fade backdrop-blur-xs no-print">
      <div className="bg-dialog-bg text-dialog-text border border-dialog-border rounded-lg shadow-2xl w-full max-w-lg overflow-hidden text-xs anim-modal-pop">
        {/* Titlebar */}
        <div className="bg-dialog-header-bg text-dialog-header-text border-b border-dialog-border px-4 py-2.5 flex items-center justify-between select-none">
          <div className="flex items-center gap-2">
            <AlignLeft className="w-4 h-4 text-brand-primary shrink-0" />
            <span className="font-semibold text-xs tracking-wide">Paragraph</span>
          </div>
          <button
            onClick={() => setParagraphDialogOpen(false)}
            className="w-7 h-7 flex items-center justify-center rounded text-dialog-text-muted hover:text-dialog-text hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 space-y-4">
          {/* General Section */}
          <div>
            <span className="font-semibold text-[11px] text-dialog-text-muted block mb-2 border-b border-dialog-border pb-1">
              General
            </span>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-dialog-text-muted">Alignment:</label>
                <select
                  value={alignment}
                  onChange={(e) => setAlignment(e.target.value)}
                  className="w-44 border border-input-border rounded px-2 py-1 bg-input-bg text-input-text text-xs outline-none focus:border-brand-primary"
                >
                  <option value="left">Left</option>
                  <option value="center">Centered</option>
                  <option value="right">Right</option>
                  <option value="justify">Justified</option>
                </select>
              </div>

              {/* Quick Alignment Visual Selector */}
              <div className="grid grid-cols-4 gap-2 pt-1">
                {[
                  { id: 'left', label: 'Left', icon: AlignLeft },
                  { id: 'center', label: 'Center', icon: AlignCenter },
                  { id: 'right', label: 'Right', icon: AlignRight },
                  { id: 'justify', label: 'Justify', icon: AlignJustify },
                ].map((item) => {
                  const Icon = item.icon;
                  const isSelected = alignment === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setAlignment(item.id)}
                      className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded border text-xs transition cursor-pointer ${
                        isSelected
                          ? 'border-brand-primary bg-brand-primary/10 text-brand-primary font-semibold ring-1 ring-brand-primary/20'
                          : 'border-dialog-border bg-dialog-bg hover:bg-surface-hover text-dialog-text'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{item.label}</span>
                      {isSelected && <Check className="w-3 h-3 text-brand-primary" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Indentation Section */}
          <div>
            <span className="font-semibold text-[11px] text-dialog-text-muted block mb-2 border-b border-dialog-border pb-1">
              Indentation
            </span>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-dialog-text-muted">Left:</label>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      value={indentLeft}
                      onChange={(e) => setIndentLeft(e.target.value)}
                      className="w-16 border border-input-border rounded px-1.5 py-0.5 text-xs text-right bg-input-bg text-input-text focus:border-brand-primary"
                    />
                    <span className="text-dialog-text-muted">in</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <label className="text-dialog-text-muted">Right:</label>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      value={indentRight}
                      onChange={(e) => setIndentRight(e.target.value)}
                      className="w-16 border border-input-border rounded px-1.5 py-0.5 text-xs text-right bg-input-bg text-input-text focus:border-brand-primary"
                    />
                    <span className="text-dialog-text-muted">in</span>
                  </div>
                </div>
              </div>

              <div>
                <label className="text-dialog-text-muted block mb-1">Special:</label>
                <select
                  value={specialIndent}
                  onChange={(e) => setSpecialIndent(e.target.value)}
                  className="w-full border border-input-border rounded px-2 py-1 bg-input-bg text-input-text text-xs outline-none focus:border-brand-primary"
                >
                  <option value="none">(none)</option>
                  <option value="first-line">First line</option>
                  <option value="hanging">Hanging</option>
                </select>
              </div>
            </div>
          </div>

          {/* Spacing Section */}
          <div>
            <span className="font-semibold text-[11px] text-dialog-text-muted block mb-2 border-b border-dialog-border pb-1">
              Spacing
            </span>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-dialog-text-muted">Before:</label>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      min="0"
                      step="2"
                      value={spaceBefore}
                      onChange={(e) => setSpaceBefore(e.target.value)}
                      className="w-16 border border-input-border rounded px-1.5 py-0.5 text-xs text-right bg-input-bg text-input-text focus:border-brand-primary"
                    />
                    <span className="text-dialog-text-muted">pt</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <label className="text-dialog-text-muted">After:</label>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      min="0"
                      step="2"
                      value={spaceAfter}
                      onChange={(e) => setSpaceAfter(e.target.value)}
                      className="w-16 border border-input-border rounded px-1.5 py-0.5 text-xs text-right bg-input-bg text-input-text focus:border-brand-primary"
                    />
                    <span className="text-dialog-text-muted">pt</span>
                  </div>
                </div>
              </div>

              <div>
                <label className="text-dialog-text-muted block mb-1">Line spacing:</label>
                <select
                  value={lineSpacing}
                  onChange={(e) => setLineSpacing(e.target.value)}
                  className="w-full border border-input-border rounded px-2 py-1 bg-input-bg text-input-text text-xs outline-none focus:border-brand-primary"
                >
                  <option value="1.0">Single (1.0)</option>
                  <option value="1.15">1.15 lines</option>
                  <option value="1.5">1.5 lines</option>
                  <option value="2.0">Double (2.0)</option>
                  <option value="2.5">2.5 lines</option>
                  <option value="3.0">3.0 lines</option>
                </select>
              </div>
            </div>
          </div>

          {/* Preview Section */}
          <div className="pt-2 border-t border-dialog-border">
            <span className="text-[11px] font-semibold text-dialog-text-muted block mb-1">Preview</span>
            <div className="border border-dialog-panel-border rounded bg-dialog-panel-bg text-dialog-text-muted p-3 h-24 overflow-hidden text-[10px] leading-tight select-none">
              <p className="line-clamp-1 opacity-50 mb-1">
                Previous Paragraph Previous Paragraph Previous Paragraph Previous Paragraph...
              </p>
              <div
                style={{
                  textAlign: alignment as any,
                  lineHeight: lineSpacing,
                  marginBottom: `${spaceAfter}px`,
                  marginTop: `${spaceBefore}px`,
                  paddingLeft: `${parseFloat(indentLeft) * 20}px`,
                  paddingRight: `${parseFloat(indentRight) * 20}px`,
                }}
                className="text-dialog-text font-medium bg-brand-primary/10 p-1 rounded border border-brand-primary/20"
              >
                Selected text sample with custom alignment, line spacing, and paragraph margins applied in real time.
              </div>
              <p className="line-clamp-1 opacity-50">
                Following Paragraph Following Paragraph Following Paragraph Following Paragraph...
              </p>
            </div>
          </div>
        </div>

        {/* Footer Buttons */}
        <div className="bg-dialog-footer-bg px-4 py-2.5 border-t border-dialog-footer-border flex items-center justify-end gap-2">
          <button
            onClick={() => setParagraphDialogOpen(false)}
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
