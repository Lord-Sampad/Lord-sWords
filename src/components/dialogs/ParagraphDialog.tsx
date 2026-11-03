import React, { useState } from 'react';
import { X, AlignLeft } from 'lucide-react';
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
  const { isParagraphDialogOpen, setParagraphDialogOpen } = useDocumentStore();

  const [alignment, setAlignment] = useState('left');
  const [indentLeft, setIndentLeft] = useState('0');
  const [indentRight, setIndentRight] = useState('0');
  const [specialIndent, setSpecialIndent] = useState('none');
  const [spaceBefore, setSpaceBefore] = useState('0');
  const [spaceAfter, setSpaceAfter] = useState('8');
  const [lineSpacing, setLineSpacing] = useState('1.15');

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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 select-none animate-in fade-in duration-100 no-print">
      <div className="bg-[#FBFBFA] dark:bg-[#202020] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-[#383838] rounded-lg shadow-2xl border border-slate-300 w-full max-w-lg overflow-hidden text-slate-800 text-xs">
        {/* Titlebar */}
        <div className="bg-[#185ABD] dark:bg-[#2B2B2B] text-white dark:border-b dark:border-[#383838] text-white px-4 py-2 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlignLeft className="w-4 h-4 text-white" />
            <span className="font-semibold text-xs">Paragraph</span>
          </div>
          <button
            onClick={() => setParagraphDialogOpen(false)}
            className="p-1 hover:bg-white/20 rounded text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 space-y-4">
          {/* General Section */}
          <div>
            <span className="font-semibold text-[11px] text-slate-600 block mb-2 border-b border-slate-200 pb-1">
              General
            </span>
            <div className="flex items-center justify-between">
              <label className="text-slate-600">Alignment:</label>
              <select
                value={alignment}
                onChange={(e) => setAlignment(e.target.value)}
                className="w-44 border border-slate-300 dark:border-slate-700 rounded px-2 py-1 bg-white dark:bg-[#2A2A2A] text-slate-800 dark:text-slate-100 text-xs outline-none"
              >
                <option value="left">Left</option>
                <option value="center">Centered</option>
                <option value="right">Right</option>
                <option value="justify">Justified</option>
              </select>
            </div>
          </div>

          {/* Indentation Section */}
          <div>
            <span className="font-semibold text-[11px] text-slate-600 block mb-2 border-b border-slate-200 pb-1">
              Indentation
            </span>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-slate-600">Left:</label>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      value={indentLeft}
                      onChange={(e) => setIndentLeft(e.target.value)}
                      className="w-16 border border-slate-300 dark:border-slate-700 rounded px-1.5 py-0.5 text-xs text-right bg-white dark:bg-[#2A2A2A] text-slate-800 dark:text-slate-100"
                    />
                    <span className="text-slate-400">in</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <label className="text-slate-600">Right:</label>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      value={indentRight}
                      onChange={(e) => setIndentRight(e.target.value)}
                      className="w-16 border border-slate-300 dark:border-slate-700 rounded px-1.5 py-0.5 text-xs text-right bg-white dark:bg-[#2A2A2A] text-slate-800 dark:text-slate-100"
                    />
                    <span className="text-slate-400">in</span>
                  </div>
                </div>
              </div>

              <div>
                <label className="text-slate-600 block mb-1">Special:</label>
                <select
                  value={specialIndent}
                  onChange={(e) => setSpecialIndent(e.target.value)}
                  className="w-full border border-slate-300 rounded px-2 py-1 bg-white dark:bg-[#202020] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-[#383838] text-xs outline-none"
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
            <span className="font-semibold text-[11px] text-slate-600 block mb-2 border-b border-slate-200 pb-1">
              Spacing
            </span>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-slate-600">Before:</label>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      min="0"
                      step="2"
                      value={spaceBefore}
                      onChange={(e) => setSpaceBefore(e.target.value)}
                      className="w-16 border border-slate-300 dark:border-slate-700 rounded px-1.5 py-0.5 text-xs text-right bg-white dark:bg-[#2A2A2A] text-slate-800 dark:text-slate-100"
                    />
                    <span className="text-slate-400">pt</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <label className="text-slate-600">After:</label>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      min="0"
                      step="2"
                      value={spaceAfter}
                      onChange={(e) => setSpaceAfter(e.target.value)}
                      className="w-16 border border-slate-300 dark:border-slate-700 rounded px-1.5 py-0.5 text-xs text-right bg-white dark:bg-[#2A2A2A] text-slate-800 dark:text-slate-100"
                    />
                    <span className="text-slate-400">pt</span>
                  </div>
                </div>
              </div>

              <div>
                <label className="text-slate-600 block mb-1">Line spacing:</label>
                <select
                  value={lineSpacing}
                  onChange={(e) => setLineSpacing(e.target.value)}
                  className="w-full border border-slate-300 rounded px-2 py-1 bg-white dark:bg-[#202020] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-[#383838] text-xs outline-none"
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
          <div className="pt-2 border-t border-slate-200">
            <span className="text-[11px] font-semibold text-slate-600 block mb-1">Preview</span>
            <div className="border border-slate-300 dark:border-slate-700 rounded bg-white dark:bg-[#2A2A2A] text-slate-800 dark:text-slate-100 p-3 h-24 overflow-hidden text-[10px] text-slate-400 leading-tight select-none">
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
                className="text-slate-800 font-medium bg-blue-50/60 p-1 rounded border border-blue-200"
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
        <div className="bg-[#F3F2F1] dark:bg-[#252526] px-4 py-2.5 border-t border-slate-300 dark:border-slate-700 flex items-center justify-end gap-2">
          <button
            onClick={() => setParagraphDialogOpen(false)}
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
