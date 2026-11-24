import React, { useState, useEffect } from 'react';
import { X, Trash2 } from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';
import { PageBordersRibbonIcon } from '../icons';
import { TauriDocxService } from '../../services/tauriDocxService';
import { BorderOptionsModal } from './pageborder/BorderOptionsModal';
import { PageBorderTab } from './pageborder/PageBorderTab';
import { ShadingTab } from './pageborder/ShadingTab';

export const PageBorderDialog: React.FC = () => {
  const {
    metadata,
    isPageBorderDialogOpen,
    setPageBorderDialogOpen,
    setPageBorder,
  } = useDocumentStore();

  const currentBorder = metadata.pageBorder || {
    enabled: false,
    style: 'none',
    lineStyle: 'solid',
    color: '#000000',
    widthPt: 1.5,
    distancePt: 18,
    topDistancePt: 18,
    bottomDistancePt: 18,
    leftDistancePt: 18,
    rightDistancePt: 18,
    measureFrom: 'edge',
    surroundHeader: true,
    surroundFooter: true,
    edges: { top: true, bottom: true, left: true, right: true },
    artStyle: 'none',
    applyTo: 'all_pages',
  };

  const [activeTab, setActiveTab] = useState<'page_border' | 'shading'>('page_border');

  // Page Border states
  const [setting, setSetting] = useState<string>(currentBorder.style || 'box');
  const [lineStyle, setLineStyle] = useState<string>(currentBorder.lineStyle || 'solid');
  const [color, setColor] = useState<string>(currentBorder.color || '#000000');
  const [widthPt, setWidthPt] = useState<number>(currentBorder.widthPt || 1.5);
  const [distancePt, setDistancePt] = useState<number>(currentBorder.distancePt || 18);
  const [topDistancePt, setTopDistancePt] = useState<number>(currentBorder.topDistancePt ?? currentBorder.distancePt ?? 18);
  const [bottomDistancePt, setBottomDistancePt] = useState<number>(currentBorder.bottomDistancePt ?? currentBorder.distancePt ?? 18);
  const [leftDistancePt, setLeftDistancePt] = useState<number>(currentBorder.leftDistancePt ?? currentBorder.distancePt ?? 18);
  const [rightDistancePt, setRightDistancePt] = useState<number>(currentBorder.rightDistancePt ?? currentBorder.distancePt ?? 18);
  const [measureFrom, setMeasureFrom] = useState<'edge' | 'text'>(currentBorder.measureFrom || 'edge');
  const [surroundHeader, setSurroundHeader] = useState<boolean>(currentBorder.surroundHeader ?? true);
  const [surroundFooter, setSurroundFooter] = useState<boolean>(currentBorder.surroundFooter ?? true);
  const [artStyle, setArtStyle] = useState<string>(currentBorder.artStyle || 'none');
  const [applyTo, setApplyTo] = useState<string>(currentBorder.applyTo || 'all_pages');
  const [edges, setEdges] = useState<{ top: boolean; bottom: boolean; left: boolean; right: boolean }>(
    currentBorder.edges || { top: true, bottom: true, left: true, right: true }
  );

  // Options sub-modal state
  const [isOptionsOpen, setIsOptionsOpen] = useState<boolean>(false);

  // Shading tab states
  const [shadingColor, setShadingColor] = useState<string>('#FFFFFF');
  const [shadingPattern, setShadingPattern] = useState<string>('clear');

  useEffect(() => {
    if (isPageBorderDialogOpen) {
      const b = metadata.pageBorder;
      setSetting(b?.enabled ? (b.style || 'box') : 'none');
      setLineStyle(b?.lineStyle || 'solid');
      setColor(b?.color || '#000000');
      setWidthPt(b?.widthPt || 1.5);
      setDistancePt(b?.distancePt || 18);
      setTopDistancePt(b?.topDistancePt ?? b?.distancePt ?? 18);
      setBottomDistancePt(b?.bottomDistancePt ?? b?.distancePt ?? 18);
      setLeftDistancePt(b?.leftDistancePt ?? b?.distancePt ?? 18);
      setRightDistancePt(b?.rightDistancePt ?? b?.distancePt ?? 18);
      setMeasureFrom(b?.measureFrom || 'edge');
      setSurroundHeader(b?.surroundHeader ?? true);
      setSurroundFooter(b?.surroundFooter ?? true);
      setArtStyle(b?.artStyle || 'none');
      setApplyTo(b?.applyTo || 'all_pages');
      setEdges(b?.edges || { top: true, bottom: true, left: true, right: true });
      setIsOptionsOpen(false);
      setActiveTab('page_border');
    }
  }, [isPageBorderDialogOpen, metadata.pageBorder]);

  if (!isPageBorderDialogOpen) return null;

  const handleApply = async () => {
    if (activeTab === 'page_border') {
      if (setting === 'none') {
        setPageBorder({
          enabled: false,
          style: 'none',
        });
      } else {
        setPageBorder({
          enabled: true,
          style: setting as any,
          lineStyle: lineStyle as any,
          color,
          widthPt,
          distancePt,
          topDistancePt,
          bottomDistancePt,
          leftDistancePt,
          rightDistancePt,
          measureFrom,
          surroundHeader,
          surroundFooter,
          edges,
          artStyle: setting === 'art' ? (artStyle === 'none' ? 'gold_frame' : (artStyle as any)) : 'none',
          applyTo: applyTo as any,
        });
      }
    } else if (activeTab === 'shading') {
      let finalColor = shadingColor;
      if (shadingColor === '#FFFFFF' || shadingColor === 'transparent') {
        finalColor = 'transparent';
      }
      await TauriDocxService.setParagraphShading(finalColor);
      window.dispatchEvent(new CustomEvent('native-docx-undo-redo'));
    }
    setPageBorderDialogOpen(false);
  };

  const handleRemove = async () => {
    if (activeTab === 'page_border') {
      setSetting('none');
      setEdges({ top: false, bottom: false, left: false, right: false });
      setPageBorder({ enabled: false, style: 'none' });
    } else if (activeTab === 'shading') {
      setShadingColor('#FFFFFF');
      await TauriDocxService.setParagraphShading('transparent');
      window.dispatchEvent(new CustomEvent('native-docx-undo-redo'));
    }
    setPageBorderDialogOpen(false);
  };

  const toggleEdge = (edge: 'top' | 'bottom' | 'left' | 'right') => {
    setEdges((prev) => {
      const next = { ...prev, [edge]: !prev[edge] };
      const allOff = !next.top && !next.bottom && !next.left && !next.right;
      if (allOff) {
        setSetting('none');
      } else if (setting === 'none') {
        setSetting('custom');
      }
      return next;
    });
  };

  const handleSettingChange = (newSetting: string) => {
    setSetting(newSetting);
    if (newSetting === 'none') {
      setEdges({ top: false, bottom: false, left: false, right: false });
    } else if (newSetting === 'box' || newSetting === 'shadow' || newSetting === '3d') {
      setEdges({ top: true, bottom: true, left: true, right: true });
    } else if (newSetting === 'art') {
      setEdges({ top: true, bottom: true, left: true, right: true });
      if (artStyle === 'none') setArtStyle('gold_frame');
    }
  };

  const setAllEdges = (state: boolean) => {
    setEdges({ top: state, bottom: state, left: state, right: state });
    if (!state) {
      setSetting('none');
    } else if (setting === 'none') {
      setSetting('box');
    }
  };

  const getBorderCss = (edgeActive: boolean) => {
    if (!edgeActive) return '1px dashed transparent';
    const effectivePx = Math.max(1, Math.min(5, Math.round(widthPt)));
    if (lineStyle === 'dashed') return `${effectivePx}px dashed ${color}`;
    if (lineStyle === 'dotted') return `${effectivePx}px dotted ${color}`;
    if (lineStyle === 'double') return `${Math.max(3, effectivePx + 2)}px double ${color}`;
    if (lineStyle === 'groove') return `${Math.max(3, effectivePx + 2)}px groove ${color}`;
    if (lineStyle === 'inset') return `${Math.max(3, effectivePx + 2)}px inset ${color}`;
    return `${effectivePx}px solid ${color}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-[2px] p-4 select-none animate-in fade-in duration-150 no-print">
      <div className="bg-[#FBFBFA] dark:bg-[#202020] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-[#383838] rounded-lg shadow-2xl border border-slate-300 w-full max-w-[720px] overflow-hidden text-slate-800 text-xs flex flex-col animate-in zoom-in-95 duration-150">
        {/* Titlebar */}
        <div className="bg-dialog-header-bg text-dialog-header-text border-b border-dialog-border px-4 py-2.5 flex items-center justify-between select-none">
          <div className="flex items-center gap-2">
            <PageBordersRibbonIcon />
            <span className="font-semibold text-xs tracking-wide">Page Borders & Shading</span>
          </div>
          <button
            onClick={() => setPageBorderDialogOpen(false)}
            className="w-7 h-7 flex items-center justify-center rounded text-dialog-text-muted hover:text-dialog-text hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Headers */}
        <div className="flex border-b border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-[#252526] px-3 pt-2 gap-1 select-none">
          <button
            onClick={() => setActiveTab('page_border')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-t transition border-t border-x cursor-pointer ${
              activeTab === 'page_border'
                ? 'bg-white dark:bg-[#1E1E1E] border-slate-300 dark:border-slate-700 text-[#185ABD] dark:text-blue-400 font-semibold -mb-px z-10 shadow-xs'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-200/60'
            }`}
          >
            Page Border
          </button>
          <button
            onClick={() => setActiveTab('shading')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-t transition border-t border-x cursor-pointer ${
              activeTab === 'shading'
                ? 'bg-white dark:bg-[#1E1E1E] border-slate-300 dark:border-slate-700 text-[#185ABD] dark:text-blue-400 font-semibold -mb-px z-10 shadow-xs'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-200/60'
            }`}
          >
            Shading
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-4 bg-white flex-1 min-h-[400px]">
          {activeTab === 'page_border' ? (
            <PageBorderTab
              setting={setting}
              onSettingChange={handleSettingChange}
              lineStyle={lineStyle}
              setLineStyle={setLineStyle}
              color={color}
              setColor={setColor}
              widthPt={widthPt}
              setWidthPt={setWidthPt}
              artStyle={artStyle}
              setArtStyle={setArtStyle}
              applyTo={applyTo}
              setApplyTo={setApplyTo}
              edges={edges}
              toggleEdge={toggleEdge}
              setAllEdges={setAllEdges}
              getBorderCss={getBorderCss}
              onOpenOptions={() => setIsOptionsOpen(true)}
            />
          ) : (
            <ShadingTab
              shadingColor={shadingColor}
              setShadingColor={setShadingColor}
              shadingPattern={shadingPattern}
              setShadingPattern={setShadingPattern}
            />
          )}
        </div>

        {/* Footer */}
        <div className="bg-slate-100 dark:bg-[#252526] px-4 py-3 border-t border-slate-300 dark:border-slate-700 flex items-center justify-between">
          <button
            onClick={handleRemove}
            className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-300 text-slate-700 hover:bg-slate-200/80 rounded text-xs transition cursor-pointer shadow-xs"
          >
            <Trash2 className="w-3.5 h-3.5 text-slate-500" />
            Remove Borders
          </button>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPageBorderDialogOpen(false)}
              className="px-4 py-1.5 border border-slate-300 text-slate-700 hover:bg-slate-200/80 rounded text-xs font-medium transition cursor-pointer shadow-xs"
            >
              Cancel
            </button>
            <button
              onClick={handleApply}
              className="px-5 py-1.5 bg-[#185ABD] dark:bg-[#2B2B2B] text-white dark:border-b dark:border-[#383838] hover:bg-[#104A9B] active:bg-[#0D3A78] text-white font-semibold rounded text-xs shadow-sm transition cursor-pointer"
            >
              OK
            </button>
          </div>
        </div>
      </div>

      {/* Word-Authentic "Borders and Shading Options" Sub-Dialog */}
      <BorderOptionsModal
        isOpen={isOptionsOpen}
        onClose={() => setIsOptionsOpen(false)}
        topDistancePt={topDistancePt}
        setTopDistancePt={setTopDistancePt}
        bottomDistancePt={bottomDistancePt}
        setBottomDistancePt={setBottomDistancePt}
        leftDistancePt={leftDistancePt}
        setLeftDistancePt={setLeftDistancePt}
        rightDistancePt={rightDistancePt}
        setRightDistancePt={setRightDistancePt}
        measureFrom={measureFrom}
        setMeasureFrom={setMeasureFrom}
        surroundHeader={surroundHeader}
        setSurroundHeader={setSurroundHeader}
        surroundFooter={surroundFooter}
        setSurroundFooter={setSurroundFooter}
      />
    </div>
  );
};
