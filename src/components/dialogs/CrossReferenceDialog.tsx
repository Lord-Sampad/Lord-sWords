import React, { useState, useEffect } from 'react';
import { X, ExternalLink, Bookmark, Hash, List, HelpCircle, Check } from 'lucide-react';
import { TauriDocxService } from '../../services/tauriDocxService';

interface CrossReferenceDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onReferenceInserted?: () => void;
}

interface RefItem {
  id: string;
  title: string;
  page: number;
}

export const CrossReferenceDialog: React.FC<CrossReferenceDialogProps> = ({
  isOpen,
  onClose,
  onReferenceInserted,
}) => {
  const [refType, setRefType] = useState<string>('Heading');
  const [insertAs, setInsertAs] = useState<string>('text');
  const [items, setItems] = useState<RefItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    try {
      const eng = TauriDocxService.getEngine();
      const list: RefItem[] = [];

      if (refType === 'Heading') {
        eng.document.body.forEach((b, idx) => {
          if (b.type === 'paragraph' && (b.data.heading_level || (b.data.style_name && b.data.style_name.startsWith('Heading')))) {
            const txt = b.data.runs.map((r) => r.text).join('').trim() || 'Untitled Heading';
            list.push({ id: `h-${idx}`, title: txt, page: eng.getPageOfBlock(idx) });
          }
        });
      } else if (refType === 'Bookmark') {
        const bmMap = eng.document.bookmarks || {};
        for (const [name, bm] of Object.entries(bmMap)) {
          list.push({ id: `bm-${name}`, title: name, page: eng.getPageOfBlock(bm.block_idx) });
        }
        eng.document.body.forEach((b, idx) => {
          if (b.type === 'paragraph' && b.data.bookmark && !list.some((l) => l.title === b.data.bookmark)) {
            list.push({ id: `bmb-${idx}`, title: b.data.bookmark, page: eng.getPageOfBlock(idx) });
          }
        });
      } else if (refType === 'Figure' || refType === 'Table' || refType === 'Equation') {
        eng.document.body.forEach((b, idx) => {
          if (b.type === 'paragraph' && b.data.is_caption && b.data.caption_label === refType) {
            const txt = b.data.runs.map((r) => r.text).join('').trim();
            list.push({ id: `cap-${idx}`, title: txt, page: eng.getPageOfBlock(idx) });
          }
        });
      } else if (refType === 'Footnote' || refType === 'Endnote') {
        eng.document.body.forEach((b, idx) => {
          if (b.type === 'paragraph' && (refType === 'Footnote' ? b.data.is_footnote : b.data.is_endnote)) {
            const txt = b.data.runs.map((r) => r.text).join('').trim();
            list.push({ id: `fn-${idx}`, title: txt, page: eng.getPageOfBlock(idx) });
          }
        });
      }

      setItems(list);
      setSelectedId(list[0]?.id || null);
    } catch {
      setItems([]);
    }
  }, [isOpen, refType]);

  if (!isOpen) return null;

  const handleInsert = () => {
    const item = items.find((it) => it.id === selectedId);
    if (!item) return;

    let insertText = item.title;
    if (insertAs === 'page') {
      insertText = `page ${item.page || 1}`;
    } else if (insertAs === 'label_number') {
      const match = item.title.match(/^(Figure|Table|Equation)\s+\d+/i);
      insertText = match ? match[0] : item.title;
    } else if (insertAs === 'full_ref') {
      insertText = `see "${item.title}" on page ${item.page || 1}`;
    }

    TauriDocxService.insertCrossReference(
      refType,
      item.title,
      insertText,
      insertAs as 'text' | 'page' | 'label_number' | 'full_ref'
    );
    window.dispatchEvent(
      new CustomEvent('signetword:canvas-updated', {
        detail: { pages: TauriDocxService.getEngine().pages, scrollToCaret: true },
      })
    );
    if (onReferenceInserted) onReferenceInserted();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs select-none">
      <div className="bg-white dark:bg-[#1E1E1E] text-slate-800 dark:text-slate-100 rounded-lg shadow-2xl border border-slate-300 dark:border-[#333] w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-[82vh]">
        {/* Header */}
        <div className="bg-dialog-header-bg text-dialog-header-text border-b border-dialog-border px-4 py-2.5 flex items-center justify-between select-none">
          <div className="flex items-center gap-2">
            <ExternalLink className="w-4 h-4 text-brand-primary shrink-0" />
            <span className="font-semibold text-xs tracking-wide">Cross-reference</span>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded text-dialog-text-muted hover:text-dialog-text hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 flex-1 overflow-y-auto space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Reference type:
              </label>
              <select
                value={refType}
                onChange={(e) => setRefType(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-white dark:bg-[#2A2A2A] border border-slate-300 dark:border-slate-700 rounded focus:border-blue-500"
              >
                <option value="Heading">Heading</option>
                <option value="Bookmark">Bookmark</option>
                <option value="Figure">Figure</option>
                <option value="Table">Table</option>
                <option value="Equation">Equation</option>
                <option value="Footnote">Footnote</option>
                <option value="Endnote">Endnote</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Insert reference to:
              </label>
              <select
                value={insertAs}
                onChange={(e) => setInsertAs(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-white dark:bg-[#2A2A2A] border border-slate-300 dark:border-slate-700 rounded focus:border-blue-500"
              >
                <option value="text">Entire text / caption</option>
                <option value="page">Page number</option>
                <option value="label_number">Only label and number</option>
                <option value="full_ref">Full cross-reference (see ... on page ...)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
              For which {refType.toLowerCase()}:
            </label>
            <div className="border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden max-h-48 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
              {items.length === 0 ? (
                <div className="p-5 text-center text-slate-400">
                  No {refType.toLowerCase()}s found in this document yet.
                </div>
              ) : (
                items.map((it) => (
                  <div
                    key={it.id}
                    onClick={() => setSelectedId(it.id)}
                    className={`px-3 py-2 flex items-center justify-between cursor-pointer transition ${
                      selectedId === it.id
                        ? 'bg-blue-50/80 dark:bg-blue-950/40 border-l-4 border-l-[#185ABD] font-semibold text-[#185ABD] dark:text-blue-200'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 truncate">
                      {selectedId === it.id && (
                        <Check className="w-3.5 h-3.5 text-[#185ABD] shrink-0" />
                      )}
                      <span className="truncate">{it.title}</span>
                    </div>
                    <span className="shrink-0 text-[11px] text-slate-400 ml-2">page {it.page || 1}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-100 dark:bg-[#252526] px-4 py-2.5 flex items-center justify-end gap-2 border-t border-slate-200 dark:border-slate-700">
          <button
            onClick={onClose}
            className="px-3.5 py-1.5 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#2A2A2A] hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-medium text-xs transition"
          >
            Cancel
          </button>
          <button
            onClick={handleInsert}
            disabled={!selectedId}
            className="px-4 py-1.5 rounded bg-[#185ABD] hover:bg-[#154fa8] text-white font-medium text-xs shadow-xs transition disabled:opacity-50"
          >
            Insert
          </button>
        </div>
      </div>
    </div>
  );
};
