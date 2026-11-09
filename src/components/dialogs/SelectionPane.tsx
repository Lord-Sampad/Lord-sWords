import React, { useState, useEffect } from 'react';
import { X, Eye, EyeOff, ChevronUp, ChevronDown, Trash2, Layers, Image as ImageIcon, Table as TableIcon, Type, Box, Check } from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';

interface DocumentObject {
  id: string;
  name: string;
  type: 'image' | 'table' | 'wordart' | 'textbox' | 'group' | 'heading';
  element: HTMLElement;
  visible: boolean;
}

export const SelectionPane: React.FC = () => {
  const { isSelectionPaneOpen, setSelectionPaneOpen, content } = useDocumentStore();
  const [objects, setObjects] = useState<DocumentObject[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Scan document editors for interactive objects
  useEffect(() => {
    if (!isSelectionPaneOpen) return;

    const scanObjects = () => {
      const editors = document.querySelectorAll('.document-editor-content');
      const found: DocumentObject[] = [];

      let imgCount = 1;
      let tableCount = 1;
      let wordArtCount = 1;
      let textBoxCount = 1;
      let groupCount = 1;

      editors.forEach((editor) => {
        // 1. Images
        editor.querySelectorAll('img').forEach((img) => {
          const isVis = img.style.display !== 'none' && img.style.visibility !== 'hidden';
          const name = img.alt || `Picture ${imgCount++}`;
          found.push({
            id: img.id || `img-${imgCount}`,
            name,
            type: 'image',
            element: img,
            visible: isVis,
          });
        });

        // 2. Tables
        editor.querySelectorAll('table').forEach((tbl) => {
          const isVis = tbl.style.display !== 'none';
          const rowCount = tbl.rows.length;
          const colCount = tbl.rows[0]?.cells.length || 0;
          found.push({
            id: tbl.id || `tbl-${tableCount}`,
            name: `Table ${tableCount++} (${rowCount}×${colCount})`,
            type: 'table',
            element: tbl,
            visible: isVis,
          });
        });

        // 3. WordArt
        editor.querySelectorAll('.docx-wordart').forEach((wa) => {
          const isVis = (wa as HTMLElement).style.display !== 'none';
          const snippet = wa.textContent?.slice(0, 15) || '';
          found.push({
            id: wa.id || `wa-${wordArtCount}`,
            name: `WordArt ${wordArtCount++}${snippet ? `: "${snippet}"` : ''}`,
            type: 'wordart',
            element: wa as HTMLElement,
            visible: isVis,
          });
        });

        // 4. Text Boxes & Groups
        editor.querySelectorAll('.docx-group').forEach((grp) => {
          const isVis = (grp as HTMLElement).style.display !== 'none';
          found.push({
            id: grp.id || `grp-${groupCount}`,
            name: `Group ${groupCount++}`,
            type: 'group',
            element: grp as HTMLElement,
            visible: isVis,
          });
        });
      });

      setObjects(found);
    };

    scanObjects();
    const interval = setInterval(scanObjects, 1000);
    return () => clearInterval(interval);
  }, [isSelectionPaneOpen, content]);

  if (!isSelectionPaneOpen) return null;

  const handleSelectObject = (obj: DocumentObject) => {
    setSelectedId(obj.id);
    obj.element.scrollIntoView({ behavior: 'smooth', block: 'center' });
    obj.element.classList.add('ring-4', 'ring-[#185ABD]', 'ring-offset-2');
    setTimeout(() => {
      obj.element.classList.remove('ring-4', 'ring-[#185ABD]', 'ring-offset-2');
    }, 1500);
  };

  const handleToggleVisibility = (e: React.MouseEvent, obj: DocumentObject) => {
    e.stopPropagation();
    if (obj.visible) {
      obj.element.style.display = 'none';
    } else {
      obj.element.style.display = '';
      obj.element.style.visibility = '';
    }
    setObjects((prev) =>
      prev.map((o) => (o.element === obj.element ? { ...o, visible: !obj.visible } : o))
    );
  };

  const handleShowAll = () => {
    objects.forEach((o) => {
      o.element.style.display = '';
      o.element.style.visibility = '';
    });
    setObjects((prev) => prev.map((o) => ({ ...o, visible: true })));
  };

  const handleHideAll = () => {
    objects.forEach((o) => {
      o.element.style.display = 'none';
    });
    setObjects((prev) => prev.map((o) => ({ ...o, visible: false })));
  };

  const handleMoveZ = (e: React.MouseEvent, obj: DocumentObject, direction: 'up' | 'down') => {
    e.stopPropagation();
    const curZ = parseInt(obj.element.style.zIndex || '1', 10);
    obj.element.style.position = 'relative';
    obj.element.style.zIndex = String(direction === 'up' ? curZ + 1 : Math.max(0, curZ - 1));
  };

  const handleDeleteObject = (e: React.MouseEvent, obj: DocumentObject) => {
    e.stopPropagation();
    obj.element.remove();
    setObjects((prev) => prev.filter((o) => o.element !== obj.element));
  };

  const getIcon = (type: DocumentObject['type']) => {
    switch (type) {
      case 'image':
        return <ImageIcon className="w-3.5 h-3.5 text-blue-600" />;
      case 'table':
        return <TableIcon className="w-3.5 h-3.5 text-emerald-600" />;
      case 'wordart':
        return <Type className="w-3.5 h-3.5 text-purple-600" />;
      case 'group':
        return <Box className="w-3.5 h-3.5 text-amber-600" />;
      default:
        return <Layers className="w-3.5 h-3.5 text-slate-600" />;
    }
  };

  return (
    <div className="absolute right-0 top-0 bottom-0 w-72 bg-[#FBFBFA] dark:bg-[#202020] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-[#383838] border-l border-[#D2D0CE] shadow-xl z-30 flex flex-col select-none no-print animate-in slide-in-from-right duration-150 text-slate-800">
      {/* Header */}
      <div className="bg-[#185ABD] dark:bg-[#2B2B2B] text-white dark:border-b dark:border-[#383838] text-white px-3 py-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-white" />
          <span className="font-semibold text-xs">Selection</span>
        </div>
        <button
          onClick={() => setSelectionPaneOpen(false)}
          className="p-1 hover:bg-white/20 rounded text-white transition cursor-pointer"
          title="Close Selection Pane"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Top action toolbar */}
      <div className="flex items-center justify-between px-3 py-1.5 border-b border-slate-200 bg-slate-100 text-[11px]">
        <span className="text-slate-500 font-medium">Objects ({objects.length})</span>
        <div className="flex items-center gap-1.5">
          <button
            onClick={handleShowAll}
            className="px-2 py-0.5 bg-white border border-slate-300 hover:bg-slate-50 rounded text-slate-700 transition cursor-pointer dark:bg-[#2A2A2A] dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Show All
          </button>
          <button
            onClick={handleHideAll}
            className="px-2 py-0.5 bg-white border border-slate-300 hover:bg-slate-50 rounded text-slate-700 transition cursor-pointer dark:bg-[#2A2A2A] dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Hide All
          </button>
        </div>
      </div>

      {/* Object List */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {objects.length === 0 ? (
          <div className="text-center py-10 px-4 text-slate-400">
            <Layers className="w-8 h-8 mx-auto mb-2 opacity-40 text-slate-400" />
            <p className="text-xs font-medium text-slate-600 mb-1">No floating objects</p>
            <p className="text-[11px] leading-relaxed">
              Insert pictures, tables, or WordArt into your document to manage their visibility and layering order here.
            </p>
          </div>
        ) : (
          objects.map((obj, idx) => {
            const isSelected = selectedId === obj.id;
            return (
              <div
                key={idx}
                onClick={() => handleSelectObject(obj)}
                className={`flex items-center justify-between p-2 rounded border text-xs cursor-pointer group transition ${
                  isSelected
                    ? 'border-[#185ABD] bg-blue-50/80 text-[#185ABD] font-semibold ring-1 ring-[#185ABD]/20'
                    : obj.visible
                    ? 'bg-white border-slate-200 hover:border-blue-400 hover:bg-blue-50/40 text-slate-800'
                    : 'bg-slate-50 border-slate-200 text-slate-400 opacity-60'
                }`}
              >
                <div className="flex items-center gap-2 truncate pr-2">
                  {isSelected && <Check className="w-3.5 h-3.5 text-[#185ABD] shrink-0" />}
                  {getIcon(obj.type)}
                  <span className="truncate font-medium">{obj.name}</span>
                </div>

              <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100">
                <button
                  onClick={(e) => handleMoveZ(e, obj, 'up')}
                  className="p-1 hover:bg-slate-200 rounded text-slate-600 transition"
                  title="Bring Forward"
                >
                  <ChevronUp className="w-3 h-3" />
                </button>
                <button
                  onClick={(e) => handleMoveZ(e, obj, 'down')}
                  className="p-1 hover:bg-slate-200 rounded text-slate-600 transition"
                  title="Send Backward"
                >
                  <ChevronDown className="w-3 h-3" />
                </button>
                <button
                  onClick={(e) => handleToggleVisibility(e, obj)}
                  className="p-1 hover:bg-slate-200 rounded text-slate-600 transition"
                  title={obj.visible ? 'Hide Object' : 'Show Object'}
                >
                  {obj.visible ? <Eye className="w-3.5 h-3.5 text-blue-600" /> : <EyeOff className="w-3.5 h-3.5 text-slate-400" />}
                </button>
                <button
                  onClick={(e) => handleDeleteObject(e, obj)}
                  className="p-1 hover:bg-red-100 hover:text-red-600 rounded text-slate-400 transition"
                  title="Delete Object"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            </div>
          );
        })
        )}
      </div>
    </div>
  );
};
