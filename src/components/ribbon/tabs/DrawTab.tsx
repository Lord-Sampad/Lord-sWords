import React, { useEffect, useState } from 'react';
import {
  Sparkles,
  ChevronDown,
  ChevronUp,
  Plus,
  Trash2,
  Check,
  Square,
  Circle,
  Shapes,
  Eraser,
  Sliders,
  Palette,
  X,
  PenTool,
  PaintBucket,
  Layers,
  Combine,
  Split,
} from 'lucide-react';
import { useDocumentStore } from '../../../store/documentStore';
import { useShallow } from 'zustand/react/shallow';
import { CustomColorsSection } from '../../shared/CustomColorsSection';
import { ShapesIllustrationIcon } from '../../icons';
import {
  SHAPE_DEFINITIONS,
  SHAPE_CATEGORY_TITLES,
  ShapeCategory,
  findShapeDefinition,
} from '../../../lib/shapeLibrary';
import { TauriDocxService } from '../../../services/tauriDocxService';
import {
  getStrokesBounds,
  recognizeGeometricShape,
  recognizeInkToText,
} from '../../../lib/inkRecognition';
import { DrawToolType } from '../../../types/document';

export interface DrawTabProps {
  activeMenu: string | null;
  toggleMenu: (menuName: string) => void;
  closeAllMenus: () => void;
  onOpenDrawingModal?: () => void;
  onInsertTextBox?: () => void;
  onInsertShape?: (shapeId: string, options?: any) => void;
  onInsertHtml?: (html: string) => void;
}

const BUILTIN_PEN_IDS = new Set([
  'pen_black',
  'pen_red',
  'pen_galaxy',
  'pen_pencil',
  'pen_highlighter',
  'pen_action',
]);

const SHAPE_CATEGORIES_ORDER: ShapeCategory[] = [
  'basic',
  'arrows',
  'math',
  'flowchart',
  'stars_ribbons',
  'callouts',
  'buttons',
  'rectangles',
  'lines',
];

