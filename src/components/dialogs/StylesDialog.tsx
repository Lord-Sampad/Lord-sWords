import React from 'react';
import { X, Sparkles } from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';

interface StylesDialogProps {
  onApplyStyle?: (styleName: string) => void;
  onPreviewStyle?: (styleName: string) => void;
  onRevertPreview?: () => void;
}

export const StylesDialog: React.FC<StylesDialogProps> = ({
  onApplyStyle,
  onPreviewStyle,
  onRevertPreview,
}) => {
  const { isStylesPaneOpen, setStylesPaneOpen } = useDocumentStore();
  const isPreviewingRef = React.useRef<boolean>(false);

  if (!isStylesPaneOpen) return null;

  const stylesList = [
    { name: 'Normal', sample: 'AaBbCcDd', desc: 'Standard paragraph body text' },
    { name: 'No Spacing', sample: 'AaBbCcDd', desc: 'Paragraph text without spacing' },
    { name: 'Heading 1', sample: 'AaBbCcDd', desc: 'Large prominent blue header', color: '#185ABD', bold: true },
    { name: 'Heading 2', sample: 'AaBbCcDd', desc: 'Secondary blue subsection header', color: '#2B579A', bold: true },
    { name: 'Title', sample: 'AaBbCcDd', desc: 'Document title with accent underline', color: '#185ABD', bold: true },
    { name: 'Subtitle', sample: 'AaBbCcDd', desc: 'Muted italic document subtitle', italic: true },
    { name: 'Quote', sample: '“AaBbCcDd”', desc: 'Callout blockquote with left border', italic: true },
    { name: 'Emphasis', sample: 'AaBbCcDd', desc: 'Italic emphasis in primary theme color', color: '#185ABD', italic: true },
    { name: 'Strong', sample: 'AaBbCcDd', desc: 'Bold emphasized text', bold: true },
  ];

  const handleSelect = (name: string) => {
    isPreviewingRef.current = false;
    if (onApplyStyle) {
      onApplyStyle(name);
    }
    setStylesPaneOpen(false);
  };

  const handleClose = () => {
    if (isPreviewingRef.current) {
      isPreviewingRef.current = false;
      onRevertPreview?.();
    }
    setStylesPaneOpen(false);
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 select-none animate-in fade-in duration-100 no-print"
    >
      <div className="bg-[#FBFBFA] dark:bg-[#202020] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-[#383838] rounded-lg shadow-2xl border border-slate-300 w-full max-w-md overflow-hidden text-slate-800 text-xs">
        {/* Titlebar */}
        <div className="bg-[#185ABD] dark:bg-[#2B2B2B] text-white dark:border-b dark:border-[#383838] text-white px-4 py-2 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-white" />
            <span className="font-semibold text-xs">Styles Pane</span>
          </div>
          <button
            onClick={handleClose}
            className="p-1 hover:bg-white/20 rounded text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 space-y-3">
          <span className="text-[11px] text-slate-500 block mb-1">Select a style to apply to the current selection:</span>

          <div className="space-y-1.5 max-h-72 overflow-y-auto pr-1">
            {stylesList.map((st) => (
              <button
                key={st.name}
                onMouseEnter={() => {
                  isPreviewingRef.current = true;
                  onPreviewStyle?.(st.name);
                }}
                onMouseLeave={() => {
                  if (isPreviewingRef.current) {
                    isPreviewingRef.current = false;
                    onRevertPreview?.();
                  }
                }}
                onClick={() => handleSelect(st.name)}
                className="w-full text-left p-2.5 rounded-lg border border-slate-200 hover:border-[#185ABD] hover:bg-blue-50/60 bg-white dark:bg-[#202020] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-[#383838] transition flex items-center justify-between group shadow-2xs"
              >
                <div>
                  <span
                    className="block text-sm"
                    style={{
                      color: st.color || '#1E293B',
                      fontWeight: st.bold ? 'bold' : 'normal',
                      fontStyle: st.italic ? 'italic' : 'normal',
                    }}
                  >
                    {st.name}
                  </span>
                  <span className="text-[10px] text-slate-400">{st.desc}</span>
                </div>
                <span
                  className="font-mono text-xs px-2 py-0.5 rounded bg-slate-100 group-hover:bg-white border border-slate-200"
                  style={{
                    color: st.color || '#1E293B',
                    fontWeight: st.bold ? 'bold' : 'normal',
                    fontStyle: st.italic ? 'italic' : 'normal',
                  }}
                >
                  {st.sample}
                </span>
              </button>
            ))}
          </div>

          <div className="pt-2 border-t border-slate-200 flex items-center justify-between">
            <button
              onClick={() => {
                document.execCommand('removeFormat', false);
                setStylesPaneOpen(false);
              }}
              className="px-3 py-1 bg-white border border-slate-300 hover:bg-slate-100 rounded text-xs text-rose-600 transition"
            >
              Clear All Formatting
            </button>
            <button
              onClick={() => setStylesPaneOpen(false)}
              className="px-4 py-1.5 bg-[#185ABD] dark:bg-[#2B2B2B] text-white dark:border-b dark:border-[#383838] text-white rounded font-medium text-xs hover:bg-[#104A9B] transition"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
