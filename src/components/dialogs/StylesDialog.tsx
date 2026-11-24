import React from 'react';
import { X, Sparkles, Check } from 'lucide-react';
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
  const { isStylesPaneOpen, setStylesPaneOpen, activeFormatting } = useDocumentStore();
  const isPreviewingRef = React.useRef<boolean>(false);

  if (!isStylesPaneOpen) return null;

  const currentStyleName = activeFormatting?.heading || 'Normal';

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
      <div className="bg-dialog-bg text-dialog-text border border-dialog-border rounded-lg shadow-2xl w-full max-w-md overflow-hidden text-xs">
        {/* Titlebar */}
        <div className="bg-dialog-header-bg text-dialog-header-text border-b border-dialog-border px-4 py-2.5 flex items-center justify-between select-none">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-brand-primary shrink-0" />
            <span className="font-semibold text-xs tracking-wide">Styles Pane</span>
          </div>
          <button
            onClick={handleClose}
            className="w-7 h-7 flex items-center justify-center rounded text-dialog-text-muted hover:text-dialog-text hover:bg-black/5 dark:hover:bg-white/10 transition cursor-pointer"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 space-y-3">
          <span className="text-[11px] text-dialog-text-muted block mb-1">Select a style to apply to the current selection:</span>

          <div className="space-y-1.5 max-h-72 overflow-y-auto pr-1">
            {stylesList.map((st) => {
              const isSelected = currentStyleName === st.name;
              return (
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
                  className={`w-full text-left p-2.5 rounded-lg border transition flex items-center justify-between group shadow-2xs cursor-pointer ${
                    isSelected
                      ? 'border-brand-primary bg-brand-primary/10 ring-2 ring-brand-primary/20 font-semibold text-dialog-text'
                      : 'border-dialog-border hover:border-brand-primary hover:bg-surface-hover bg-dialog-bg text-dialog-text'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {isSelected && <Check className="w-4 h-4 text-brand-primary shrink-0" />}
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span
                          className="block text-sm"
                          style={{
                            color: st.color || undefined,
                            fontWeight: st.bold ? 'bold' : 'normal',
                            fontStyle: st.italic ? 'italic' : 'normal',
                          }}
                        >
                          {st.name}
                        </span>
                        {isSelected && (
                          <span className="text-[9.5px] bg-brand-primary text-white px-1.5 py-0.2 rounded-full font-sans font-medium">
                            Current
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-dialog-text-muted">{st.desc}</span>
                    </div>
                  </div>
                  <span
                    className={`font-mono text-xs px-2 py-0.5 rounded border ${
                      isSelected
                        ? 'bg-surface-primary border-brand-primary/40 text-brand-primary'
                        : 'bg-surface-secondary group-hover:bg-surface-primary border-surface-border text-surface-text'
                    }`}
                    style={{
                      color: st.color || undefined,
                      fontWeight: st.bold ? 'bold' : 'normal',
                      fontStyle: st.italic ? 'italic' : 'normal',
                    }}
                  >
                    {st.sample}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="pt-2 border-t border-dialog-border flex items-center justify-between">
            <button
              onClick={() => {
                document.execCommand('removeFormat', false);
                setStylesPaneOpen(false);
              }}
              className="px-3 py-1 bg-dialog-btn-secondary-bg border border-dialog-btn-secondary-border hover:bg-dialog-btn-secondary-hover rounded text-xs text-rose-600 dark:text-rose-400 transition cursor-pointer"
            >
              Clear All Formatting
            </button>
            <button
              onClick={() => setStylesPaneOpen(false)}
              className="px-4 py-1.5 bg-brand-primary text-white rounded font-medium text-xs hover:bg-brand-primary-hover transition cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
