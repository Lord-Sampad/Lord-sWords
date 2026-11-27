import React, { useState, useEffect } from 'react';
import { X, Eye, EyeOff, ChevronUp, ChevronDown, Trash2, Layers, Image as ImageIcon, Table as TableIcon, Type, Box, Shapes, BarChart3, Wand2, Check } from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';
import { TauriDocxService, IllustrationItem } from '../../services/tauriDocxService';

interface DocumentObject {
  id: string;
  name: string;
  type: 'shape' | 'smartart' | 'chart' | 'drawing' | 'image' | 'table' | 'wordart' | 'group' | 'heading';
  element?: HTMLElement | null;
  visible: boolean;
  zIndex?: number;
}

export const SelectionPane: React.FC = () => {
  const { isSelectionPaneOpen, setSelectionPaneOpen, content, activeIllustrationId, selectedIllustrationIds } = useDocumentStore();
  const [objects, setObjects] = useState<DocumentObject[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(activeIllustrationId);

  useEffect(() => {
    if (activeIllustrationId) {
      setSelectedId(activeIllustrationId);
    }
  }, [activeIllustrationId]);

  // Scan modern engine pages and canvas DOM for interactive objects
  useEffect(() => {
    if (!isSelectionPaneOpen) return;

    const scanObjects = () => {
      const found: DocumentObject[] = [];
      const seenIds = new Set<string>();

      // 1. Scan illustrations from TauriDocxService engine pages
      try {
        const engine = TauriDocxService.getEngine();
        if (engine && Array.isArray(engine.pages)) {
          let shapeCount = 1;
          let chartCount = 1;
          let smartArtCount = 1;
          let drawingCount = 1;

          for (const page of engine.pages) {
            for (const item of page.items) {
              if (item.type === 'Illustration') {
                const ill = item as IllustrationItem;
                if (seenIds.has(ill.id)) continue;
                seenIds.add(ill.id);

                let illType: DocumentObject['type'] = 'shape';
                let name = `Drawing Object ${shapeCount++}`;

                if (ill.illustrationType === 'shape') {
                  illType = 'shape';
                  name = ill.data?.shapeName || `Shape (${ill.data?.shapeId || 'Vector'}) ${shapeCount}`;
                } else if (ill.illustrationType === 'chart') {
                  illType = 'chart';
                  name = ill.data?.title ? `Chart: ${ill.data.title}` : `Chart ${chartCount++}`;
                } else if (ill.illustrationType === 'smartart') {
                  illType = 'smartart';
                  name = ill.data?.layout ? `SmartArt (${ill.data.layout})` : `SmartArt ${smartArtCount++}`;
                } else if (ill.illustrationType === 'drawing') {
                  illType = 'drawing';
                  name = ill.data?.kind === 'signature_line' ? `Signature Line` : `Drawing Canvas ${drawingCount++}`;
                }

                const domEl = document.querySelector(`[data-illustration-id="${ill.id}"]`) as HTMLElement | null;
                const isVis = domEl ? domEl.style.display !== 'none' && domEl.style.visibility !== 'hidden' : (ill.opacity !== 0);

                found.push({
                  id: ill.id,
                  name,
                  type: illType,
                  element: domEl,
                  visible: isVis,
                  zIndex: ill.zIndex ?? 10,
                });
              }
            }
          }
        }
      } catch {}

      // 2. Scan DOM for tables and pictures
      try {
        let tableCount = 1;
        document.querySelectorAll('table').forEach((tbl) => {
          const tableId = tbl.id || `table-${tableCount++}`;
          if (seenIds.has(tableId)) return;
          seenIds.add(tableId);

          const isVis = (tbl as HTMLElement).style.display !== 'none';
          const rowCount = tbl.rows?.length || 0;
          const colCount = tbl.rows?.[0]?.cells?.length || 0;
          found.push({
            id: tableId,
            name: `Table (${rowCount}×${colCount})`,
            type: 'table',
            element: tbl as HTMLElement,
            visible: isVis,
          });
        });

        let imgCount = 1;
        document.querySelectorAll('img:not([alt*="Drawing Canvas"])').forEach((img) => {
          const imgEl = img as HTMLImageElement;
          const imgId = imgEl.id || `img-${imgCount++}`;
          if (seenIds.has(imgId)) return;
          seenIds.add(imgId);

          const isVis = imgEl.style.display !== 'none';
          found.push({
            id: imgId,
            name: imgEl.alt || `Picture ${imgCount}`,
            type: 'image',
            element: imgEl,
            visible: isVis,
          });
        });
      } catch {}

      setObjects(found);
    };

    scanObjects();
    const interval = setInterval(scanObjects, 1200);
    return () => clearInterval(interval);
  }, [isSelectionPaneOpen, content]);

  if (!isSelectionPaneOpen) return null;

  const handleSelectObject = (obj: DocumentObject) => {
    setSelectedId(obj.id);
    useDocumentStore.getState().setActiveIllustrationId(obj.id);
    useDocumentStore.getState().setSelectedIllustrationIds([obj.id]);

    if (obj.element) {
      obj.element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      obj.element.classList.add('ring-2', 'ring-[#185ABD]', 'ring-offset-2');
      setTimeout(() => {
        obj.element?.classList.remove('ring-2', 'ring-[#185ABD]', 'ring-offset-2');
      }, 1500);
    }
  };

  const handleToggleVisibility = (e: React.MouseEvent, obj: DocumentObject) => {
    e.stopPropagation();
    const nextVis = !obj.visible;
    if (obj.element) {
      if (nextVis) {
        obj.element.style.display = '';
        obj.element.style.visibility = '';
      } else {
        obj.element.style.display = 'none';
      }
    }
    setObjects((prev) =>
      prev.map((o) => (o.id === obj.id ? { ...o, visible: nextVis } : o))
    );
  };

  const handleShowAll = () => {
    objects.forEach((o) => {
      if (o.element) {
        o.element.style.display = '';
        o.element.style.visibility = '';
      }
    });
    setObjects((prev) => prev.map((o) => ({ ...o, visible: true })));
  };

  const handleHideAll = () => {
    objects.forEach((o) => {
      if (o.element) {
        o.element.style.display = 'none';
      }
    });
    setObjects((prev) => prev.map((o) => ({ ...o, visible: false })));
  };

  const handleMoveZ = async (e: React.MouseEvent, obj: DocumentObject, direction: 'up' | 'down') => {
    e.stopPropagation();
    if (obj.type === 'shape' || obj.type === 'smartart' || obj.type === 'chart' || obj.type === 'drawing') {
      try {
        const updated = await TauriDocxService.arrangeElementLayer(direction === 'up' ? 'forward' : 'backward', obj.id);
        window.dispatchEvent(new CustomEvent('docx-pages-updated', { detail: { pages: updated } }));
      } catch {}
    } else if (obj.element) {
      const curZ = parseInt(obj.element.style.zIndex || '1', 10);
      obj.element.style.position = 'relative';
      obj.element.style.zIndex = String(direction === 'up' ? curZ + 1 : Math.max(0, curZ - 1));
    }
  };

  const handleDeleteObject = async (e: React.MouseEvent, obj: DocumentObject) => {
    e.stopPropagation();
    if (obj.type === 'shape' || obj.type === 'smartart' || obj.type === 'chart' || obj.type === 'drawing') {
      try {
        const updated = await TauriDocxService.deleteIllustration(obj.id);
        window.dispatchEvent(new CustomEvent('docx-pages-updated', { detail: { pages: updated } }));
      } catch {}
    } else if (obj.element) {
      obj.element.remove();
    }
    setObjects((prev) => prev.filter((o) => o.id !== obj.id));
    if (selectedId === obj.id) {
      setSelectedId(null);
      useDocumentStore.getState().setActiveIllustrationId(null);
      useDocumentStore.getState().setSelectedIllustrationIds([]);
    }
  };

  const getIcon = (type: DocumentObject['type']) => {
    switch (type) {
      case 'shape':
        return <Shapes className="w-3.5 h-3.5 text-blue-600" />;
      case 'chart':
        return <BarChart3 className="w-3.5 h-3.5 text-emerald-600" />;
      case 'smartart':
        return <Wand2 className="w-3.5 h-3.5 text-amber-600" />;
      case 'image':
        return <ImageIcon className="w-3.5 h-3.5 text-sky-600" />;
      case 'table':
        return <TableIcon className="w-3.5 h-3.5 text-teal-600" />;
      case 'wordart':
        return <Type className="w-3.5 h-3.5 text-purple-600" />;
      case 'group':
        return <Box className="w-3.5 h-3.5 text-orange-600" />;
      default:
        return <Layers className="w-3.5 h-3.5 text-slate-600" />;
    }
  };

  return (
    <div className="absolute right-0 top-0 bottom-0 w-72 bg-[#FBFBFA] dark:bg-[#202020] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-[#383838] border-l border-[#D2D0CE] shadow-2xl z-30 flex flex-col select-none no-print anim-drawer-right">
      {/* Header */}
      <div className="bg-[#185ABD] dark:bg-[#2B2B2B] text-white dark:border-b dark:border-[#383838] px-3 py-2 flex items-center justify-between">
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
      <div className="flex items-center justify-between px-3 py-1.5 border-b border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-[#272727] text-[11px]">
        <span className="text-slate-500 dark:text-slate-400 font-medium">Objects ({objects.length})</span>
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
            <p className="text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">No floating objects</p>
            <p className="text-[11px] leading-relaxed dark:text-slate-400">
              Drawing shapes, cover pages, SmartArt, and tables in your document will appear here for layer reordering and visibility control.
            </p>
          </div>
        ) : (
          objects.map((obj) => {
            const isSelected = selectedId === obj.id || selectedIllustrationIds.includes(obj.id);
            return (
              <div
                key={obj.id}
                onClick={() => handleSelectObject(obj)}
                className={`flex items-center justify-between p-2 rounded border text-xs cursor-pointer group transition ${
                  isSelected
                    ? 'border-[#185ABD] bg-blue-50/80 dark:bg-blue-950/50 text-[#185ABD] dark:text-blue-300 font-semibold ring-1 ring-[#185ABD]/20'
                    : obj.visible
                    ? 'bg-white dark:bg-[#2A2A2A] border-slate-200 dark:border-slate-700 hover:border-blue-400 hover:bg-blue-50/40 text-slate-800 dark:text-slate-200'
                    : 'bg-slate-50 dark:bg-[#222] border-slate-200 dark:border-slate-800 text-slate-400 opacity-60'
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
                    className="p-1 hover:bg-slate-200 dark:hover:bg-slate-700 rounded text-slate-600 dark:text-slate-300 transition"
                    title="Bring Forward"
                  >
                    <ChevronUp className="w-3 h-3" />
                  </button>
                  <button
                    onClick={(e) => handleMoveZ(e, obj, 'down')}
                    className="p-1 hover:bg-slate-200 dark:hover:bg-slate-700 rounded text-slate-600 dark:text-slate-300 transition"
                    title="Send Backward"
                  >
                    <ChevronDown className="w-3 h-3" />
                  </button>
                  <button
                    onClick={(e) => handleToggleVisibility(e, obj)}
                    className="p-1 hover:bg-slate-200 dark:hover:bg-slate-700 rounded text-slate-600 dark:text-slate-300 transition"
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