export const DrawTab: React.FC<DrawTabProps> = ({
  activeMenu,
  toggleMenu,
  closeAllMenus,
  onOpenDrawingModal,
  onInsertTextBox,
  onInsertShape,
  onInsertHtml,
}) => {
  const {
    isDrawModeActive,
    setIsDrawModeActive,
    activeDrawTool,
    setActiveDrawTool,
    activeDrawPenId,
    selectDrawPen,
    updateDrawPen,
    eraserMode,
    setEraserMode,
    eraserSize,
    setEraserSize,
    penColor,
    setPenColor,
    penWidth,
    setPenWidth,
    penEffect,
    setPenEffect,
    penOpacity,
    setPenOpacity,
    isRulerActive,
    toggleStencilRuler,
    inkToShapeEnabled,
    setInkToShapeEnabled,
    drawnStrokes,
    selectedStrokeIds,
    clearDrawnStrokes,
    deleteDrawnStrokes,
    drawPens,
    addDrawPen,
    removeDrawPen,
    insertShape,
    currentPage,
    activeIllustrationId,
    setActiveIllustrationId,
    selectedIllustrationIds,
    groupSelectedShapes,
    ungroupSelectedShape,
    mergeSelectedShapes,
    setShapeFillColor,
    setShapeStrokeColor,
    isShapeEditPointsActive,
    setShapeEditPointsActive,
    toggleShapeEditPoints,
    showMessageBox,
  } = useDocumentStore(
    useShallow((s) => ({
      isDrawModeActive: s.isDrawModeActive,
      setIsDrawModeActive: s.setIsDrawModeActive,
      activeDrawTool: s.activeDrawTool,
      setActiveDrawTool: s.setActiveDrawTool,
      activeDrawPenId: s.activeDrawPenId,
      selectDrawPen: s.selectDrawPen,
      updateDrawPen: s.updateDrawPen,
      eraserMode: s.eraserMode,
      setEraserMode: s.setEraserMode,
      eraserSize: s.eraserSize,
      setEraserSize: s.setEraserSize,
      penColor: s.penColor,
      setPenColor: s.setPenColor,
      penWidth: s.penWidth,
      setPenWidth: s.setPenWidth,
      penEffect: s.penEffect,
      setPenEffect: s.setPenEffect,
      penOpacity: s.penOpacity,
      setPenOpacity: s.setPenOpacity,
      isRulerActive: s.isRulerActive,
      toggleStencilRuler: s.toggleStencilRuler,
      inkToShapeEnabled: s.inkToShapeEnabled,
      setInkToShapeEnabled: s.setInkToShapeEnabled,
      drawnStrokes: s.drawnStrokes,
      selectedStrokeIds: s.selectedStrokeIds,
      clearDrawnStrokes: s.clearDrawnStrokes,
      deleteDrawnStrokes: s.deleteDrawnStrokes,
      drawPens: s.drawPens,
      addDrawPen: s.addDrawPen,
      removeDrawPen: s.removeDrawPen,
      insertShape: s.insertShape,
      currentPage: s.currentPage,
      activeIllustrationId: s.activeIllustrationId,
      setActiveIllustrationId: s.setActiveIllustrationId,
      selectedIllustrationIds: s.selectedIllustrationIds,
      groupSelectedShapes: s.groupSelectedShapes,
      ungroupSelectedShape: s.ungroupSelectedShape,
      mergeSelectedShapes: s.mergeSelectedShapes,
      setShapeFillColor: s.setShapeFillColor,
      setShapeStrokeColor: s.setShapeStrokeColor,
      isShapeEditPointsActive: s.isShapeEditPointsActive,
      setShapeEditPointsActive: s.setShapeEditPointsActive,
      toggleShapeEditPoints: s.toggleShapeEditPoints,
      showMessageBox: s.showMessageBox,
    }))
  );

  const [shapeGalleryMode, setShapeGalleryMode] = useState<'insert' | 'change'>('insert');
  const [inkToTextDraft, setInkToTextDraft] = useState('');
  const [inkToTextIds, setInkToTextIds] = useState<string[]>([]);

  // Custom Pen Creation Modal State
  const [isCustomPenModalOpen, setIsCustomPenModalOpen] = useState(false);
  const [customPenName, setCustomPenName] = useState('My Custom Pen');
  const [customPenTool, setCustomPenTool] = useState<DrawToolType>('pen');
  const [customPenColor, setCustomPenColor] = useState('#0078D4');
  const [customPenWidth, setCustomPenWidth] = useState(2);
  const [customPenEffect, setCustomPenEffect] = useState<'none' | 'galaxy' | 'rainbow' | 'gold'>('none');
  const [customPenOpacity, setCustomPenOpacity] = useState(1);

  const showShapeGallery = activeMenu === 'drawShapesGallery';
  const showEditShapeMenu = activeMenu === 'drawEditShape';
  const showEraserMenu = activeMenu === 'drawEraserMenu';
  const showAddPenMenu = activeMenu === 'drawAddPenMenu';
  const showInkToTextPopover = activeMenu === 'drawInkToText';
  const showQuickColorMenu = activeMenu === 'drawQuickColorMenu';
  const showQuickThicknessMenu = activeMenu === 'drawQuickThicknessMenu';
  const showShapeFillMenu = activeMenu === 'drawShapeFillMenu';
  const showShapeOutlineMenu = activeMenu === 'drawShapeOutlineMenu';
  const showMergeShapesMenu = activeMenu === 'drawMergeShapesMenu';

  const eng = TauriDocxService.getEngine();
  const activeIll = activeIllustrationId ? eng.getIllustration(activeIllustrationId) : undefined;
  const isCurrentGroup = Boolean(
    activeIll?.data?.isGroup ||
    activeIll?.data?.kind === 'group' ||
    (activeIll?.data?.kind === 'merged' && activeIll?.data?.sourceChildren)
  );

  const penColors = [
    '#000000',
    '#334155',
    '#64748B',
    '#94A3B8',
    '#FFFFFF',
    '#E81123',
    '#D83B01',
    '#EA580C',
    '#FFB900',
    '#FFF100',
    '#107C41',
    '#008272',
    '#0078D4',
    '#2563EB',
    '#002050',
    '#5C2D91',
    '#B4009E',
    '#E3008C',
  ];

  const penThicknesses = [0.25, 0.5, 1, 1.5, 2, 3.5, 5, 8, 12, 16];

  const getTargetInkStrokes = () => {
    if (selectedStrokeIds.length > 0) {
      const sel = new Set(selectedStrokeIds);
      const selected = drawnStrokes.filter((s) => sel.has(s.id));
      if (selected.length > 0) return selected;
    }
    const pageIdx = Math.max(0, currentPage - 1);
    const onPage = drawnStrokes.filter((s) => s.pageIndex === pageIdx);
    return onPage.length > 0 ? onPage : drawnStrokes;
  };

  const openInkToTextConverter = () => {
    const targetStrokes = getTargetInkStrokes();
    if (targetStrokes.length === 0) {
      showMessageBox({
        title: 'No Ink Strokes',
        message: 'Draw ink strokes on the page first (or select them with Lasso Select) to convert them to text.',
        type: 'info',
      });
      return;
    }
    const recognized = recognizeInkToText(targetStrokes);
    setInkToTextDraft(recognized);
    setInkToTextIds(targetStrokes.map((s) => s.id));
    if (activeMenu !== 'drawInkToText') {
      toggleMenu('drawInkToText');
    }
  };

  // Listen for Lasso floating toolbar "To Text" trigger
  useEffect(() => {
    const onOpenInkText = () => {
      const s = useDocumentStore.getState();
      const targetStrokes =
        s.selectedStrokeIds.length > 0
          ? s.drawnStrokes.filter((st) => s.selectedStrokeIds.includes(st.id))
          : s.drawnStrokes.filter((st) => st.pageIndex === Math.max(0, s.currentPage - 1));
      const finalStrokes = targetStrokes.length > 0 ? targetStrokes : s.drawnStrokes;
      if (finalStrokes.length === 0) return;
      setInkToTextDraft(recognizeInkToText(finalStrokes));
      setInkToTextIds(finalStrokes.map((st) => st.id));
      if (activeMenu !== 'drawInkToText') {
        toggleMenu('drawInkToText');
      }
    };
    window.addEventListener('open-ink-to-text', onOpenInkText);
    return () => window.removeEventListener('open-ink-to-text', onOpenInkText);
  }, [activeMenu, toggleMenu]);

  const handleConfirmInkToText = () => {
    const clean = inkToTextDraft.trim();
    if (clean) {
      const escaped = clean
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
      const html = `<p>${escaped}</p>`;
      if (onInsertHtml) {
        onInsertHtml(html);
      } else {
        TauriDocxService.insertHtml(html).then((updated) => {
          window.dispatchEvent(new CustomEvent('docx-pages-updated', { detail: { pages: updated } }));
        });
      }
      if (inkToTextIds.length > 0) {
        deleteDrawnStrokes(inkToTextIds);
      }
    }
    setInkToTextDraft('');
    setInkToTextIds([]);
    closeAllMenus();
  };

  const handleSelectShape = (shapeId: string) => {
    if (shapeGalleryMode === 'change' && activeIllustrationId) {
      const eng = TauriDocxService.getEngine();
      const activeIll = eng.getIllustration(activeIllustrationId);
      const nextShape = findShapeDefinition(shapeId);
      if (activeIll && activeIll.illustrationType === 'shape' && nextShape) {
        const updated = eng.updateIllustration(activeIll.id, {
          data: {
            ...(activeIll.data || {}),
            shapeId: nextShape.id,
            shapeName: nextShape.name,
            prst: nextShape.prst,
            category: nextShape.category,
            customPoints: undefined,
          },
        });
        window.dispatchEvent(new CustomEvent('docx-pages-updated', { detail: { pages: updated } }));
        setShapeGalleryMode('insert');
        closeAllMenus();
        return;
      }
    }

    if (onInsertShape) {
      onInsertShape(shapeId);
    } else {
      useDocumentStore.getState().setPendingShapeToDraw(shapeId);
    }
    setShapeGalleryMode('insert');
    closeAllMenus();
  };

  const handleEditPointsToggle = () => {
    closeAllMenus();
    const eng = TauriDocxService.getEngine();
    let targetShape = activeIllustrationId ? eng.getIllustration(activeIllustrationId) : undefined;
    if (!targetShape || targetShape.illustrationType !== 'shape') {
      const allShapes = eng.pages
        .flatMap((p) => p.items)
        .filter((it) => it.type === 'Illustration' && it.illustrationType === 'shape');
      const lastShape = allShapes[allShapes.length - 1];
      if (lastShape && lastShape.type === 'Illustration') {
        setActiveIllustrationId(lastShape.id);
        setShapeEditPointsActive(true);
        return;
      }
      showMessageBox({
        title: 'Select a Shape',
        message: 'Insert or select a shape on the page first to edit its control points.',
        type: 'info',
      });
      return;
    }
    toggleShapeEditPoints();
  };

  const currentPageIdx = Math.max(0, currentPage - 1);

  return (
    <div className="flex items-center h-full px-1 bg-transparent text-ribbon-text select-none overflow-visible font-sans text-xs">
      {/* ======================================================== */}
      {/* GROUP 1: INPUT MODE (Draw toggle)                        */}
      {/* ======================================================== */}
      <div className="flex flex-col items-center justify-between h-full px-2 border-r border-[#E1DFDD] dark:border-ribbon-border shrink-0">
        <div className="flex items-center h-[68px]">
          <button
            onClick={(e) => {
              e.stopPropagation();
              const next = !isDrawModeActive;
              setIsDrawModeActive(next);
              if (next && activeDrawTool === 'select') {
                const defaultPen = drawPens.find((p) => p.id === activeDrawPenId) || drawPens[0];
                if (defaultPen) selectDrawPen(defaultPen);
                else setActiveDrawTool('pen');
              }
            }}
            className={`flex flex-col items-center justify-center w-[52px] h-[60px] p-1 rounded transition cursor-pointer border ${
              isDrawModeActive
                ? 'bg-[#E5F1FB] dark:bg-ribbon-btn-active border-[#70B0E0] dark:border-blue-500 text-[#0078D4] dark:text-blue-300 shadow-xs'
                : 'hover:bg-slate-100 dark:hover:bg-ribbon-btn-hover border-transparent text-slate-700 dark:text-ribbon-text'
            }`}
            title="Draw (Toggle Drawing & Inking Mode)"
          >
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
              <path
                d="M 5 23 Q 11 17 17 22 Q 22 26 26 21"
                stroke="#E81123"
                strokeWidth="2.5"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M 19 3 L 25 9 L 11 23 L 5 23 L 5 17 Z"
                fill="var(--icon-sheet-fill, #FFFFFF)"
                stroke="#E81123"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <path d="M 17 5 L 23 11" stroke="#E81123" strokeWidth="1.5" />
              <polygon points="5,23 5,17 11,23" fill="#E81123" />
            </svg>
            <span className="text-[10.5px] font-medium leading-none mt-1">Draw</span>
          </button>
        </div>
        <span className="text-[10px] text-slate-400 dark:text-ribbon-text-muted font-normal mt-auto text-center pb-0.5">
          Input Mode
        </span>
      </div>

      {/* ======================================================== */}
      {/* GROUP 2: DRAWING TOOLS (Pens, Partial Eraser, Lasso)     */}
      {/* ======================================================== */}
      <div className="flex flex-col items-center justify-between h-full px-2 border-r border-[#E1DFDD] dark:border-ribbon-border shrink-0">
        <div className="flex items-center gap-1.5 h-[68px] py-0.5">
          {/* 1. Select Arrow cursor */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              setActiveDrawTool('select');
              closeAllMenus();
            }}
            className={`flex flex-col items-center justify-center w-[34px] h-[60px] px-1 rounded transition border cursor-pointer ${
              activeDrawTool === 'select'
                ? 'bg-[#E5F1FB] dark:bg-ribbon-btn-active border-[#70B0E0] dark:border-blue-500 text-[#0078D4] dark:text-blue-300 shadow-xs'
                : 'hover:bg-slate-100 dark:hover:bg-ribbon-btn-hover border-transparent text-slate-700 dark:text-ribbon-text'
            }`}
            title="Select Objects, Text or Exit Inking"
          >
            <svg width="22" height="32" viewBox="0 0 24 32" fill="none" className="drop-shadow-2xs">
              <polygon
                points="4,3 4,25 9,20 14,29 17,27 12,18 19,18"
                fill="var(--icon-sheet-fill, #FFFFFF)"
                stroke="var(--icon-sheet-stroke, #1E293B)"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          {/* 2. Lasso Select tool */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              setActiveDrawTool('lasso');
              closeAllMenus();
            }}
            className={`flex flex-col items-center justify-center w-[34px] h-[60px] px-1 rounded transition border cursor-pointer ${
              activeDrawTool === 'lasso'
                ? 'bg-[#E5F1FB] dark:bg-ribbon-btn-active border-[#70B0E0] dark:border-blue-500 text-[#0078D4] dark:text-blue-300 shadow-xs'
                : 'hover:bg-slate-100 dark:hover:bg-ribbon-btn-hover border-transparent text-slate-700 dark:text-ribbon-text'
            }`}
            title="Lasso Select (Draw loop around ink strokes to move, recolor, convert, or delete)"
          >
            <svg width="24" height="32" viewBox="0 0 28 32" fill="none">
              <path
                d="M 14 5 C 6 5 4 12 4 17 C 4 23 8 26 14 26 C 21 26 24 21 24 16 C 24 9 20 5 14 5 Z"
                stroke="var(--icon-sheet-stroke, #475569)"
                strokeWidth="1.8"
                strokeDasharray="3 3"
                fill="none"
              />
              <circle cx="21" cy="22" r="3" fill="var(--icon-circle-fill, #FFFFFF)" stroke="#0078D4" strokeWidth="1.8" />
              <path d="M 23 24 L 27 28" stroke="#0078D4" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>

          {/* 3. Eraser tool (Point/Partial Eraser & Stroke Eraser) */}
          <div className="relative">
            <button
              onClick={(e) => {
                e.stopPropagation();
                if (activeDrawTool !== 'eraser') {
                  setActiveDrawTool('eraser');
                  closeAllMenus();
                } else {
                  toggleMenu('drawEraserMenu');
                }
              }}
              className={`flex flex-col items-center justify-center w-[34px] h-[60px] px-1 rounded transition border cursor-pointer ${
                activeDrawTool === 'eraser'
                  ? 'bg-[#E5F1FB] dark:bg-ribbon-btn-active border-[#70B0E0] dark:border-blue-500 text-[#0078D4] dark:text-blue-300 shadow-xs'
                  : 'hover:bg-slate-100 dark:hover:bg-ribbon-btn-hover border-transparent text-slate-700 dark:text-ribbon-text'
              }`}
              title={`Eraser (${eraserMode === 'partial' ? 'Point Eraser - Erase Parts' : 'Stroke Eraser'}) — Click again for options`}
            >
              <svg width="20" height="38" viewBox="0 0 20 38" fill="none">
                <rect x="3" y="4" width="14" height="18" rx="2" fill="#CBD5E1" stroke="#64748B" strokeWidth="1.4" />
                <rect x="3" y="22" width="14" height="12" rx="2" fill="#F472B6" stroke="#DB2777" strokeWidth="1.4" />
                <line x1="3" y1="22" x2="17" y2="22" stroke="#64748B" strokeWidth="1.5" />
              </svg>
            </button>

            {showEraserMenu && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute top-full left-0 mt-1 bg-white dark:bg-surface-primary border border-slate-200 dark:border-surface-border rounded-md shadow-2xl py-1.5 z-50 min-w-[205px] text-xs text-slate-800 dark:text-surface-text animate-in fade-in duration-100"
              >
                <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400 dark:text-surface-text-muted px-3 block mb-1">
                  Eraser Mode
                </span>
                <button
                  onClick={() => {
                    setEraserMode('partial');
                    setActiveDrawTool('eraser');
                    closeAllMenus();
                  }}
                  className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-surface-hover flex items-center justify-between cursor-pointer"
                >
                  <div>
                    <span className="font-medium block">Point Eraser (Erase Parts)</span>
                    <span className="text-[10px] text-slate-400">Erase only touched sections</span>
                  </div>
                  {eraserMode === 'partial' && <Check className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />}
                </button>
                <button
                  onClick={() => {
                    setEraserMode('stroke');
                    setActiveDrawTool('eraser');
                    closeAllMenus();
                  }}
                  className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-surface-hover flex items-center justify-between cursor-pointer"
                >
                  <div>
                    <span className="font-medium block">Stroke Eraser</span>
                    <span className="text-[10px] text-slate-400">Erase whole stroke on touch</span>
                  </div>
                  {eraserMode === 'stroke' && <Check className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />}
                </button>

                <div className="border-t border-slate-100 dark:border-surface-border mt-1.5 pt-1.5 px-3">
                  <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400 dark:text-surface-text-muted block mb-1">
                    Eraser Size
                  </span>
                  <div className="flex items-center gap-1.5">
                    {[
                      { label: 'Small', size: 8 },
                      { label: 'Medium', size: 16 },
                      { label: 'Large', size: 28 },
                    ].map((opt) => (
                      <button
                        key={opt.size}
                        onClick={() => {
                          setEraserSize(opt.size);
                          setActiveDrawTool('eraser');
                        }}
                        className={`flex-1 py-1 rounded border text-[10px] font-medium cursor-pointer transition flex items-center justify-center gap-1 ${
                          eraserSize === opt.size
                            ? 'bg-blue-50 dark:bg-blue-950/50 border-blue-400 text-[#185ABD] dark:text-blue-300'
                            : 'border-slate-200 dark:border-surface-border hover:bg-slate-100 dark:hover:bg-surface-hover'
                        }`}
                      >
                        <Eraser className="w-2.5 h-2.5" />
                        <span>{opt.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="border-t border-slate-100 dark:border-surface-border mt-1.5 pt-1">
                  <button
                    onClick={() => {
                      clearDrawnStrokes(currentPageIdx);
                      closeAllMenus();
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-red-50 dark:hover:bg-red-950/40 text-red-600 dark:text-red-400 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Erase All Ink on Page</span>
                  </button>
                  <button
                    onClick={() => {
                      clearDrawnStrokes();
                      closeAllMenus();
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-red-50 dark:hover:bg-red-950/40 text-red-600 dark:text-red-400 flex items-center gap-1.5 cursor-pointer text-[11px]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Erase All Ink in Document</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Pens Rack */}
          {drawPens.map((pen) => {
            const isSelected =
              isDrawModeActive &&
              activeDrawTool !== 'select' &&
              activeDrawTool !== 'lasso' &&
              activeDrawTool !== 'eraser' &&
              activeDrawPenId === pen.id;
            const penMenuKey = `penSettings:${pen.id}`;
            const isPenMenuOpen = activeMenu === penMenuKey;
            const isBuiltin = BUILTIN_PEN_IDS.has(pen.id);
            const currentEffect = pen.effect || (pen.id === activeDrawPenId ? penEffect : 'none');
            const currentWidth = pen.width ?? (pen.id === activeDrawPenId ? penWidth : 2);
            const currentColor = pen.color || (pen.id === activeDrawPenId ? penColor : '#000000');
            const currentOpacity = pen.opacity ?? (pen.id === activeDrawPenId ? penOpacity : 1);

            return (
              <div key={pen.id} className="relative group">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (isSelected) {
                      toggleMenu(penMenuKey);
                    } else {
                      selectDrawPen(pen);
                      closeAllMenus();
                    }
                  }}
                  className={`flex flex-col items-center justify-between w-[32px] h-[60px] py-1 rounded transition border cursor-pointer relative ${
                    isSelected
                      ? 'bg-[#E5F1FB] dark:bg-ribbon-btn-active border-[#70B0E0] dark:border-blue-500 shadow-xs scale-105 -translate-y-0.5'
                      : 'hover:bg-slate-100 dark:hover:bg-ribbon-btn-hover border-transparent opacity-85 hover:opacity-100'
                  }`}
                  title={`${pen.name} (${currentWidth}mm) — Click to select, click again to change color, thickness & features`}
                >
                  <div className="flex-1 flex items-center justify-center">
                    {pen.tool === 'highlighter' ? (
                      <svg width="18" height="42" viewBox="0 0 18 42" fill="none">
                        <rect x="2" y="2" width="14" height="24" rx="2" fill={currentColor} stroke="#CA8A04" strokeWidth="1.2" />
                        <rect x="5" y="26" width="8" height="5" fill="#475569" />
                        <polygon points="5,31 13,31 9,40" fill={currentColor} stroke="#CA8A04" strokeWidth="1" />
                      </svg>
                    ) : pen.tool === 'pencil' ? (
                      <svg width="14" height="42" viewBox="0 0 14 42" fill="none">
                        <rect x="2" y="2" width="10" height="24" fill="#FBBF24" stroke="#D97706" strokeWidth="1" />
                        <polygon points="2,26 12,26 7,37" fill="#FDE68A" stroke="#D97706" strokeWidth="1" />
                        <polygon points="5,33 9,33 7,39" fill={currentColor || '#334155'} />
                      </svg>
                    ) : pen.tool === 'galaxy_pen' || currentEffect === 'galaxy' ? (
                      <svg width="16" height="42" viewBox="0 0 16 42" fill="none">
                        <defs>
                          <linearGradient id={`galaxyGrad-${pen.id}`} x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0%" stopColor="#4F46E5" />
                            <stop offset="35%" stopColor="#9333EA" />
                            <stop offset="70%" stopColor="#EC4899" />
                            <stop offset="100%" stopColor="#06B6D4" />
                          </linearGradient>
                        </defs>
                        <rect x="2" y="2" width="12" height="26" rx="2" fill={`url(#galaxyGrad-${pen.id})`} stroke="#6366F1" strokeWidth="1.2" />
                        <polygon points="3,28 13,28 8,39" fill="#FFFFFF" stroke="#6366F1" strokeWidth="1" />
                        <circle cx="8" cy="38" r="1.5" fill="#06B6D4" />
                      </svg>
                    ) : currentEffect === 'rainbow' ? (
                      <svg width="16" height="42" viewBox="0 0 16 42" fill="none">
                        <defs>
                          <linearGradient id={`rainbowGrad-${pen.id}`} x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0%" stopColor="#EF4444" />
                            <stop offset="33%" stopColor="#10B981" />
                            <stop offset="66%" stopColor="#3B82F6" />
                            <stop offset="100%" stopColor="#8B5CF6" />
                          </linearGradient>
                        </defs>
                        <rect x="2" y="2" width="12" height="26" rx="2" fill={`url(#rainbowGrad-${pen.id})`} stroke="#10B981" strokeWidth="1.2" />
                        <polygon points="3,28 13,28 8,39" fill="#FFFFFF" stroke="#10B981" strokeWidth="1" />
                        <circle cx="8" cy="38" r="1.5" fill="#3B82F6" />
                      </svg>
                    ) : currentEffect === 'gold' ? (
                      <svg width="16" height="42" viewBox="0 0 16 42" fill="none">
                        <defs>
                          <linearGradient id={`goldGrad-${pen.id}`} x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0%" stopColor="#B45309" />
                            <stop offset="50%" stopColor="#FBBF24" />
                            <stop offset="100%" stopColor="#D97706" />
                          </linearGradient>
                        </defs>
                        <rect x="2" y="2" width="12" height="26" rx="2" fill={`url(#goldGrad-${pen.id})`} stroke="#D97706" strokeWidth="1.2" />
                        <polygon points="3,28 13,28 8,39" fill="#FEF3C7" stroke="#D97706" strokeWidth="1" />
                        <circle cx="8" cy="38" r="1.5" fill="#F59E0B" />
                      </svg>
                    ) : pen.tool === 'action_pen' ? (
                      <svg width="16" height="42" viewBox="0 0 16 42" fill="none">
                        <rect x="2" y="2" width="12" height="26" rx="2" fill={currentColor} stroke="#005A9E" strokeWidth="1.2" />
                        <polygon points="3,28 13,28 8,39" fill="#1E293B" stroke="#005A9E" strokeWidth="1" />
                        <circle cx="8" cy="38" r="1.5" fill={currentColor} />
                        <Sparkles className="w-2.5 h-2.5 text-amber-300 absolute -top-1 -right-1" />
                      </svg>
                    ) : (
                      <svg width="16" height="42" viewBox="0 0 16 42" fill="none">
                        <rect x="2" y="2" width="12" height="26" rx="2" fill={currentColor} stroke="#64748B" strokeWidth="1.2" />
                        <polygon points="3,28 13,28 8,39" fill="#E2E8F0" stroke="#64748B" strokeWidth="1" />
                        <circle cx="8" cy="38" r="1.5" fill={currentColor} />
                      </svg>
                    )}
                  </div>
                  {isSelected && (
                    <ChevronDown className="w-2.5 h-2.5 text-blue-600 dark:text-blue-400 -mb-0.5" />
                  )}
                </button>

                {/* Pen Settings Popover (Stroke Size, Colors, Opacity, Shaders) */}
                {isPenMenuOpen && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="absolute top-full left-1/2 -translate-x-1/2 mt-1 bg-white dark:bg-surface-primary border border-slate-200 dark:border-surface-border rounded-lg shadow-2xl p-3 z-50 w-64 text-xs font-sans text-slate-800 dark:text-surface-text animate-in fade-in duration-100"
                  >
                    <div className="font-semibold text-slate-800 dark:text-surface-text mb-2 flex items-center justify-between">
                      <span className="truncate pr-1">{pen.name}</span>
                      <span className="text-[11px] bg-slate-100 dark:bg-surface-secondary px-1.5 py-0.5 rounded text-slate-600 dark:text-surface-text-muted font-mono shrink-0">
                        {currentWidth}mm
                      </span>
                    </div>

                    {/* Thickness Section */}
                    <div className="mb-3">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[10px] uppercase font-semibold text-slate-400 dark:text-surface-text-muted">
                          Stroke Thickness
                        </span>
                        <span className="text-[10px] text-slate-500 font-mono">{currentWidth} mm</span>
                      </div>
                      {/* Presets */}
                      <div className="flex items-center justify-between bg-slate-50 dark:bg-surface-secondary p-1 rounded border border-slate-200 dark:border-surface-border mb-1.5">
                        {[0.5, 1, 2, 3.5, 6, 12].map((th) => (
                          <button
                            key={th}
                            onClick={() => updateDrawPen(pen.id, { width: th })}
                            className={`flex flex-col items-center justify-center p-1 rounded hover:bg-white dark:hover:bg-surface-hover transition cursor-pointer ${
                              currentWidth === th
                                ? 'bg-white dark:bg-surface-active shadow-xs border border-blue-400 dark:border-blue-500'
                                : ''
                            }`}
                            title={`${th}mm`}
                          >
                            <div
                              className="rounded-full bg-slate-800 dark:bg-slate-200"
                              style={{
                                width: `${Math.min(18, Math.max(3, th * 2))}px`,
                                height: `${Math.min(18, Math.max(3, th * 2))}px`,
                              }}
                            />
                          </button>
                        ))}
                      </div>
                      {/* Continuous Slider */}
                      <div className="flex items-center gap-2">
                        <input
                          type="range"
                          min="0.25"
                          max="20"
                          step="0.25"
                          value={currentWidth}
                          onChange={(e) => updateDrawPen(pen.id, { width: parseFloat(e.target.value) })}
                          className="w-full h-1 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-600"
                        />
                      </div>
                    </div>

                    {/* Color Section */}
                    <div className="mb-3">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[10px] uppercase font-semibold text-slate-400 dark:text-surface-text-muted">
                          Color Palette
                        </span>
                        <div className="flex items-center gap-1">
                          <label className="text-[10px] text-blue-600 dark:text-blue-400 cursor-pointer hover:underline flex items-center gap-0.5">
                            <Palette className="w-3 h-3" />
                            <span>More Colors</span>
                            <input
                              type="color"
                              value={currentColor.startsWith('#') && currentColor.length === 7 ? currentColor : '#0078D4'}
                              onChange={(e) => updateDrawPen(pen.id, { color: e.target.value, effect: 'none' })}
                              className="opacity-0 w-0 h-0 absolute pointer-events-none"
                            />
                          </label>
                        </div>
                      </div>
                      <div className="grid grid-cols-6 gap-1.5">
                        {penColors.map((c) => (
                          <button
                            key={c}
                            onClick={() => updateDrawPen(pen.id, { color: c, effect: 'none' })}
                            className={`w-6 h-6 rounded-full border transition flex items-center justify-center cursor-pointer ${
                              currentColor.toLowerCase() === c.toLowerCase() && currentEffect === 'none'
                                ? 'ring-2 ring-blue-500 ring-offset-1 dark:ring-offset-[#252526] scale-110'
                                : 'hover:scale-105'
                            }`}
                            style={{ backgroundColor: c, borderColor: c === '#FFFFFF' ? '#CBD5E1' : c }}
                            title={c}
                          >
                            {currentColor.toLowerCase() === c.toLowerCase() && currentEffect === 'none' && (
                              <Check className={`w-3 h-3 ${c === '#FFFFFF' || c === '#FFF100' || c === '#FFB900' ? 'text-black' : 'text-white'}`} />
                            )}
                          </button>
                        ))}
                      </div>
                      <CustomColorsSection
                        currentColor={currentColor.startsWith('#') ? currentColor : '#0078D4'}
                        onSelectColor={(c) => updateDrawPen(pen.id, { color: c, effect: 'none' })}
                        editorTitle="Custom Pen Color"
                        swatchClassName="w-6 h-6"
                        roundSwatches
                      />
                    </div>

                    {/* Opacity Slider */}
                    <div className="mb-2.5">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[10px] uppercase font-semibold text-slate-400 dark:text-surface-text-muted">
                          Opacity
                        </span>
                        <span className="text-[10px] text-slate-500 font-mono">
                          {Math.round(currentOpacity * 100)}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min="0.1"
                        max="1"
                        step="0.05"
                        value={currentOpacity}
                        onChange={(e) => updateDrawPen(pen.id, { opacity: parseFloat(e.target.value) })}
                        className="w-full h-1 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-600"
                      />
                    </div>

                    {/* Special Shader Effects */}
                    <div className="pt-2 border-t border-slate-100 dark:border-surface-border">
                      <span className="text-[10px] uppercase font-semibold text-slate-400 dark:text-surface-text-muted block mb-1">
                        Special Effects
                      </span>
                      <div className="grid grid-cols-4 gap-1">
                        <button
                          onClick={() => updateDrawPen(pen.id, { effect: 'none' })}
                          className={`py-1 rounded text-[10px] cursor-pointer text-center border ${
                            currentEffect === 'none'
                              ? 'bg-blue-50 dark:bg-blue-900/40 border-blue-400 text-blue-700 dark:text-blue-300 font-medium'
                              : 'border-slate-200 dark:border-surface-border hover:bg-slate-50 dark:hover:bg-surface-hover text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          Solid
                        </button>
                        <button
                          onClick={() => updateDrawPen(pen.id, { effect: 'galaxy' })}
                          className={`py-1 rounded text-[10px] bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white font-medium cursor-pointer text-center ${
                            currentEffect === 'galaxy' ? 'ring-2 ring-purple-400 ring-offset-1 dark:ring-offset-[#252526]' : 'opacity-85 hover:opacity-100'
                          }`}
                        >
                          Galaxy
                        </button>
                        <button
                          onClick={() => updateDrawPen(pen.id, { effect: 'rainbow' })}
                          className={`py-1 rounded text-[10px] bg-gradient-to-r from-red-500 via-emerald-500 to-blue-500 text-white font-medium cursor-pointer text-center ${
                            currentEffect === 'rainbow' ? 'ring-2 ring-emerald-400 ring-offset-1 dark:ring-offset-[#252526]' : 'opacity-85 hover:opacity-100'
                          }`}
                        >
                          Rainbow
                        </button>
                        <button
                          onClick={() => updateDrawPen(pen.id, { effect: 'gold' })}
                          className={`py-1 rounded text-[10px] bg-gradient-to-r from-amber-600 via-yellow-400 to-amber-600 text-black font-semibold cursor-pointer text-center ${
                            currentEffect === 'gold' ? 'ring-2 ring-amber-400 ring-offset-1 dark:ring-offset-[#252526]' : 'opacity-85 hover:opacity-100'
                          }`}
                        >
                          Gold
                        </button>
                      </div>
                    </div>

                    {/* Live Preview Box */}
                    <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-surface-border">
                      <span className="text-[10px] uppercase font-semibold text-slate-400 dark:text-surface-text-muted block mb-1">
                        Stroke Preview
                      </span>
                      <div className="h-7 w-full bg-slate-50 dark:bg-surface-secondary rounded border border-slate-200 dark:border-surface-border flex items-center justify-center px-2 overflow-hidden">
                        <svg className="w-full h-full" viewBox="0 0 200 24">
                          <path
                            d="M 10 12 Q 55 3, 100 12 T 190 12"
                            fill="none"
                            stroke={
                              currentEffect === 'galaxy'
                                ? 'url(#galaxyGrad-preview)'
                                : currentEffect === 'rainbow'
                                ? 'url(#rainbowGrad-preview)'
                                : currentEffect === 'gold'
                                ? 'url(#goldGrad-preview)'
                                : currentColor
                            }
                            strokeWidth={currentWidth}
                            strokeLinecap="round"
                            opacity={currentOpacity}
                          />
                          <defs>
                            <linearGradient id="galaxyGrad-preview" x1="0" y1="0" x2="1" y2="0">
                              <stop offset="0%" stopColor="#4F46E5" />
                              <stop offset="35%" stopColor="#9333EA" />
                              <stop offset="70%" stopColor="#EC4899" />
                              <stop offset="100%" stopColor="#06B6D4" />
                            </linearGradient>
                            <linearGradient id="rainbowGrad-preview" x1="0" y1="0" x2="1" y2="0">
                              <stop offset="0%" stopColor="#EF4444" />
                              <stop offset="33%" stopColor="#10B981" />
                              <stop offset="66%" stopColor="#3B82F6" />
                              <stop offset="100%" stopColor="#8B5CF6" />
                            </linearGradient>
                            <linearGradient id="goldGrad-preview" x1="0" y1="0" x2="1" y2="0">
                              <stop offset="0%" stopColor="#B45309" />
                              <stop offset="50%" stopColor="#FBBF24" />
                              <stop offset="100%" stopColor="#D97706" />
                            </linearGradient>
                          </defs>
                        </svg>
                      </div>
                    </div>

                    {!isBuiltin && (
                      <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-surface-border">
                        <button
                          onClick={() => {
                            removeDrawPen(pen.id);
                            closeAllMenus();
                          }}
                          className="w-full text-left px-2 py-1 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded flex items-center gap-1.5 cursor-pointer text-[11px]"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Remove Custom Pen</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {/* Add Pen Button (+) with Presets & Custom Pen Builder */}
          <div className="relative">
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleMenu('drawAddPenMenu');
              }}
              className={`flex items-center justify-center w-7 h-7 rounded-full transition border border-dashed cursor-pointer ml-0.5 ${
                showAddPenMenu
                  ? 'bg-[#E5F1FB] dark:bg-ribbon-btn-active border-[#70B0E0] dark:border-blue-500 text-[#0078D4] dark:text-blue-300'
                  : 'hover:bg-slate-100 dark:hover:bg-ribbon-btn-hover text-slate-500 dark:text-ribbon-text-muted hover:text-slate-800 dark:hover:text-ribbon-text border-slate-300 dark:border-slate-600'
              }`}
              title="Add Pen (Choose preset or build custom pen with colors, widths & effects)"
            >
              <Plus className="w-4 h-4" />
            </button>

            {showAddPenMenu && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute top-full left-0 mt-1 bg-white dark:bg-surface-primary border border-slate-200 dark:border-surface-border rounded-md shadow-2xl py-1 z-50 min-w-[180px] text-xs text-slate-800 dark:text-surface-text animate-in fade-in duration-100"
              >
                <div className="px-3 py-1 font-semibold text-[10px] uppercase tracking-wider text-slate-400 dark:text-surface-text-muted">
                  Quick Add
                </div>
                <button
                  onClick={() => {
                    addDrawPen({
                      id: `pen-${Date.now()}`,
                      name: 'Blue Pen',
                      tool: 'pen',
                      color: '#0078D4',
                      width: 2,
                      effect: 'none',
                      opacity: 1,
                    });
                    closeAllMenus();
                  }}
                  className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-surface-hover flex items-center gap-2 cursor-pointer"
                >
                  <div className="w-2.5 h-2.5 rounded-full bg-blue-600" />
                  <span>Blue Ballpoint Pen</span>
                </button>
                <button
                  onClick={() => {
                    addDrawPen({
                      id: `pencil-${Date.now()}`,
                      name: 'Pencil',
                      tool: 'pencil',
                      color: '#5A626A',
                      width: 1.5,
                      effect: 'none',
                      opacity: 0.85,
                    });
                    closeAllMenus();
                  }}
                  className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-surface-hover flex items-center gap-2 cursor-pointer"
                >
                  <div className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                  <span>Pencil</span>
                </button>
                <button
                  onClick={() => {
                    addDrawPen({
                      id: `highlighter-${Date.now()}`,
                      name: 'Highlighter',
                      tool: 'highlighter',
                      color: '#22C55E',
                      width: 12,
                      effect: 'none',
                      opacity: 0.45,
                    });
                    closeAllMenus();
                  }}
                  className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-surface-hover flex items-center gap-2 cursor-pointer"
                >
                  <div className="w-2.5 h-2.5 rounded-full bg-green-500" />
                  <span>Green Highlighter</span>
                </button>
                <button
                  onClick={() => {
                    addDrawPen({
                      id: `galaxy-${Date.now()}`,
                      name: 'Galaxy Sparkle Pen',
                      tool: 'galaxy_pen',
                      color: '#9333EA',
                      width: 3,
                      effect: 'galaxy',
                      opacity: 1,
                    });
                    closeAllMenus();
                  }}
                  className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-surface-hover flex items-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-3 h-3 text-purple-500" />
                  <span>Galaxy Sparkle Pen</span>
                </button>
                <button
                  onClick={() => {
                    addDrawPen({
                      id: `gold-${Date.now()}`,
                      name: 'Gold Foil Pen',
                      tool: 'pen',
                      color: '#D97706',
                      width: 2.5,
                      effect: 'gold',
                      opacity: 1,
                    });
                    closeAllMenus();
                  }}
                  className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-surface-hover flex items-center gap-2 cursor-pointer"
                >
                  <div className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                  <span>Gold Foil Pen</span>
                </button>

                <div className="border-t border-slate-100 dark:border-surface-border my-1" />

                <button
                  onClick={() => {
                    closeAllMenus();
                    setIsCustomPenModalOpen(true);
                  }}
                  className="w-full text-left px-3 py-2 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-blue-600 dark:text-blue-400 font-medium flex items-center gap-2 cursor-pointer"
                >
                  <Sliders className="w-3.5 h-3.5" />
                  <span>Create Custom Pen...</span>
                </button>
              </div>
            )}
          </div>

          {/* Quick Stroke Color & Thickness ribbon buttons */}
          <div className="flex items-center gap-1 border-l border-slate-200 dark:border-slate-700 pl-1.5 ml-1">
            {/* Quick Color Picker Button */}
            <div className="relative">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleMenu('drawQuickColorMenu');
                }}
                className={`flex flex-col items-center justify-center w-[30px] h-[58px] p-0.5 rounded transition border cursor-pointer ${
                  showQuickColorMenu
                    ? 'bg-[#E5F1FB] dark:bg-ribbon-btn-active border-[#70B0E0] dark:border-blue-500'
                    : 'hover:bg-slate-100 dark:hover:bg-ribbon-btn-hover border-transparent'
                }`}
                title="Stroke Color — Change color for currently selected pen"
              >
                <Palette className="w-4 h-4 text-slate-700 dark:text-slate-200" />
                <div
                  className="w-4 h-1.5 rounded-xs mt-1 border border-black/20"
                  style={{
                    background:
                      penEffect === 'galaxy'
                        ? 'linear-gradient(90deg, #4F46E5, #9333EA, #EC4899)'
                        : penEffect === 'rainbow'
                        ? 'linear-gradient(90deg, #EF4444, #10B981, #3B82F6)'
                        : penEffect === 'gold'
                        ? 'linear-gradient(90deg, #B45309, #FBBF24, #D97706)'
                        : penColor,
                  }}
                />
                <ChevronDown className="w-2 h-2 text-slate-400 mt-0.5" />
              </button>

              {showQuickColorMenu && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="absolute top-full left-0 mt-1 bg-white dark:bg-surface-primary border border-slate-200 dark:border-surface-border rounded-lg shadow-2xl p-2.5 z-50 w-56 text-xs font-sans text-slate-800 dark:text-surface-text animate-in fade-in duration-100"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] uppercase font-semibold text-slate-400 dark:text-surface-text-muted">
                      Pen Color
                    </span>
                    <label className="text-[10px] text-blue-600 dark:text-blue-400 cursor-pointer hover:underline flex items-center gap-0.5">
                      <Palette className="w-3 h-3" />
                      <span>Custom</span>
                      <input
                        type="color"
                        value={penColor.startsWith('#') && penColor.length === 7 ? penColor : '#0078D4'}
                        onChange={(e) => {
                          setPenColor(e.target.value);
                          setPenEffect('none');
                        }}
                        className="opacity-0 w-0 h-0 absolute pointer-events-none"
                      />
                    </label>
                  </div>
                  <div className="grid grid-cols-6 gap-1.5 mb-2">
                    {penColors.map((c) => (
                      <button
                        key={c}
                        onClick={() => {
                          setPenColor(c);
                          setPenEffect('none');
                          closeAllMenus();
                        }}
                        className={`w-6 h-6 rounded-full border transition flex items-center justify-center cursor-pointer ${
                          penColor.toLowerCase() === c.toLowerCase() && penEffect === 'none'
                            ? 'ring-2 ring-blue-500 ring-offset-1 dark:ring-offset-[#252526] scale-110'
                            : 'hover:scale-105'
                        }`}
                        style={{ backgroundColor: c, borderColor: c === '#FFFFFF' ? '#CBD5E1' : c }}
                      >
                        {penColor.toLowerCase() === c.toLowerCase() && penEffect === 'none' && (
                          <Check className={`w-3 h-3 ${c === '#FFFFFF' || c === '#FFF100' || c === '#FFB900' ? 'text-black' : 'text-white'}`} />
                        )}
                      </button>
                    ))}
                  </div>
                  <CustomColorsSection
                    currentColor={penColor.startsWith('#') ? penColor : '#0078D4'}
                    onSelectColor={(c) => {
                      setPenColor(c);
                      setPenEffect('none');
                      closeAllMenus();
                    }}
                    onBeforeOpenEditor={closeAllMenus}
                    editorTitle="Custom Pen Color"
                    swatchClassName="w-6 h-6"
                    roundSwatches
                    className="mb-2"
                  />
                  <div className="border-t border-slate-100 dark:border-surface-border pt-1.5 flex items-center justify-between gap-1">
                    <span className="text-[10px] text-slate-400 dark:text-surface-text-muted">Shader</span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => {
                          setPenEffect('none');
                          closeAllMenus();
                        }}
                        className={`px-1.5 py-0.5 rounded text-[10px] cursor-pointer ${
                          penEffect === 'none' ? 'bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 font-medium' : 'hover:bg-slate-100'
                        }`}
                      >
                        Solid
                      </button>
                      <button
                        onClick={() => {
                          setPenEffect('galaxy');
                          closeAllMenus();
                        }}
                        className="px-1.5 py-0.5 rounded text-[10px] bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white font-medium cursor-pointer"
                      >
                        Galaxy
                      </button>
                      <button
                        onClick={() => {
                          setPenEffect('rainbow');
                          closeAllMenus();
                        }}
                        className="px-1.5 py-0.5 rounded text-[10px] bg-gradient-to-r from-red-500 via-emerald-500 to-blue-500 text-white font-medium cursor-pointer"
                      >
                        Rainbow
                      </button>
                      <button
                        onClick={() => {
                          setPenEffect('gold');
                          closeAllMenus();
                        }}
                        className="px-1.5 py-0.5 rounded text-[10px] bg-gradient-to-r from-amber-600 via-yellow-400 to-amber-600 text-black font-semibold cursor-pointer"
                      >
                        Gold
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Quick Thickness Button */}
            <div className="relative">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleMenu('drawQuickThicknessMenu');
                }}
                className={`flex flex-col items-center justify-center w-[30px] h-[58px] p-0.5 rounded transition border cursor-pointer ${
                  showQuickThicknessMenu
                    ? 'bg-[#E5F1FB] dark:bg-ribbon-btn-active border-[#70B0E0] dark:border-blue-500'
                    : 'hover:bg-slate-100 dark:hover:bg-ribbon-btn-hover border-transparent'
                }`}
                title="Stroke Thickness — Change width for currently selected pen"
              >
                <div className="flex flex-col items-center justify-center gap-1 w-4 h-4">
                  <div className="w-3.5 h-[1px] bg-slate-700 dark:text-slate-200" />
                  <div className="w-3.5 h-[2px] bg-slate-700 dark:text-slate-200" />
                  <div className="w-3.5 h-[3.5px] bg-slate-700 dark:text-slate-200" />
                </div>
                <span className="text-[9px] font-mono leading-none mt-1">{penWidth}mm</span>
                <ChevronDown className="w-2 h-2 text-slate-400 mt-0.5" />
              </button>

              {showQuickThicknessMenu && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="absolute top-full left-0 mt-1 bg-white dark:bg-surface-primary border border-slate-200 dark:border-surface-border rounded-lg shadow-2xl p-2.5 z-50 w-52 text-xs font-sans text-slate-800 dark:text-surface-text animate-in fade-in duration-100"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] uppercase font-semibold text-slate-400 dark:text-surface-text-muted">
                      Stroke Thickness
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono">{penWidth} mm</span>
                  </div>
                  <div className="space-y-1 mb-2">
                    {[0.5, 1, 1.5, 2, 3.5, 6, 12].map((th) => (
                      <button
                        key={th}
                        onClick={() => {
                          setPenWidth(th);
                          closeAllMenus();
                        }}
                        className={`w-full px-2 py-1 rounded flex items-center justify-between hover:bg-slate-100 dark:hover:bg-surface-hover cursor-pointer ${
                          penWidth === th ? 'bg-blue-50 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 font-semibold' : ''
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <div
                            className="bg-slate-800 dark:bg-slate-200 rounded-full"
                            style={{
                              width: `${Math.min(24, Math.max(3, th * 2))}px`,
                              height: `${Math.min(10, Math.max(2, th))}px`,
                            }}
                          />
                          <span>{th} mm</span>
                        </div>
                        {penWidth === th && <Check className="w-3 h-3 text-blue-600 dark:text-blue-400" />}
                      </button>
                    ))}
                  </div>
                  <div className="pt-1.5 border-t border-slate-100 dark:border-surface-border">
                    <input
                      type="range"
                      min="0.25"
                      max="20"
                      step="0.25"
                      value={penWidth}
                      onChange={(e) => setPenWidth(parseFloat(e.target.value))}
                      className="w-full h-1 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-600"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
        <span className="text-[10px] text-slate-400 dark:text-ribbon-text-muted font-normal mt-auto text-center pb-0.5">
          Drawing Tools
        </span>
      </div>

      {/* ======================================================== */}
      {/* GROUP 3: STENCILS (Ruler)                                */}
      {/* ======================================================== */}
      <div className="flex flex-col items-center justify-between h-full px-2 border-r border-[#E1DFDD] dark:border-ribbon-border shrink-0">
        <div className="flex items-center h-[68px]">
          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleStencilRuler();
            }}
            className={`flex flex-col items-center justify-center w-[48px] h-[60px] p-1 rounded transition cursor-pointer border ${
              isRulerActive
                ? 'bg-[#E5F1FB] dark:bg-ribbon-btn-active border-[#70B0E0] dark:border-blue-500 text-[#0078D4] dark:text-blue-300 shadow-xs'
                : 'hover:bg-slate-100 dark:hover:bg-ribbon-btn-hover border-transparent text-slate-700 dark:text-ribbon-text'
            }`}
            title="Ruler (Draw straight lines and rotate via wheel or handle)"
          >
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
              <rect
                x="4"
                y="11"
                width="22"
                height="8"
                rx="1"
                transform="rotate(-45 4 11)"
                fill="var(--icon-sheet-fill, #FFFFFF)"
                stroke="var(--icon-sheet-stroke, #475569)"
                strokeWidth="1.5"
              />
              <line x1="7" y1="12" x2="9" y2="10" stroke="var(--icon-sheet-stroke, #475569)" strokeWidth="1.2" />
              <line x1="10" y1="9" x2="13" y2="6" stroke="var(--icon-sheet-stroke, #475569)" strokeWidth="1.2" />
              <line x1="14" y1="6" x2="16" y2="4" stroke="var(--icon-sheet-stroke, #475569)" strokeWidth="1.2" />
              <line x1="17" y1="3" x2="20" y2="1" stroke="var(--icon-sheet-stroke, #475569)" strokeWidth="1.2" />
            </svg>
            <span className="text-[10.5px] font-medium leading-none mt-1">Ruler</span>
          </button>
        </div>
        <span className="text-[10px] text-slate-400 dark:text-ribbon-text-muted font-normal mt-auto text-center pb-0.5">
          Stencils
        </span>
      </div>

      {/* ======================================================== */}
      {/* GROUP 4: CONVERT (Ink to Text, Ink to Shape, Canvas)     */}
      {/* ======================================================== */}
      <div className="flex flex-col items-center justify-between h-full px-2 border-r border-[#E1DFDD] dark:border-ribbon-border shrink-0">
        <div className="flex items-center gap-1 h-[68px] py-0.5">
          {/* Ink to Text */}
          <div className="relative">
            <button
              onClick={(e) => {
                e.stopPropagation();
                openInkToTextConverter();
              }}
              className={`flex flex-col items-center justify-center w-[46px] h-[60px] p-1 rounded transition cursor-pointer border ${
                showInkToTextPopover
                  ? 'bg-[#E5F1FB] dark:bg-ribbon-btn-active border-[#70B0E0] dark:border-blue-500 text-[#0078D4] dark:text-blue-300 shadow-xs'
                  : 'hover:bg-slate-100 dark:hover:bg-ribbon-btn-hover border-transparent text-slate-700 dark:text-ribbon-text'
              }`}
              title="Ink to Text (Convert handwritten strokes into editable document text)"
            >
              <div className="relative flex items-center justify-center w-7 h-7">
                <span className="font-serif font-bold text-base text-slate-800 dark:text-slate-100">A</span>
                <svg className="absolute -bottom-1 -right-1 w-4 h-4" viewBox="0 0 16 16" fill="none">
                  <path d="M 2 12 Q 8 6 14 12" stroke="#E81123" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </div>
              <span className="text-[10px] leading-tight text-center mt-0.5">Ink to<br />Text</span>
            </button>

            {showInkToTextPopover && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute top-full left-0 mt-1 bg-white dark:bg-surface-primary border border-slate-200 dark:border-surface-border rounded-lg shadow-2xl p-3 z-50 w-64 text-xs text-slate-800 dark:text-surface-text animate-in fade-in duration-100"
              >
                <div className="font-semibold mb-1.5 flex items-center justify-between">
                  <span>Convert Ink to Text</span>
                  <span className="text-[10px] text-slate-400">{inkToTextIds.length} strokes</span>
                </div>
                <input
                  type="text"
                  value={inkToTextDraft}
                  onChange={(e) => setInkToTextDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleConfirmInkToText();
                  }}
                  autoFocus
                  placeholder="Edit recognized text..."
                  className="w-full bg-surface-primary border border-slate-300 dark:border-surface-border rounded px-2.5 py-1.5 text-xs outline-none focus:border-blue-500 mb-2.5"
                />
                <div className="flex items-center justify-end gap-1.5">
                  <button
                    onClick={() => closeAllMenus()}
                    className="px-2.5 py-1 rounded border border-slate-200 dark:border-surface-border hover:bg-slate-100 dark:hover:bg-surface-hover cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleConfirmInkToText}
                    className="px-3 py-1 rounded bg-[#185ABD] hover:bg-[#104A9E] text-white font-semibold cursor-pointer"
                  >
                    Insert Text
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Ink to Shape */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              // If strokes are currently selected via Lasso, convert them right away
              if (selectedStrokeIds.length > 0) {
                const sel = new Set(selectedStrokeIds);
                const selected = drawnStrokes.filter((s) => sel.has(s.id));
                const bounds = getStrokesBounds(selected);
                if (selected.length > 0 && bounds) {
                  const rec = recognizeGeometricShape(selected.flatMap((s) => s.points));
                  const firstColor = selected[0]?.color || '#0078D4';
                  insertShape(rec?.shapeId || 'rect', {
                    x: Math.round(bounds.x),
                    y: Math.round(bounds.y),
                    width: Math.max(48, Math.round(bounds.width)),
                    height: Math.max(32, Math.round(bounds.height)),
                    stroke: firstColor,
                    fill: 'none',
                    wrapMode: 'in_front',
                  });
                  deleteDrawnStrokes(selected.map((s) => s.id));
                  closeAllMenus();
                  return;
                }
              }
              setInkToShapeEnabled(!inkToShapeEnabled);
              closeAllMenus();
            }}
            className={`flex flex-col items-center justify-center w-[46px] h-[60px] p-1 rounded transition cursor-pointer border ${
              inkToShapeEnabled
                ? 'bg-[#E5F1FB] dark:bg-ribbon-btn-active border-[#70B0E0] dark:border-blue-500 text-[#0078D4] dark:text-blue-300 shadow-xs'
                : 'hover:bg-slate-100 dark:hover:bg-ribbon-btn-hover border-transparent text-slate-700 dark:text-ribbon-text'
            }`}
            title="Ink to Shape (Auto-convert hand-drawn shapes, or convert selected lasso ink)"
          >
            <div className="flex items-center justify-center w-7 h-7 relative">
              <Circle className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <span className="text-[10px] leading-tight text-center mt-0.5">Ink to<br />Shape</span>
          </button>

          {/* Drawing Canvas */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              closeAllMenus();
              if (onOpenDrawingModal) onOpenDrawingModal();
            }}
            className="flex flex-col items-center justify-center w-[50px] h-[60px] p-1 rounded hover:bg-slate-100 dark:hover:bg-ribbon-btn-hover border border-transparent transition cursor-pointer text-slate-700 dark:text-ribbon-text"
            title="Insert Drawing Canvas (wpc:wpc / w:drawing)"
          >
            <div className="flex items-center justify-center w-7 h-7 border-2 border-dashed border-blue-600 dark:border-blue-400 rounded bg-blue-50/50 dark:bg-blue-950/40">
              <Square className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            </div>
            <span className="text-[10px] leading-tight text-center mt-0.5">Drawing<br />Canvas</span>
          </button>
        </div>
        <span className="text-[10px] text-slate-400 dark:text-ribbon-text-muted font-normal mt-auto text-center pb-0.5">
          Convert
        </span>
      </div>

      {/* ======================================================== */}
      {/* GROUP 5: INSERT SHAPES (Insert Shape Button, Edit Shape, Text Box) */}
      {/* ======================================================== */}
      <div className="flex flex-col items-center justify-between h-full px-2 border-r border-[#E1DFDD] dark:border-ribbon-border shrink-0 relative">
        <div className="flex items-center gap-1.5 h-[68px] py-0.5">
          {/* Insert Shape Button with Dropdown Shapes Gallery */}
          <div className="relative">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShapeGalleryMode('insert');
                toggleMenu('drawShapesGallery');
              }}
              className={`flex flex-col items-center justify-center min-w-[54px] h-[58px] p-1 rounded border transition cursor-pointer select-none ${
                showShapeGallery && shapeGalleryMode === 'insert'
                  ? 'bg-[#E5F1FB] dark:bg-ribbon-btn-active border-[#70B0E0] dark:border-blue-500 text-[#0078D4] dark:text-blue-300 shadow-xs'
                  : 'hover:bg-slate-100 dark:hover:bg-ribbon-btn-hover border-transparent text-slate-700 dark:text-ribbon-text'
              }`}
              title="Insert Shape (Choose from lines, rectangles, basic shapes, callouts, and more)"
            >
              <div className="flex items-center justify-center w-7 h-7 relative">
                <ShapesIllustrationIcon className="w-6 h-6" />
              </div>
              <div className="flex items-center gap-0.5 mt-0.5">
                <span className="text-[10px] leading-tight text-center">Insert Shape</span>
                <ChevronDown className="w-2.5 h-2.5 text-slate-500 dark:text-slate-400" />
              </div>
            </button>

            {/* Absolute Mega Dropdown Shapes Gallery — Parity with reference screenshot */}
            {showShapeGallery && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute top-full left-0 mt-1 bg-white dark:bg-surface-primary border border-slate-300 dark:border-surface-border rounded-lg shadow-2xl p-2.5 z-50 w-[370px] max-h-[500px] overflow-y-auto font-sans text-slate-800 dark:text-surface-text animate-in fade-in duration-100"
              >
                {shapeGalleryMode === 'change' && (
                  <div className="mb-2 px-2 py-1 rounded bg-blue-50 dark:bg-blue-950/50 text-[#185ABD] dark:text-blue-300 text-[11px] font-semibold">
                    Change Selected Shape — pick a new geometry:
                  </div>
                )}

                <div className="space-y-2">
                  {SHAPE_CATEGORIES_ORDER.map((cat) => {
                    const categoryShapes = SHAPE_DEFINITIONS.filter((s) => s.category === cat);
                    if (categoryShapes.length === 0) return null;
                    return (
                      <div key={cat}>
                        <div className="text-[11px] font-normal text-slate-700 dark:text-slate-300 px-1 py-0.5 mb-0.5 select-none">
                          {SHAPE_CATEGORY_TITLES[cat]}
                        </div>
                        <div className="grid grid-cols-14 gap-0.5 px-0.5">
                          {categoryShapes.map((shape) => (
                            <button
                              key={shape.id}
                              onClick={() => handleSelectShape(shape.id)}
                              className="w-[22px] h-[22px] p-0.5 rounded-xs border border-transparent hover:border-slate-400 dark:hover:border-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700/60 transition-colors flex items-center justify-center cursor-pointer text-slate-800 dark:text-slate-200"
                              title={`${shape.name} (${shape.prst})`}
                            >
                              <svg viewBox={shape.viewBox} className="w-4 h-4 overflow-visible">
                                <path
                                  d={shape.generateSvgPath(24, 24)}
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth={shape.isLineOnly ? 1.4 : 1.15}
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                                {shape.renderInnerContent && (
                                  <g
                                    dangerouslySetInnerHTML={{
                                      __html: shape.renderInnerContent(24, 24, 'none', 'currentColor', 1.0),
                                    }}
                                  />
                                )}
                              </svg>
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-col justify-between h-[58px] py-0.5">
            {/* Edit Shape Dropdown Button */}
            <div className="relative">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleMenu('drawEditShape');
                }}
                className={`flex items-center gap-1 px-2 py-1 rounded border transition cursor-pointer text-[11px] ${
                  showEditShapeMenu || isShapeEditPointsActive
                    ? 'bg-[#E5F1FB] dark:bg-ribbon-btn-active border-[#70B0E0] dark:border-blue-500 text-[#0078D4] dark:text-blue-300'
                    : 'hover:bg-slate-100 dark:hover:bg-ribbon-btn-hover text-slate-700 dark:text-ribbon-text border-transparent'
                }`}
                title="Edit Shape (Change shape geometry or drag Edit Points)"
              >
                <Shapes className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                <span>Edit Shape</span>
                <ChevronDown className="w-2.5 h-2.5 text-slate-400 dark:text-ribbon-text-muted" />
              </button>

              {showEditShapeMenu && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="absolute top-full right-0 mt-1 bg-white dark:bg-surface-primary border border-slate-200 dark:border-surface-border rounded-md shadow-2xl py-1 z-50 min-w-[170px] text-xs text-slate-800 dark:text-surface-text animate-in fade-in duration-100"
                >
                  <button
                    onClick={() => {
                      setShapeGalleryMode('change');
                      toggleMenu('drawShapesGallery');
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-surface-hover flex items-center justify-between cursor-pointer"
                  >
                    <span>Change Shape...</span>
                  </button>
                  <button
                    onClick={() => handleEditPointsToggle()}
                    className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-surface-hover flex items-center justify-between cursor-pointer"
                  >
                    <span>Edit Points</span>
                    {isShapeEditPointsActive && <Check className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />}
                  </button>
                </div>
              )}
            </div>

            {/* Draw Text Box Button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                closeAllMenus();
                if (onInsertTextBox) {
                  onInsertTextBox();
                } else {
                  handleSelectShape('text_box');
                }
              }}
              className="flex items-center gap-1 px-2 py-1 rounded hover:bg-slate-100 dark:hover:bg-ribbon-btn-hover text-slate-700 dark:text-ribbon-text border border-transparent transition cursor-pointer text-[11px]"
              title="Draw Text Box (wps:txbx)"
            >
              <div className="flex items-center justify-center w-3.5 h-3.5 border border-slate-600 dark:border-slate-300 rounded-xs">
                <span className="text-[9px] font-serif font-bold text-slate-800 dark:text-slate-100 leading-none">A</span>
              </div>
              <span>Draw Text Box</span>
            </button>
          </div>
        </div>
        <span className="text-[10px] text-slate-400 dark:text-ribbon-text-muted font-normal mt-auto text-center pb-0.5">
          Insert Shapes
        </span>
      </div>

      {/* ======================================================== */}
      {/* GROUP 6: SHAPE FORMAT (Shape Fill, Outline, Merge, Group) */}
      {/* ======================================================== */}
      <div className="flex flex-col items-center justify-between h-full px-2 border-r border-[#E1DFDD] dark:border-ribbon-border shrink-0 relative">
        <div className="flex items-center gap-1.5 h-[68px] py-0.5">
          {/* Shape Fill Button with Palette Dropdown */}
          <div className="relative">
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleMenu('drawShapeFillMenu');
              }}
              className={`flex flex-col items-center justify-center min-w-[50px] h-[58px] p-1 rounded border transition cursor-pointer select-none ${
                showShapeFillMenu
                  ? 'bg-[#E5F1FB] dark:bg-ribbon-btn-active border-[#70B0E0] dark:border-blue-500 text-[#0078D4] dark:text-blue-300 shadow-xs'
                  : 'hover:bg-slate-100 dark:hover:bg-ribbon-btn-hover border-transparent text-slate-700 dark:text-ribbon-text'
              }`}
              title="Shape Fill (Fill selected shape with solid color, or outline only)"
            >
              <div className="flex flex-col items-center justify-center w-7 h-7 relative">
                <PaintBucket className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                <span
                  className="w-5 h-1 rounded-full mt-0.5 border border-slate-300 dark:border-slate-600"
                  style={{ backgroundColor: activeIll?.data?.fill && activeIll.data.fill !== 'none' ? activeIll.data.fill : 'transparent' }}
                />
              </div>
              <div className="flex items-center gap-0.5 mt-0.5">
                <span className="text-[10px] leading-tight text-center">Shape Fill</span>
                <ChevronDown className="w-2.5 h-2.5 text-slate-500 dark:text-slate-400" />
              </div>
            </button>

            {showShapeFillMenu && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute top-full left-0 mt-1 bg-white dark:bg-surface-primary border border-slate-300 dark:border-surface-border rounded-lg shadow-2xl p-2.5 z-50 w-52 font-sans text-slate-800 dark:text-surface-text animate-in fade-in duration-100"
              >
                <button
                  onClick={() => {
                    setShapeFillColor('none');
                    closeAllMenus();
                  }}
                  className="w-full text-left px-2 py-1 mb-2 rounded hover:bg-slate-100 dark:hover:bg-surface-hover flex items-center justify-between text-xs"
                >
                  <span className="font-medium">No Fill (Outline only)</span>
                  {(!activeIll?.data?.fill || activeIll?.data?.fill === 'none') && <Check className="w-3.5 h-3.5 text-blue-600" />}
                </button>

                <div className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1 px-1">
                  Standard Colors
                </div>
                <div className="grid grid-cols-5 gap-1 mb-2.5 px-1">
                  {['#FFFFFF', '#000000', '#4472C4', '#ED7D31', '#A5A5A5', '#FFC000', '#5B9BD5', '#70AD47', '#C00000', '#7030A0'].map((c) => (
                    <button
                      key={c}
                      onClick={() => {
                        setShapeFillColor(c);
                        closeAllMenus();
                      }}
                      className="w-7 h-7 rounded border border-slate-300 dark:border-slate-600 hover:scale-110 transition cursor-pointer"
                      style={{ backgroundColor: c }}
                      title={c}
                    />
                  ))}
                </div>

                <div className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1 px-1">
                  Theme Palette
                </div>
                <div className="grid grid-cols-5 gap-1 mb-2 px-1">
                  {['#F2F2F2', '#D9E1F2', '#FCE4D6', '#FFF2CC', '#E2EFDA', '#D9D9D9', '#B4C6E7', '#F8CBAD', '#FFE699', '#C6E0B4'].map((c) => (
                    <button
                      key={c}
                      onClick={() => {
                        setShapeFillColor(c);
                        closeAllMenus();
                      }}
                      className="w-7 h-7 rounded border border-slate-300 dark:border-slate-600 hover:scale-110 transition cursor-pointer"
                      style={{ backgroundColor: c }}
                      title={c}
                    />
                  ))}
                </div>

                <CustomColorsSection
                  currentColor={activeIll?.data?.fill && activeIll.data.fill !== 'none' ? activeIll.data.fill : '#4472C4'}
                  onSelectColor={(c) => {
                    setShapeFillColor(c);
                    closeAllMenus();
                  }}
                  onBeforeOpenEditor={closeAllMenus}
                  editorTitle="Custom Shape Fill Color"
                  swatchClassName="w-7 h-7"
                  className="px-1"
                />
              </div>
            )}
          </div>

          {/* Shape Outline Button with Palette Dropdown */}
          <div className="relative">
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleMenu('drawShapeOutlineMenu');
              }}
              className={`flex flex-col items-center justify-center min-w-[50px] h-[58px] p-1 rounded border transition cursor-pointer select-none ${
                showShapeOutlineMenu
                  ? 'bg-[#E5F1FB] dark:bg-ribbon-btn-active border-[#70B0E0] dark:border-blue-500 text-[#0078D4] dark:text-blue-300 shadow-xs'
                  : 'hover:bg-slate-100 dark:hover:bg-ribbon-btn-hover border-transparent text-slate-700 dark:text-ribbon-text'
              }`}
              title="Shape Outline (Outline color & stroke weight)"
            >
              <div className="flex flex-col items-center justify-center w-7 h-7 relative">
                <Square className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                <span
                  className="w-5 h-1 rounded-full mt-0.5 border border-slate-300 dark:border-slate-600"
                  style={{ backgroundColor: activeIll?.data?.stroke || '#0078D4' }}
                />
              </div>
              <div className="flex items-center gap-0.5 mt-0.5">
                <span className="text-[10px] leading-tight text-center">Outline</span>
                <ChevronDown className="w-2.5 h-2.5 text-slate-500 dark:text-slate-400" />
              </div>
            </button>

            {showShapeOutlineMenu && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute top-full left-0 mt-1 bg-white dark:bg-surface-primary border border-slate-300 dark:border-surface-border rounded-lg shadow-2xl p-2.5 z-50 w-52 font-sans text-slate-800 dark:text-surface-text animate-in fade-in duration-100"
              >
                <button
                  onClick={() => {
                    setShapeStrokeColor('none');
                    closeAllMenus();
                  }}
                  className="w-full text-left px-2 py-1 mb-2 rounded hover:bg-slate-100 dark:hover:bg-surface-hover flex items-center justify-between text-xs"
                >
                  <span className="font-medium">No Outline</span>
                  {activeIll?.data?.stroke === 'none' && <Check className="w-3.5 h-3.5 text-blue-600" />}
                </button>

                <div className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1 px-1">
                  Outline Colors
                </div>
                <div className="grid grid-cols-5 gap-1 mb-2.5 px-1">
                  {['#000000', '#4472C4', '#ED7D31', '#A5A5A5', '#FFC000', '#5B9BD5', '#70AD47', '#C00000', '#7030A0', '#FFFFFF'].map((c) => (
                    <button
                      key={c}
                      onClick={() => {
                        setShapeStrokeColor(c);
                        closeAllMenus();
                      }}
                      className="w-7 h-7 rounded border border-slate-300 dark:border-slate-600 hover:scale-110 transition cursor-pointer"
                      style={{ backgroundColor: c }}
                      title={c}
                    />
                  ))}
                </div>

                <CustomColorsSection
                  currentColor={activeIll?.data?.stroke && activeIll.data.stroke !== 'none' ? activeIll.data.stroke : '#0078D4'}
                  onSelectColor={(c) => {
                    setShapeStrokeColor(c);
                    closeAllMenus();
                  }}
                  onBeforeOpenEditor={closeAllMenus}
                  editorTitle="Custom Shape Outline Color"
                  swatchClassName="w-7 h-7"
                  className="px-1 mb-2"
                />

                <div className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1 px-1">
                  Stroke Weight
                </div>
                <div className="flex flex-col gap-0.5 px-1 mb-1">
                  {[0.5, 1, 1.5, 2, 3, 4.5, 6].map((w) => (
                    <button
                      key={w}
                      onClick={() => {
                        setShapeStrokeColor(activeIll?.data?.stroke || '#0078D4', w);
                        closeAllMenus();
                      }}
                      className="flex items-center justify-between px-2 py-1 rounded hover:bg-slate-100 dark:hover:bg-surface-hover text-xs cursor-pointer"
                    >
                      <span>{w} pt</span>
                      <div
                        className="bg-slate-700 dark:bg-slate-300 rounded-full"
                        style={{ width: 60, height: Math.max(1, Math.min(6, w)) }}
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Merge Shapes Dropdown */}
          <div className="relative">
            <button
              onClick={(e) => {
                e.stopPropagation();
                if (selectedIllustrationIds.length < 2) {
                  showMessageBox({
                    title: 'Merge Shapes',
                    message: 'Please select 2 or more shapes (Hold Shift or Ctrl and click each shape) to merge them.',
                    type: 'info',
                  });
                  return;
                }
                toggleMenu('drawMergeShapesMenu');
              }}
              className={`flex flex-col items-center justify-center min-w-[50px] h-[58px] p-1 rounded border transition cursor-pointer select-none ${
                showMergeShapesMenu
                  ? 'bg-[#E5F1FB] dark:bg-ribbon-btn-active border-[#70B0E0] dark:border-blue-500 text-[#0078D4] dark:text-blue-300 shadow-xs'
                  : selectedIllustrationIds.length >= 2
                  ? 'hover:bg-slate-100 dark:hover:bg-ribbon-btn-hover border-transparent text-blue-600 dark:text-blue-400'
                  : 'hover:bg-slate-50 dark:hover:bg-ribbon-btn-hover border-transparent text-slate-400 dark:text-slate-500 opacity-60'
              }`}
              title={
                selectedIllustrationIds.length >= 2
                  ? `Merge ${selectedIllustrationIds.length} selected shapes`
                  : 'Merge Shapes (Select 2 or more shapes to combine geometry)'
              }
            >
              <div className="flex items-center justify-center w-7 h-7 relative">
                <Combine className="w-5 h-5" />
              </div>
              <div className="flex items-center gap-0.5 mt-0.5">
                <span className="text-[10px] leading-tight text-center">Merge</span>
                <ChevronDown className="w-2.5 h-2.5" />
              </div>
            </button>

            {showMergeShapesMenu && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute top-full left-0 mt-1 bg-white dark:bg-surface-primary border border-slate-300 dark:border-surface-border rounded-lg shadow-2xl py-1 z-50 min-w-[200px] text-xs text-slate-800 dark:text-surface-text animate-in fade-in duration-100"
              >
                <button
                  onClick={() => {
                    mergeSelectedShapes('union');
                    closeAllMenus();
                  }}
                  className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-surface-hover flex flex-col cursor-pointer"
                >
                  <span className="font-semibold text-slate-800 dark:text-slate-200">Union</span>
                  <span className="text-[10px] text-slate-400">Merge into one unified shape</span>
                </button>
                <button
                  onClick={() => {
                    mergeSelectedShapes('combine');
                    closeAllMenus();
                  }}
                  className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-surface-hover flex flex-col cursor-pointer"
                >
                  <span className="font-semibold text-slate-800 dark:text-slate-200">Combine</span>
                  <span className="text-[10px] text-slate-400">Exclude overlapping regions</span>
                </button>
                <button
                  onClick={() => {
                    mergeSelectedShapes('intersect');
                    closeAllMenus();
                  }}
                  className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-surface-hover flex flex-col cursor-pointer"
                >
                  <span className="font-semibold text-slate-800 dark:text-slate-200">Intersect</span>
                  <span className="text-[10px] text-slate-400">Retain only overlapping area</span>
                </button>
              </div>
            )}
          </div>

          {/* Group / Ungroup Button */}
          <div>
            {isCurrentGroup ? (
              <button
                onClick={() => {
                  ungroupSelectedShape(activeIllustrationId || undefined);
                  closeAllMenus();
                }}
                className="flex flex-col items-center justify-center min-w-[50px] h-[58px] p-1 rounded hover:bg-amber-50 dark:hover:bg-amber-950/40 border border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-400 transition cursor-pointer select-none"
                title="Ungroup into individual shapes"
              >
                <div className="flex items-center justify-center w-7 h-7 relative">
                  <Split className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                </div>
                <span className="text-[10px] leading-tight text-center mt-0.5">Ungroup</span>
              </button>
            ) : (
              <button
                onClick={() => {
                  if (selectedIllustrationIds.length < 2) {
                    showMessageBox({
                      title: 'Group Shapes',
                      message: 'Please select 2 or more shapes (Hold Shift or Ctrl and click each shape) to group them.',
                      type: 'info',
                    });
                    return;
                  }
                  groupSelectedShapes();
                  closeAllMenus();
                }}
                className={`flex flex-col items-center justify-center min-w-[50px] h-[58px] p-1 rounded border transition cursor-pointer select-none ${
                  selectedIllustrationIds.length >= 2
                    ? 'hover:bg-blue-50 dark:hover:bg-blue-950/40 border-blue-400 dark:border-blue-600 text-blue-600 dark:text-blue-400'
                    : 'hover:bg-slate-50 dark:hover:bg-ribbon-btn-hover border-transparent text-slate-400 dark:text-slate-500 opacity-60'
                }`}
                title={
                  selectedIllustrationIds.length >= 2
                    ? `Group ${selectedIllustrationIds.length} shapes together`
                    : 'Group Shapes (Select 2 or more shapes to group together)'
                }
              >
                <div className="flex items-center justify-center w-7 h-7 relative">
                  <Layers className="w-5 h-5" />
                </div>
                <span className="text-[10px] leading-tight text-center mt-0.5">Group</span>
              </button>
            )}
          </div>
        </div>
        <span className="text-[10px] text-slate-400 dark:text-ribbon-text-muted font-normal mt-auto text-center pb-0.5">
          Shape Format
        </span>
      </div>

      {/* ======================================================== */}
      {/* MODAL: CREATE CUSTOM PEN                                 */}
      {/* ======================================================== */}
      {isCustomPenModalOpen && (
        <div
          onClick={(e) => {
            e.stopPropagation();
            setIsCustomPenModalOpen(false);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-xs select-none p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-surface-primary border border-slate-300 dark:border-surface-border rounded-xl shadow-2xl w-full max-w-md overflow-hidden text-slate-800 dark:text-surface-text animate-in zoom-in-95 duration-150"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-surface-border bg-slate-50 dark:bg-surface-secondary">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-md bg-blue-600 flex items-center justify-center text-white">
                  <PenTool className="w-3.5 h-3.5" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold leading-tight">Create Custom Pen</h3>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400">
                    Design a pen with personalized stroke, color & shader effects
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsCustomPenModalOpen(false)}
                className="p-1 rounded-md hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-4 space-y-3.5 max-h-[75vh] overflow-y-auto">
              {/* Nib / Tool Type */}
              <div>
                <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 block mb-1.5 uppercase tracking-wide">
                  Pen Style
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { id: 'pen', label: 'Ballpoint', desc: 'Solid ink' },
                    { id: 'pencil', label: 'Pencil', desc: 'Soft sketch' },
                    { id: 'highlighter', label: 'Highlighter', desc: 'Translucent' },
                    { id: 'action_pen', label: 'Calligraphy', desc: 'Precision' },
                  ].map((toolOpt) => (
                    <button
                      key={toolOpt.id}
                      onClick={() => {
                        setCustomPenTool(toolOpt.id as DrawToolType);
                        if (toolOpt.id === 'highlighter') {
                          setCustomPenOpacity(0.45);
                          setCustomPenWidth(12);
                        } else if (toolOpt.id === 'pencil') {
                          setCustomPenOpacity(0.85);
                          setCustomPenWidth(1.5);
                        } else {
                          setCustomPenOpacity(1);
                          setCustomPenWidth(2);
                        }
                      }}
                      className={`p-2 rounded-lg border text-left cursor-pointer transition flex flex-col justify-between ${
                        customPenTool === toolOpt.id
                          ? 'border-blue-500 bg-blue-50/70 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 ring-1 ring-blue-500'
                          : 'border-slate-200 dark:border-surface-border hover:bg-slate-50 dark:hover:bg-surface-hover'
                      }`}
                    >
                      <span className="text-xs font-semibold block">{toolOpt.label}</span>
                      <span className="text-[10px] text-slate-400 block mt-0.5">{toolOpt.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Pen Name */}
              <div>
                <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 block mb-1 uppercase tracking-wide">
                  Pen Name
                </label>
                <input
                  type="text"
                  value={customPenName}
                  onChange={(e) => setCustomPenName(e.target.value)}
                  placeholder="e.g. Royal Navy Pen, Golden Star..."
                  className="w-full px-3 py-1.5 text-xs rounded-md border border-slate-300 dark:border-surface-border bg-white dark:bg-surface-secondary outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>

              {/* Stroke Size / Thickness */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wide">
                    Stroke Thickness
                  </label>
                  <span className="text-xs font-mono font-semibold text-blue-600 dark:text-blue-400">
                    {customPenWidth} mm
                  </span>
                </div>
                {/* Presets */}
                <div className="flex items-center justify-between bg-slate-50 dark:bg-surface-secondary p-1.5 rounded-lg border border-slate-200 dark:border-surface-border mb-2">
                  {[0.5, 1, 1.5, 2, 3.5, 5, 8, 12, 16].map((th) => (
                    <button
                      key={th}
                      onClick={() => setCustomPenWidth(th)}
                      className={`flex flex-col items-center justify-center p-1 rounded-md transition cursor-pointer ${
                        customPenWidth === th
                          ? 'bg-white dark:bg-surface-active shadow-xs border border-blue-400 text-blue-600 dark:text-blue-300 font-semibold'
                          : 'hover:bg-white/60 dark:hover:bg-surface-hover text-slate-600 dark:text-slate-300'
                      }`}
                      title={`${th}mm`}
                    >
                      <div
                        className="rounded-full bg-slate-800 dark:bg-slate-200 mb-0.5"
                        style={{
                          width: `${Math.min(16, Math.max(3, th * 1.5))}px`,
                          height: `${Math.min(16, Math.max(3, th * 1.5))}px`,
                        }}
                      />
                      <span className="text-[9px] font-mono leading-none">{th}</span>
                    </button>
                  ))}
                </div>
                <input
                  type="range"
                  min="0.25"
                  max="20"
                  step="0.25"
                  value={customPenWidth}
                  onChange={(e) => setCustomPenWidth(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
              </div>

              {/* Color Selection */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wide">
                    Pen Color
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="color"
                      value={customPenColor.startsWith('#') && customPenColor.length === 7 ? customPenColor : '#0078D4'}
                      onChange={(e) => {
                        setCustomPenColor(e.target.value);
                        setCustomPenEffect('none');
                      }}
                      className="w-5 h-5 rounded border border-slate-300 cursor-pointer"
                    />
                    <input
                      type="text"
                      value={customPenColor}
                      onChange={(e) => {
                        setCustomPenColor(e.target.value);
                        setCustomPenEffect('none');
                      }}
                      className="w-16 px-1.5 py-0.5 text-[10px] font-mono rounded border border-slate-300 dark:border-surface-border bg-white dark:bg-surface-secondary"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-9 gap-1.5">
                  {penColors.map((c) => (
                    <button
                      key={c}
                      onClick={() => {
                        setCustomPenColor(c);
                        setCustomPenEffect('none');
                      }}
                      className={`w-6 h-6 rounded-full border transition flex items-center justify-center cursor-pointer ${
                        customPenColor.toLowerCase() === c.toLowerCase() && customPenEffect === 'none'
                          ? 'ring-2 ring-blue-500 ring-offset-1 dark:ring-offset-[#252526] scale-110'
                          : 'hover:scale-105'
                      }`}
                      style={{ backgroundColor: c, borderColor: c === '#FFFFFF' ? '#CBD5E1' : c }}
                      title={c}
                    >
                      {customPenColor.toLowerCase() === c.toLowerCase() && customPenEffect === 'none' && (
                        <Check className={`w-3 h-3 ${c === '#FFFFFF' || c === '#FFF100' || c === '#FFB900' ? 'text-black' : 'text-white'}`} />
                      )}
                    </button>
                  ))}
                </div>
                <CustomColorsSection
                  currentColor={customPenColor}
                  onSelectColor={(c) => {
                    setCustomPenColor(c);
                    setCustomPenEffect('none');
                  }}
                  editorTitle="Custom Pen Color"
                  swatchClassName="w-6 h-6"
                  roundSwatches
                />
              </div>

              {/* Opacity Slider */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wide">
                    Opacity
                  </label>
                  <span className="text-xs font-mono font-semibold text-slate-600 dark:text-slate-300">
                    {Math.round(customPenOpacity * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="1"
                  step="0.05"
                  value={customPenOpacity}
                  onChange={(e) => setCustomPenOpacity(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
              </div>

              {/* Shader Effect */}
              <div>
                <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 block mb-1.5 uppercase tracking-wide">
                  Special Effect
                </label>
                <div className="grid grid-cols-4 gap-2">
                  <button
                    onClick={() => setCustomPenEffect('none')}
                    className={`py-1.5 rounded-lg border text-xs font-medium cursor-pointer transition ${
                      customPenEffect === 'none'
                        ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-500 text-blue-700 dark:text-blue-300 ring-1 ring-blue-500'
                        : 'border-slate-200 dark:border-surface-border hover:bg-slate-50 dark:hover:bg-surface-hover'
                    }`}
                  >
                    Solid Color
                  </button>
                  <button
                    onClick={() => setCustomPenEffect('galaxy')}
                    className={`py-1.5 rounded-lg text-xs font-medium cursor-pointer transition bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white ${
                      customPenEffect === 'galaxy' ? 'ring-2 ring-purple-400 ring-offset-1 dark:ring-offset-[#252526] scale-102' : 'opacity-85 hover:opacity-100'
                    }`}
                  >
                    Galaxy
                  </button>
                  <button
                    onClick={() => setCustomPenEffect('rainbow')}
                    className={`py-1.5 rounded-lg text-xs font-medium cursor-pointer transition bg-gradient-to-r from-red-500 via-emerald-500 to-blue-500 text-white ${
                      customPenEffect === 'rainbow' ? 'ring-2 ring-emerald-400 ring-offset-1 dark:ring-offset-[#252526] scale-102' : 'opacity-85 hover:opacity-100'
                    }`}
                  >
                    Rainbow
                  </button>
                  <button
                    onClick={() => setCustomPenEffect('gold')}
                    className={`py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition bg-gradient-to-r from-amber-600 via-yellow-400 to-amber-600 text-black ${
                      customPenEffect === 'gold' ? 'ring-2 ring-amber-400 ring-offset-1 dark:ring-offset-[#252526] scale-102' : 'opacity-85 hover:opacity-100'
                    }`}
                  >
                    Gold Foil
                  </button>
                </div>
              </div>

              {/* Live Preview Card */}
              <div>
                <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 block mb-1.5 uppercase tracking-wide">
                  Live Preview
                </label>
                <div className="h-16 w-full rounded-lg border border-slate-200 dark:border-surface-border bg-slate-50 dark:bg-surface-secondary flex items-center justify-between px-6 overflow-hidden">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-12 flex items-center justify-center">
                      <svg width="18" height="42" viewBox="0 0 18 42" fill="none">
                        <rect
                          x="2"
                          y="2"
                          width="14"
                          height="24"
                          rx="2"
                          fill={
                            customPenEffect === 'galaxy'
                              ? '#9333EA'
                              : customPenEffect === 'rainbow'
                              ? '#10B981'
                              : customPenEffect === 'gold'
                              ? '#F59E0B'
                              : customPenColor
                          }
                          stroke="#64748B"
                          strokeWidth="1.2"
                        />
                        <polygon points="3,26 15,26 9,39" fill="#E2E8F0" stroke="#64748B" strokeWidth="1" />
                        <circle
                          cx="9"
                          cy="38"
                          r="1.8"
                          fill={
                            customPenEffect === 'galaxy'
                              ? '#06B6D4'
                              : customPenEffect === 'rainbow'
                              ? '#EF4444'
                              : customPenEffect === 'gold'
                              ? '#D97706'
                              : customPenColor
                          }
                        />
                      </svg>
                    </div>
                    <div>
                      <div className="text-xs font-semibold">{customPenName || 'Custom Pen'}</div>
                      <div className="text-[10px] text-slate-400">
                        {customPenTool.toUpperCase()} • {customPenWidth}mm • {Math.round(customPenOpacity * 100)}%
                        {customPenEffect !== 'none' && ` • ${customPenEffect.toUpperCase()}`}
                      </div>
                    </div>
                  </div>

                  <div className="w-48 h-12 flex items-center justify-center">
                    <svg className="w-full h-full" viewBox="0 0 180 32">
                      <defs>
                        <linearGradient id="modalGalaxyGrad" x1="0" y1="0" x2="1" y2="0">
                          <stop offset="0%" stopColor="#4F46E5" />
                          <stop offset="35%" stopColor="#9333EA" />
                          <stop offset="70%" stopColor="#EC4899" />
                          <stop offset="100%" stopColor="#06B6D4" />
                        </linearGradient>
                        <linearGradient id="modalRainbowGrad" x1="0" y1="0" x2="1" y2="0">
                          <stop offset="0%" stopColor="#EF4444" />
                          <stop offset="33%" stopColor="#10B981" />
                          <stop offset="66%" stopColor="#3B82F6" />
                          <stop offset="100%" stopColor="#8B5CF6" />
                        </linearGradient>
                        <linearGradient id="modalGoldGrad" x1="0" y1="0" x2="1" y2="0">
                          <stop offset="0%" stopColor="#B45309" />
                          <stop offset="50%" stopColor="#FBBF24" />
                          <stop offset="100%" stopColor="#D97706" />
                        </linearGradient>
                      </defs>
                      <path
                        d="M 10 16 Q 50 2, 90 16 T 170 16"
                        fill="none"
                        stroke={
                          customPenEffect === 'galaxy'
                            ? 'url(#modalGalaxyGrad)'
                            : customPenEffect === 'rainbow'
                            ? 'url(#modalRainbowGrad)'
                            : customPenEffect === 'gold'
                            ? 'url(#modalGoldGrad)'
                            : customPenColor
                        }
                        strokeWidth={customPenWidth}
                        strokeLinecap="round"
                        opacity={customPenOpacity}
                      />
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-end gap-2 px-4 py-3 border-t border-slate-200 dark:border-surface-border bg-slate-50 dark:bg-surface-secondary">
              <button
                onClick={() => setIsCustomPenModalOpen(false)}
                className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-surface-border hover:bg-slate-100 dark:hover:bg-surface-hover text-xs font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  const newPenId = `custom-pen-${Date.now()}`;
                  addDrawPen({
                    id: newPenId,
                    name: customPenName.trim() || 'Custom Pen',
                    tool: customPenTool,
                    color: customPenColor,
                    width: customPenWidth,
                    effect: customPenEffect,
                    opacity: customPenOpacity,
                  });
                  setIsCustomPenModalOpen(false);
                }}
                className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs cursor-pointer flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Pen to Rack</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
