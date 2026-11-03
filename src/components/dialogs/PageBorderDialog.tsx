import React, { useState, useEffect } from 'react';
import { X, Check, Trash2, Settings, Sparkles } from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';
import { PageBordersRibbonIcon } from '../icons';
import { TauriDocxService } from '../../services/tauriDocxService';

// --- Bespoke SVG Icons for Edge Controls ---
const TopBorderIcon: React.FC<{ active?: boolean }> = ({ active }) => (
  <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none">
    <rect x="2.5" y="2.5" width="11" height="11" rx="0.5" stroke={active ? '#FFFFFF' : '#94A3B8'} strokeWidth="1" strokeDasharray="2 2" opacity={active ? 0.6 : 0.4} />
    <line x1="2" y1="2.5" x2="14" y2="2.5" stroke={active ? '#FFFFFF' : '#185ABD'} strokeWidth="2.5" strokeLinecap="square" />
  </svg>
);

const BottomBorderIcon: React.FC<{ active?: boolean }> = ({ active }) => (
  <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none">
    <rect x="2.5" y="2.5" width="11" height="11" rx="0.5" stroke={active ? '#FFFFFF' : '#94A3B8'} strokeWidth="1" strokeDasharray="2 2" opacity={active ? 0.6 : 0.4} />
    <line x1="2" y1="13.5" x2="14" y2="13.5" stroke={active ? '#FFFFFF' : '#185ABD'} strokeWidth="2.5" strokeLinecap="square" />
  </svg>
);

const LeftBorderIcon: React.FC<{ active?: boolean }> = ({ active }) => (
  <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none">
    <rect x="2.5" y="2.5" width="11" height="11" rx="0.5" stroke={active ? '#FFFFFF' : '#94A3B8'} strokeWidth="1" strokeDasharray="2 2" opacity={active ? 0.6 : 0.4} />
    <line x1="2.5" y1="2" x2="2.5" y2="14" stroke={active ? '#FFFFFF' : '#185ABD'} strokeWidth="2.5" strokeLinecap="square" />
  </svg>
);

const RightBorderIcon: React.FC<{ active?: boolean }> = ({ active }) => (
  <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none">
    <rect x="2.5" y="2.5" width="11" height="11" rx="0.5" stroke={active ? '#FFFFFF' : '#94A3B8'} strokeWidth="1" strokeDasharray="2 2" opacity={active ? 0.6 : 0.4} />
    <line x1="13.5" y1="2" x2="13.5" y2="14" stroke={active ? '#FFFFFF' : '#185ABD'} strokeWidth="2.5" strokeLinecap="square" />
  </svg>
);

// --- Setting Preset Icons ---
const NonePresetIcon: React.FC = () => (
  <svg className="w-6 h-7" viewBox="0 0 24 28" fill="none">
    <rect x="2.5" y="2.5" width="19" height="23" rx="1" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1" strokeDasharray="2 2" />
    <line x1="4" y1="24" x2="20" y2="4" stroke="#EF4444" strokeWidth="1.75" strokeLinecap="round" />
  </svg>
);

const BoxPresetIcon: React.FC = () => (
  <svg className="w-6 h-7" viewBox="0 0 24 28" fill="none">
    <rect x="2.5" y="2.5" width="19" height="23" rx="1" fill="#FFFFFF" stroke="#1E293B" strokeWidth="1.75" />
    <line x1="6" y1="7" x2="18" y2="7" stroke="#94A3B8" strokeWidth="1" strokeLinecap="round" />
    <line x1="6" y1="11" x2="15" y2="11" stroke="#CBD5E1" strokeWidth="1" strokeLinecap="round" />
    <line x1="6" y1="15" x2="18" y2="15" stroke="#CBD5E1" strokeWidth="1" strokeLinecap="round" />
  </svg>
);

const ShadowPresetIcon: React.FC = () => (
  <svg className="w-6 h-7" viewBox="0 0 24 28" fill="none">
    <rect x="6" y="5.5" width="16" height="20.5" rx="1" fill="#64748B" />
    <rect x="2.5" y="2.5" width="16.5" height="20.5" rx="1" fill="#FFFFFF" stroke="#1E293B" strokeWidth="1.5" />
    <line x1="5.5" y1="6.5" x2="16" y2="6.5" stroke="#94A3B8" strokeWidth="1" strokeLinecap="round" />
    <line x1="5.5" y1="10" x2="13.5" y2="10" stroke="#CBD5E1" strokeWidth="1" strokeLinecap="round" />
  </svg>
);

const ThreeDPresetIcon: React.FC = () => (
  <svg className="w-6 h-7" viewBox="0 0 24 28" fill="none">
    <rect x="2.5" y="2.5" width="19" height="23" rx="1" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1" />
    <rect x="4.5" y="4.5" width="15" height="19" fill="#FFFFFF" stroke="#1E293B" strokeWidth="1.5" />
    <line x1="7" y1="8" x2="17" y2="8" stroke="#94A3B8" strokeWidth="1" strokeLinecap="round" />
    <line x1="7" y1="12" x2="14" y2="12" stroke="#CBD5E1" strokeWidth="1" strokeLinecap="round" />
  </svg>
);

const CustomPresetIcon: React.FC = () => (
  <svg className="w-6 h-7" viewBox="0 0 24 28" fill="none">
    <rect x="2.5" y="2.5" width="19" height="23" rx="1" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1" strokeDasharray="2 2" />
    <line x1="2.5" y1="2.5" x2="21.5" y2="2.5" stroke="#185ABD" strokeWidth="1.75" />
    <line x1="2.5" y1="2.5" x2="2.5" y2="25.5" stroke="#185ABD" strokeWidth="1.75" />
    <line x1="21.5" y1="2.5" x2="21.5" y2="25.5" stroke="#CBD5E1" strokeWidth="1" strokeDasharray="2 2" />
    <line x1="2.5" y1="25.5" x2="21.5" y2="25.5" stroke="#185ABD" strokeWidth="1.75" />
    <line x1="6" y1="8" x2="18" y2="8" stroke="#94A3B8" strokeWidth="1" strokeLinecap="round" />
    <line x1="6" y1="12" x2="14" y2="12" stroke="#CBD5E1" strokeWidth="1" strokeLinecap="round" />
  </svg>
);

const ArtPresetIcon: React.FC = () => (
  <svg className="w-6 h-7" viewBox="0 0 24 28" fill="none">
    <rect x="2.5" y="2.5" width="19" height="23" rx="1" fill="#FFFFFF" stroke="#D97706" strokeWidth="1.25" />
    <circle cx="5" cy="5" r="1.5" fill="#F59E0B" />
    <circle cx="19" cy="5" r="1.5" fill="#F59E0B" />
    <circle cx="5" cy="23" r="1.5" fill="#F59E0B" />
    <circle cx="19" cy="23" r="1.5" fill="#F59E0B" />
    <line x1="6.5" y1="8.5" x2="17.5" y2="8.5" stroke="#94A3B8" strokeWidth="1" strokeLinecap="round" />
    <line x1="6.5" y1="12" x2="14.5" y2="12" stroke="#CBD5E1" strokeWidth="1" strokeLinecap="round" />
  </svg>
);

// Standard Office Color Swatches
const OFFICE_COLORS = [
  { label: 'Automatic (Black)', value: '#000000' },
  { label: 'Office Blue', value: '#185ABD' },
  { label: 'Excel Green', value: '#107C41' },
  { label: 'PowerPoint Orange', value: '#D83B01' },
  { label: 'Crimson Red', value: '#DC2626' },
  { label: 'Royal Purple', value: '#7C3AED' },
  { label: 'Amber Gold', value: '#D97706' },
  { label: 'Slate Gray', value: '#64748B' },
  { label: 'Dark Navy', value: '#0F172A' },
];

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

  const [activeTab, setActiveTab] = useState<'page_border' | 'borders' | 'shading'>('page_border');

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

  // Paragraph Borders tab states
  const [paraSetting, setParaSetting] = useState<string>('box');
  const [paraLineStyle, setParaLineStyle] = useState<string>('solid');
  const [paraColor, setParaColor] = useState<string>('#185ABD');
  const [paraWidthPt, setParaWidthPt] = useState<number>(1);
  const [paraEdges, setParaEdges] = useState<{ top: boolean; bottom: boolean; left: boolean; right: boolean }>({
    top: true,
    bottom: true,
    left: true,
    right: true,
  });

  // Paragraph Shading tab states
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
    } else if (activeTab === 'borders') {
      await TauriDocxService.setParagraphBorder({
        setting: paraSetting,
        lineStyle: paraLineStyle,
        color: paraColor,
        widthPt: paraWidthPt,
        edges: paraEdges,
      });
      window.dispatchEvent(new CustomEvent('native-docx-undo-redo'));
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
    } else if (activeTab === 'borders') {
      setParaSetting('none');
      setParaEdges({ top: false, bottom: false, left: false, right: false });
      await TauriDocxService.setParagraphBorder('none');
      window.dispatchEvent(new CustomEvent('native-docx-undo-redo'));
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

  const toggleParaEdge = (edge: 'top' | 'bottom' | 'left' | 'right') => {
    setParaEdges((prev) => {
      const next = { ...prev, [edge]: !prev[edge] };
      const allOff = !next.top && !next.bottom && !next.left && !next.right;
      if (allOff) {
        setParaSetting('none');
      } else if (paraSetting === 'none') {
        setParaSetting('custom');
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

  const handleParaSettingChange = (newSetting: string) => {
    setParaSetting(newSetting);
    if (newSetting === 'none') {
      setParaEdges({ top: false, bottom: false, left: false, right: false });
    } else if (newSetting === 'box' || newSetting === 'shadow') {
      setParaEdges({ top: true, bottom: true, left: true, right: true });
    } else if (newSetting === 'custom') {
      // keep current or ensure at least one active
      if (!paraEdges.top && !paraEdges.bottom && !paraEdges.left && !paraEdges.right) {
        setParaEdges({ top: false, bottom: true, left: false, right: false });
      }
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

  const setAllParaEdges = (state: boolean) => {
    setParaEdges({ top: state, bottom: state, left: state, right: state });
    if (!state) {
      setParaSetting('none');
    } else if (paraSetting === 'none') {
      setParaSetting('box');
    }
  };

  // Compute CSS border styles for the page preview sheet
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

  // Compute CSS border styles for the paragraph preview box
  const getParaBorderCss = (edgeActive: boolean) => {
    if (!edgeActive) return '1px dashed transparent';
    const effectivePx = Math.max(1, Math.min(5, Math.round(paraWidthPt)));
    if (paraLineStyle === 'dashed') return `${effectivePx}px dashed ${paraColor}`;
    if (paraLineStyle === 'dotted') return `${effectivePx}px dotted ${paraColor}`;
    if (paraLineStyle === 'double') return `${Math.max(3, effectivePx + 2)}px double ${paraColor}`;
    if (paraLineStyle === 'groove') return `${Math.max(3, effectivePx + 2)}px groove ${paraColor}`;
    if (paraLineStyle === 'inset') return `${Math.max(3, effectivePx + 2)}px inset ${paraColor}`;
    return `${effectivePx}px solid ${paraColor}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-[2px] p-4 select-none animate-in fade-in duration-150 no-print">
      <div className="bg-[#FBFBFA] dark:bg-[#202020] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-[#383838] rounded-lg shadow-2xl border border-slate-300 w-full max-w-[720px] overflow-hidden text-slate-800 text-xs flex flex-col animate-in zoom-in-95 duration-150">
        
        {/* Titlebar */}
        <div className="bg-[#185ABD] dark:bg-[#2B2B2B] text-white dark:border-b dark:border-[#383838] text-white px-4 py-2.5 flex items-center justify-between select-none">
          <div className="flex items-center gap-2">
            <PageBordersRibbonIcon />
            <span className="font-semibold text-xs tracking-wide">Borders and Shading</span>
          </div>
          <button
            onClick={() => setPageBorderDialogOpen(false)}
            title="Close"
            className="text-white/80 hover:text-white hover:bg-white/15 rounded p-1 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Headers */}
        <div className="flex border-b border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-[#252526] px-3 pt-2 gap-1 select-none">
          <button
            onClick={() => setActiveTab('borders')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-t transition border-t border-x cursor-pointer ${
              activeTab === 'borders'
                ? 'bg-white dark:bg-[#1E1E1E] border-slate-300 dark:border-slate-700 text-[#185ABD] dark:text-blue-400 font-semibold -mb-px z-10 shadow-xs'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-200/60'
            }`}
          >
            Borders
          </button>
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
            <div className="grid grid-cols-12 gap-4">
              
              {/* Left Column: Setting Presets */}
              <div className="col-span-3 border border-slate-200 rounded-md p-2 bg-slate-50 flex flex-col gap-1.5 shadow-xs dark:bg-[#252526] dark:border-slate-700">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-0.5 block">
                  Setting:
                </span>
                {[
                  { id: 'none', label: 'None', desc: 'No border', icon: <NonePresetIcon /> },
                  { id: 'box', label: 'Box', desc: '4 sides', icon: <BoxPresetIcon /> },
                  { id: 'shadow', label: 'Shadow', desc: 'Offset shadow', icon: <ShadowPresetIcon /> },
                  { id: '3d', label: '3-D', desc: 'Bevel frame', icon: <ThreeDPresetIcon /> },
                  { id: 'custom', label: 'Custom', desc: 'Custom sides', icon: <CustomPresetIcon /> },
                  { id: 'art', label: 'Art', desc: 'Decorative', icon: <ArtPresetIcon /> },
                ].map((s) => (
                  <button
                    key={s.id}
                    onClick={() => handleSettingChange(s.id)}
                    className={`flex items-center gap-2.5 px-2 py-1.5 rounded-md text-left transition cursor-pointer border ${
                      setting === s.id
                        ? 'bg-blue-50/80 border-[#185ABD] text-[#185ABD] font-semibold shadow-xs ring-1 ring-[#185ABD]/20'
                        : 'bg-white hover:bg-slate-100 border-slate-200/80 text-slate-700'
                    }`}
                  >
                    <div className="shrink-0 flex items-center justify-center">
                      {s.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="block font-medium text-xs leading-tight">{s.label}</span>
                      <span className="text-[9.5px] text-slate-400 block leading-tight">{s.desc}</span>
                    </div>
                    {setting === s.id && <Check className="w-3.5 h-3.5 text-[#185ABD] shrink-0" />}
                  </button>
                ))}
              </div>

              {/* Center Column: Style, Color, Width, Art */}
              <div className="col-span-5 flex flex-col gap-3">
                {/* Style Selector */}
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1 block">
                    Style:
                  </span>
                  <div className="border border-slate-300 dark:border-slate-700 rounded-md h-[132px] overflow-y-auto bg-white dark:bg-[#2A2A2A] text-slate-800 dark:text-slate-100 p-1 flex flex-col gap-1 shadow-inner">
                    {[
                      { id: 'solid', label: 'Solid Line', render: <div style={{ borderTop: `2px solid ${color}`, width: '100%' }} /> },
                      { id: 'dotted', label: 'Dotted Line', render: <div style={{ borderTop: `2px dotted ${color}`, width: '100%' }} /> },
                      { id: 'dashed', label: 'Dashed Line', render: <div style={{ borderTop: `2px dashed ${color}`, width: '100%' }} /> },
                      { id: 'double', label: 'Double Line', render: <div style={{ borderTop: `3px double ${color}`, width: '100%' }} /> },
                      { id: 'triple', label: 'Triple Line', render: (
                        <div className="w-full flex flex-col gap-[1px]">
                          <div style={{ height: '1px', background: color }} />
                          <div style={{ height: '1px', background: color }} />
                          <div style={{ height: '1px', background: color }} />
                        </div>
                      )},
                      { id: 'groove', label: 'Groove 3-D', render: <div style={{ borderTop: `3px groove ${color}`, width: '100%' }} /> },
                      { id: 'inset', label: 'Inset Bevel', render: <div style={{ borderTop: `3px inset ${color}`, width: '100%' }} /> },
                      { id: 'wave', label: 'Sinusoidal Wave', render: (
                        <svg className="w-full h-2" viewBox="0 0 100 8" preserveAspectRatio="none">
                          <path d="M 0 4 Q 10 0 20 4 T 40 4 T 60 4 T 80 4 T 100 4" fill="none" stroke={color} strokeWidth="1.5" />
                        </svg>
                      )},
                    ].map((st) => (
                      <button
                        key={st.id}
                        onClick={() => {
                          setLineStyle(st.id);
                          if (setting === 'none') setSetting('box');
                        }}
                        className={`p-1.5 rounded flex flex-col gap-1 text-left transition cursor-pointer border ${
                          lineStyle === st.id
                            ? 'bg-blue-50/90 border-[#185ABD] shadow-xs'
                            : 'hover:bg-slate-100 border-transparent'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] text-slate-600 font-medium">{st.label}</span>
                          {lineStyle === st.id && <span className="text-[9px] text-[#185ABD] font-semibold">Active</span>}
                        </div>
                        <div className="py-0.5">{st.render}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Color Selector */}
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1 block">
                    Color:
                  </span>
                  <div className="flex items-center gap-2">
                    <div className="relative flex items-center">
                      <input
                        type="color"
                        value={color}
                        onChange={(e) => setColor(e.target.value)}
                        className="w-8 h-7 p-0 border border-slate-300 rounded cursor-pointer shadow-xs"
                        title="Choose custom color"
                      />
                    </div>
                    <select
                      value={color}
                      onChange={(e) => setColor(e.target.value)}
                      className="flex-1 px-2.5 py-1.5 border border-slate-300 dark:border-slate-700 rounded text-xs outline-none bg-white dark:bg-[#2A2A2A] text-slate-800 dark:text-slate-100 focus:border-[#185ABD] shadow-xs cursor-pointer"
                    >
                      {OFFICE_COLORS.map((c) => (
                        <option key={c.value} value={c.value}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Width Selector */}
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1 block">
                    Width:
                  </span>
                  <select
                    value={widthPt}
                    onChange={(e) => setWidthPt(parseFloat(e.target.value))}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs outline-none bg-white dark:bg-[#202020] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-[#383838] focus:border-[#185ABD] shadow-xs cursor-pointer"
                  >
                    <option value={0.25}>¼ pt</option>
                    <option value={0.5}>½ pt</option>
                    <option value={0.75}>¾ pt</option>
                    <option value={1}>1 pt</option>
                    <option value={1.5}>1 ½ pt (Standard Word)</option>
                    <option value={2.25}>2 ¼ pt</option>
                    <option value={3}>3 pt (Bold)</option>
                    <option value={4.5}>4 ½ pt</option>
                    <option value={6}>6 pt (Heavy)</option>
                  </select>
                </div>

                {/* Art Frame Selector */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                      Art:
                    </span>
                    {setting === 'art' && (
                      <span className="inline-flex items-center gap-1 text-[9.5px] text-amber-700 font-semibold bg-amber-50 px-1.5 py-0.2 rounded border border-amber-200">
                        <Sparkles className="w-2.5 h-2.5" /> Art Frame Active
                      </span>
                    )}
                  </div>
                  <select
                    value={artStyle}
                    onChange={(e) => {
                      const val = e.target.value;
                      setArtStyle(val);
                      if (val !== 'none') {
                        setSetting('art');
                        setEdges({ top: true, bottom: true, left: true, right: true });
                      } else if (setting === 'art') {
                        setSetting('box');
                      }
                    }}
                    className={`w-full px-2.5 py-1.5 border rounded text-xs outline-none shadow-xs cursor-pointer transition ${
                      setting === 'art'
                        ? 'border-amber-300 bg-amber-50/70 text-amber-900 font-medium focus:border-amber-600'
                        : 'border-slate-300 bg-white text-slate-700 focus:border-[#185ABD]'
                    }`}
                  >
                    <option value="none">(none)</option>
                    <option value="gold_frame">Gold Filigree Frame</option>
                    <option value="stars">Award Stars</option>
                    <option value="classic_certificate">Certificate Ribbon</option>
                    <option value="modern_ribbon">Modern Ribbon</option>
                    <option value="deco_lines">Art Deco Border</option>
                    <option value="vintage_filigree">Vintage Corner</option>
                  </select>
                </div>
              </div>

              {/* Right Column: Live Interactive Preview & Edge Toggles */}
              <div className="col-span-4 flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                    Preview:
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setAllEdges(true)}
                      title="Turn on all borders"
                      className="text-[9.5px] px-1.5 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-600 font-medium cursor-pointer"
                    >
                      All
                    </button>
                    <button
                      onClick={() => setAllEdges(false)}
                      title="Clear all borders"
                      className="text-[9.5px] px-1.5 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-600 font-medium cursor-pointer"
                    >
                      Clear
                    </button>
                  </div>
                </div>
                <span className="text-[9.5px] text-slate-500 block -mt-1 leading-tight">
                  Click edges on sheet or use buttons to toggle:
                </span>

                {/* Drafting Desk Preview Area */}
                <div className="border border-slate-300 rounded-md bg-gradient-to-b from-slate-100 to-slate-200/90 p-3 flex flex-col items-center justify-center relative min-h-[190px] shadow-inner select-none">
                  
                  {/* Top Edge Button */}
                  <button
                    onClick={() => toggleEdge('top')}
                    title={edges.top ? 'Remove Top Border' : 'Apply Top Border'}
                    className={`mb-2 w-7 h-7 rounded-sm flex items-center justify-center border transition-all cursor-pointer shadow-xs ${
                      edges.top
                        ? 'bg-[#185ABD] border-[#185ABD] text-white shadow-sm'
                        : 'bg-white border-slate-300 hover:border-blue-400 text-slate-500 hover:bg-blue-50/50'
                    }`}
                  >
                    <TopBorderIcon active={edges.top} />
                  </button>

                  <div className="flex items-center gap-2.5 w-full justify-center">
                    {/* Left Edge Button */}
                    <button
                      onClick={() => toggleEdge('left')}
                      title={edges.left ? 'Remove Left Border' : 'Apply Left Border'}
                      className={`w-7 h-7 rounded-sm flex items-center justify-center border transition-all cursor-pointer shadow-xs ${
                        edges.left
                          ? 'bg-[#185ABD] border-[#185ABD] text-white shadow-sm'
                          : 'bg-white border-slate-300 hover:border-blue-400 text-slate-500 hover:bg-blue-50/50'
                      }`}
                    >
                      <LeftBorderIcon active={edges.left} />
                    </button>

                    {/* Miniature Paper Sheet with interactive edges */}
                    <div className="relative">
                      {setting === 'shadow' && (
                        <div
                          className="absolute -bottom-1.5 -right-1.5 w-24 h-32 bg-slate-400/80 rounded-xs pointer-events-none transition-all"
                          style={{
                            display: edges.bottom || edges.right ? 'block' : 'none',
                          }}
                        />
                      )}

                      <div
                        className={`w-24 h-32 bg-white rounded-xs relative transition-all overflow-hidden ${
                          setting === '3d' ? 'shadow-inner' : 'shadow-md'
                        }`}
                        style={{
                          borderTop: getBorderCss(edges.top),
                          borderBottom: getBorderCss(edges.bottom),
                          borderLeft: getBorderCss(edges.left),
                          borderRight: getBorderCss(edges.right),
                        }}
                      >
                        {setting === 'art' && artStyle !== 'none' && (
                          <div className="absolute inset-0 pointer-events-none border border-amber-400/80 m-0.5 flex flex-col justify-between p-0.5">
                            <div className="flex justify-between items-center text-[7px] text-amber-600">
                              <span>★</span>
                              <span>★</span>
                            </div>
                            <div className="flex justify-between items-center text-[7px] text-amber-600">
                              <span>★</span>
                              <span>★</span>
                            </div>
                          </div>
                        )}

                        {/* Interactive Clickable Hotspots directly on page edges */}
                        <div
                          onClick={() => toggleEdge('top')}
                          title="Click to toggle top border"
                          className="absolute top-0 left-0 right-0 h-4.5 cursor-pointer hover:bg-blue-400/20 z-10 transition-colors"
                        />
                        <div
                          onClick={() => toggleEdge('bottom')}
                          title="Click to toggle bottom border"
                          className="absolute bottom-0 left-0 right-0 h-4.5 cursor-pointer hover:bg-blue-400/20 z-10 transition-colors"
                        />
                        <div
                          onClick={() => toggleEdge('left')}
                          title="Click to toggle left border"
                          className="absolute top-0 bottom-0 left-0 w-4.5 cursor-pointer hover:bg-blue-400/20 z-10 transition-colors"
                        />
                        <div
                          onClick={() => toggleEdge('right')}
                          title="Click to toggle right border"
                          className="absolute top-0 bottom-0 right-0 w-4.5 cursor-pointer hover:bg-blue-400/20 z-10 transition-colors"
                        />

                        {/* Document skeleton text lines */}
                        <div className="p-2 flex flex-col gap-1.5 opacity-35 pointer-events-none">
                          <div className="w-10 h-1 bg-slate-700 rounded-xs mb-0.5" />
                          <div className="w-full h-1 bg-slate-500 rounded-xs" />
                          <div className="w-4/5 h-1 bg-slate-400 rounded-xs" />
                          <div className="w-full h-1 bg-slate-400 rounded-xs" />
                          <div className="w-3/5 h-1 bg-slate-400 rounded-xs" />
                          <div className="w-full h-1 bg-slate-300 rounded-xs mt-1" />
                          <div className="w-2/3 h-1 bg-slate-300 rounded-xs" />
                        </div>
                      </div>
                    </div>

                    {/* Right Edge Button */}
                    <button
                      onClick={() => toggleEdge('right')}
                      title={edges.right ? 'Remove Right Border' : 'Apply Right Border'}
                      className={`w-7 h-7 rounded-sm flex items-center justify-center border transition-all cursor-pointer shadow-xs ${
                        edges.right
                          ? 'bg-[#185ABD] border-[#185ABD] text-white shadow-sm'
                          : 'bg-white border-slate-300 hover:border-blue-400 text-slate-500 hover:bg-blue-50/50'
                      }`}
                    >
                      <RightBorderIcon active={edges.right} />
                    </button>
                  </div>

                  {/* Bottom Edge Button */}
                  <button
                    onClick={() => toggleEdge('bottom')}
                    title={edges.bottom ? 'Remove Bottom Border' : 'Apply Bottom Border'}
                    className={`mt-2 w-7 h-7 rounded-sm flex items-center justify-center border transition-all cursor-pointer shadow-xs ${
                      edges.bottom
                        ? 'bg-[#185ABD] border-[#185ABD] text-white shadow-sm'
                        : 'bg-white border-slate-300 hover:border-blue-400 text-slate-500 hover:bg-blue-50/50'
                    }`}
                  >
                    <BottomBorderIcon active={edges.bottom} />
                  </button>
                </div>

                {/* Apply To Dropdown */}
                <div className="mt-1">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1 block">
                    Apply to:
                  </span>
                  <select
                    value={applyTo}
                    onChange={(e) => setApplyTo(e.target.value)}
                    className="w-full px-2 py-1.5 border border-slate-300 rounded text-xs outline-none bg-white dark:bg-[#202020] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-[#383838] focus:border-[#185ABD] shadow-xs cursor-pointer"
                  >
                    <option value="all_pages">Whole document</option>
                    <option value="first_page">This section - First page only</option>
                    <option value="except_first">This section - All except first page</option>
                  </select>
                </div>

                {/* Options Button */}
                <div className="flex justify-end">
                  <button
                    onClick={() => setIsOptionsOpen(true)}
                    className="flex items-center gap-1.5 px-3 py-1 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded text-slate-700 text-xs font-medium transition cursor-pointer shadow-xs"
                  >
                    <Settings className="w-3.5 h-3.5 text-slate-500" />
                    Options...
                  </button>
                </div>
              </div>
            </div>
          ) : activeTab === 'borders' ? (
            /* Authentic Paragraph Borders Tab */
            <div className="grid grid-cols-12 gap-4 py-1">
              {/* Left Column: Preset */}
              <div className="col-span-3 border border-slate-200 rounded-md p-2 bg-slate-50 flex flex-col gap-1.5 shadow-xs dark:bg-[#252526] dark:border-slate-700">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-0.5 block">
                  Setting:
                </span>
                {[
                  { id: 'none', label: 'None', desc: 'No border', icon: <NonePresetIcon /> },
                  { id: 'box', label: 'Box', desc: '4 sides', icon: <BoxPresetIcon /> },
                  { id: 'shadow', label: 'Shadow', desc: 'Drop shadow', icon: <ShadowPresetIcon /> },
                  { id: 'custom', label: 'Custom', desc: 'Custom sides', icon: <CustomPresetIcon /> },
                ].map((s) => (
                  <button
                    key={s.id}
                    onClick={() => handleParaSettingChange(s.id)}
                    className={`flex items-center gap-2.5 px-2 py-1.5 rounded-md text-left transition cursor-pointer border ${
                      paraSetting === s.id
                        ? 'bg-blue-50/80 border-[#185ABD] text-[#185ABD] font-semibold shadow-xs ring-1 ring-[#185ABD]/20'
                        : 'bg-white hover:bg-slate-100 border-slate-200/80 text-slate-700'
                    }`}
                  >
                    <div className="shrink-0 flex items-center justify-center">
                      {s.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="block font-medium text-xs leading-tight">{s.label}</span>
                      <span className="text-[9.5px] text-slate-400 block leading-tight">{s.desc}</span>
                    </div>
                    {paraSetting === s.id && <Check className="w-3.5 h-3.5 text-[#185ABD] shrink-0" />}
                  </button>
                ))}
              </div>

              {/* Center Column: Line Style, Color, Width */}
              <div className="col-span-5 flex flex-col gap-3">
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1 block">
                    Style:
                  </span>
                  <div className="border border-slate-300 dark:border-slate-700 rounded-md h-[132px] overflow-y-auto bg-white dark:bg-[#2A2A2A] text-slate-800 dark:text-slate-100 p-1 flex flex-col gap-1 shadow-inner">
                    {[
                      { id: 'solid', label: 'Solid Line', render: <div style={{ borderTop: `2px solid ${paraColor}`, width: '100%' }} /> },
                      { id: 'dotted', label: 'Dotted Line', render: <div style={{ borderTop: `2px dotted ${paraColor}`, width: '100%' }} /> },
                      { id: 'dashed', label: 'Dashed Line', render: <div style={{ borderTop: `2px dashed ${paraColor}`, width: '100%' }} /> },
                      { id: 'double', label: 'Double Line', render: <div style={{ borderTop: `3px double ${paraColor}`, width: '100%' }} /> },
                      { id: 'triple', label: 'Triple Line', render: (
                        <div className="w-full flex flex-col gap-[1px]">
                          <div style={{ height: '1px', background: paraColor }} />
                          <div style={{ height: '1px', background: paraColor }} />
                          <div style={{ height: '1px', background: paraColor }} />
                        </div>
                      )},
                      { id: 'groove', label: 'Groove 3-D', render: <div style={{ borderTop: `3px groove ${paraColor}`, width: '100%' }} /> },
                      { id: 'inset', label: 'Inset Bevel', render: <div style={{ borderTop: `3px inset ${paraColor}`, width: '100%' }} /> },
                    ].map((st) => (
                      <button
                        key={st.id}
                        onClick={() => {
                          setParaLineStyle(st.id);
                          if (paraSetting === 'none') setParaSetting('box');
                        }}
                        className={`p-1.5 rounded flex flex-col gap-1 text-left transition cursor-pointer border ${
                          paraLineStyle === st.id
                            ? 'bg-blue-50/90 border-[#185ABD] shadow-xs'
                            : 'hover:bg-slate-100 border-transparent'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] text-slate-600 font-medium">{st.label}</span>
                          {paraLineStyle === st.id && <span className="text-[9px] text-[#185ABD] font-semibold">Active</span>}
                        </div>
                        <div className="py-0.5">{st.render}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1 block">
                    Color:
                  </span>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={paraColor}
                      onChange={(e) => setParaColor(e.target.value)}
                      className="w-8 h-7 p-0 border border-slate-300 rounded cursor-pointer shadow-xs"
                      title="Choose custom color"
                    />
                    <select
                      value={paraColor}
                      onChange={(e) => setParaColor(e.target.value)}
                      className="flex-1 px-2.5 py-1.5 border border-slate-300 dark:border-slate-700 rounded text-xs outline-none bg-white dark:bg-[#2A2A2A] text-slate-800 dark:text-slate-100 focus:border-[#185ABD] shadow-xs cursor-pointer"
                    >
                      {OFFICE_COLORS.map((c) => (
                        <option key={c.value} value={c.value}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1 block">
                    Width:
                  </span>
                  <select
                    value={paraWidthPt}
                    onChange={(e) => setParaWidthPt(parseFloat(e.target.value))}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs outline-none bg-white dark:bg-[#202020] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-[#383838] focus:border-[#185ABD] shadow-xs cursor-pointer"
                  >
                    <option value={0.5}>½ pt</option>
                    <option value={0.75}>¾ pt</option>
                    <option value={1}>1 pt (Standard)</option>
                    <option value={1.5}>1 ½ pt</option>
                    <option value={2.25}>2 ¼ pt</option>
                    <option value={3}>3 pt (Bold)</option>
                    <option value={4.5}>4 ½ pt</option>
                    <option value={6}>6 pt</option>
                  </select>
                </div>
              </div>

              {/* Right Column: Paragraph Preview & Edge Toggles */}
              <div className="col-span-4 flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                    Preview:
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setAllParaEdges(true)}
                      title="Turn on all borders"
                      className="text-[9.5px] px-1.5 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-600 font-medium cursor-pointer"
                    >
                      All
                    </button>
                    <button
                      onClick={() => setAllParaEdges(false)}
                      title="Clear all borders"
                      className="text-[9.5px] px-1.5 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-600 font-medium cursor-pointer"
                    >
                      Clear
                    </button>
                  </div>
                </div>
                <span className="text-[9.5px] text-slate-500 block -mt-1 leading-tight">
                  Click edges on box or use buttons to toggle:
                </span>

                <div className="border border-slate-300 rounded-md bg-gradient-to-b from-slate-100 to-slate-200/90 p-3 flex flex-col items-center justify-center relative min-h-[190px] shadow-inner select-none">
                  {/* Top Edge Button */}
                  <button
                    onClick={() => toggleParaEdge('top')}
                    title={paraEdges.top ? 'Remove Top Border' : 'Apply Top Border'}
                    className={`mb-2 w-7 h-7 rounded-sm flex items-center justify-center border transition-all cursor-pointer shadow-xs ${
                      paraEdges.top
                        ? 'bg-[#185ABD] border-[#185ABD] text-white shadow-sm'
                        : 'bg-white border-slate-300 hover:border-blue-400 text-slate-500 hover:bg-blue-50/50'
                    }`}
                  >
                    <TopBorderIcon active={paraEdges.top} />
                  </button>

                  <div className="flex items-center gap-2.5 w-full justify-center">
                    {/* Left Edge Button */}
                    <button
                      onClick={() => toggleParaEdge('left')}
                      title={paraEdges.left ? 'Remove Left Border' : 'Apply Left Border'}
                      className={`w-7 h-7 rounded-sm flex items-center justify-center border transition-all cursor-pointer shadow-xs ${
                        paraEdges.left
                          ? 'bg-[#185ABD] border-[#185ABD] text-white shadow-sm'
                          : 'bg-white border-slate-300 hover:border-blue-400 text-slate-500 hover:bg-blue-50/50'
                      }`}
                    >
                      <LeftBorderIcon active={paraEdges.left} />
                    </button>

                    {/* Paragraph Sample Box */}
                    <div className="relative">
                      {paraSetting === 'shadow' && (
                        <div
                          className="absolute -bottom-1 -right-1 w-28 h-20 bg-slate-400/80 rounded-xs pointer-events-none transition-all"
                          style={{
                            display: paraEdges.bottom || paraEdges.right ? 'block' : 'none',
                          }}
                        />
                      )}

                      <div
                        className="w-28 h-20 bg-white rounded-xs relative transition-all overflow-hidden p-2.5 flex flex-col justify-center gap-1.5 shadow-sm"
                        style={{
                          borderTop: getParaBorderCss(paraEdges.top),
                          borderBottom: getParaBorderCss(paraEdges.bottom),
                          borderLeft: getParaBorderCss(paraEdges.left),
                          borderRight: getParaBorderCss(paraEdges.right),
                        }}
                      >
                        {/* Interactive Clickable Hotspots */}
                        <div
                          onClick={() => toggleParaEdge('top')}
                          title="Click to toggle top border"
                          className="absolute top-0 left-0 right-0 h-4 cursor-pointer hover:bg-blue-400/20 z-10 transition-colors"
                        />
                        <div
                          onClick={() => toggleParaEdge('bottom')}
                          title="Click to toggle bottom border"
                          className="absolute bottom-0 left-0 right-0 h-4 cursor-pointer hover:bg-blue-400/20 z-10 transition-colors"
                        />
                        <div
                          onClick={() => toggleParaEdge('left')}
                          title="Click to toggle left border"
                          className="absolute top-0 bottom-0 left-0 w-4 cursor-pointer hover:bg-blue-400/20 z-10 transition-colors"
                        />
                        <div
                          onClick={() => toggleParaEdge('right')}
                          title="Click to toggle right border"
                          className="absolute top-0 bottom-0 right-0 w-4 cursor-pointer hover:bg-blue-400/20 z-10 transition-colors"
                        />

                        {/* Paragraph lines skeleton */}
                        <div className="w-full h-1 bg-slate-700/60 rounded-xs" />
                        <div className="w-4/5 h-1 bg-slate-500/60 rounded-xs" />
                        <div className="w-2/3 h-1 bg-slate-400/60 rounded-xs" />
                      </div>
                    </div>

                    {/* Right Edge Button */}
                    <button
                      onClick={() => toggleParaEdge('right')}
                      title={paraEdges.right ? 'Remove Right Border' : 'Apply Right Border'}
                      className={`w-7 h-7 rounded-sm flex items-center justify-center border transition-all cursor-pointer shadow-xs ${
                        paraEdges.right
                          ? 'bg-[#185ABD] border-[#185ABD] text-white shadow-sm'
                          : 'bg-white border-slate-300 hover:border-blue-400 text-slate-500 hover:bg-blue-50/50'
                      }`}
                    >
                      <RightBorderIcon active={paraEdges.right} />
                    </button>
                  </div>

                  {/* Bottom Edge Button */}
                  <button
                    onClick={() => toggleParaEdge('bottom')}
                    title={paraEdges.bottom ? 'Remove Bottom Border' : 'Apply Bottom Border'}
                    className={`mt-2 w-7 h-7 rounded-sm flex items-center justify-center border transition-all cursor-pointer shadow-xs ${
                      paraEdges.bottom
                        ? 'bg-[#185ABD] border-[#185ABD] text-white shadow-sm'
                        : 'bg-white border-slate-300 hover:border-blue-400 text-slate-500 hover:bg-blue-50/50'
                    }`}
                  >
                    <BottomBorderIcon active={paraEdges.bottom} />
                  </button>
                </div>

                <div className="mt-1">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1 block">
                    Apply to:
                  </span>
                  <select className="w-full px-2 py-1.5 border border-slate-300 rounded text-xs bg-white dark:bg-[#202020] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-[#383838] outline-none focus:border-[#185ABD] shadow-xs cursor-pointer">
                    <option>Paragraph</option>
                    <option>Text</option>
                  </select>
                </div>
              </div>
            </div>
          ) : (
            /* Authentic Shading Tab */
            <div className="grid grid-cols-12 gap-4 py-2">
              <div className="col-span-7 flex flex-col gap-3">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                      Fill Color:
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] text-slate-500">Custom:</span>
                      <input
                        type="color"
                        value={shadingColor === 'transparent' ? '#FFFFFF' : shadingColor}
                        onChange={(e) => setShadingColor(e.target.value)}
                        className="w-6 h-5 p-0 border border-slate-300 rounded cursor-pointer shadow-xs"
                        title="Pick custom background fill color"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-5 gap-2 border border-slate-200 rounded-md p-2.5 bg-slate-50 dark:bg-[#252526] dark:border-slate-700">
                    {[
                      { name: 'No Color', val: '#FFFFFF' },
                      { name: 'Light Blue', val: '#E0F2FE' },
                      { name: 'Light Green', val: '#DCFCE7' },
                      { name: 'Light Yellow', val: '#FEF9C3' },
                      { name: 'Light Orange', val: '#FFEDD5' },
                      { name: 'Light Red', val: '#FEE2E2' },
                      { name: 'Light Purple', val: '#F3E8FF' },
                      { name: 'Light Slate', val: '#F1F5F9' },
                      { name: 'Warm Cream', val: '#FFFBEB' },
                      { name: 'Dark Navy', val: '#0F172A' },
                    ].map((swatch) => (
                      <button
                        key={swatch.val}
                        onClick={() => setShadingColor(swatch.val)}
                        className={`h-7 rounded border flex items-center justify-center cursor-pointer transition ${
                          shadingColor === swatch.val
                            ? 'ring-2 ring-[#185ABD] border-[#185ABD]'
                            : 'border-slate-300 hover:scale-105'
                        }`}
                        style={{ backgroundColor: swatch.val }}
                        title={swatch.name}
                      >
                        {shadingColor === swatch.val && (
                          <Check className={`w-3.5 h-3.5 ${swatch.val === '#0F172A' ? 'text-white' : 'text-[#185ABD]'}`} />
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1 block">
                    Patterns / Tint:
                  </span>
                  <div className="flex items-center gap-2">
                    <select
                      value={shadingPattern}
                      onChange={(e) => setShadingPattern(e.target.value)}
                      className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs bg-white dark:bg-[#202020] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-[#383838] outline-none focus:border-[#185ABD] shadow-xs cursor-pointer"
                    >
                      <option value="clear">Clear (Solid Fill)</option>
                      <option value="5%">5% Tint</option>
                      <option value="10%">10% Tint</option>
                      <option value="20%">20% Tint</option>
                      <option value="25%">25% Tint</option>
                      <option value="50%">50% Tint</option>
                      <option value="75%">75% Tint</option>
                    </select>
                  </div>
                </div>

                <div className="mt-1">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1 block">
                    Apply to:
                  </span>
                  <select className="w-full px-2 py-1.5 border border-slate-300 rounded text-xs bg-white dark:bg-[#202020] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-[#383838] outline-none focus:border-[#185ABD] shadow-xs cursor-pointer">
                    <option>Paragraph</option>
                    <option>Text</option>
                  </select>
                </div>
              </div>

              <div className="col-span-5 flex flex-col gap-2">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                  Shading Preview:
                </span>
                <div className="border border-slate-300 rounded-md bg-slate-100 p-4 flex flex-col items-center justify-center min-h-[190px]">
                  <div
                    className="w-40 h-28 rounded border border-slate-300 p-3 shadow-xs flex flex-col justify-center gap-2 transition-colors"
                    style={{ backgroundColor: shadingColor === 'transparent' ? '#FFFFFF' : shadingColor }}
                  >
                    <div className="w-full h-1.5 bg-slate-700/60 rounded-xs" />
                    <div className="w-4/5 h-1.5 bg-slate-500/60 rounded-xs" />
                    <div className="w-3/4 h-1.5 bg-slate-500/60 rounded-xs" />
                    <div className="w-1/2 h-1.5 bg-slate-400/60 rounded-xs" />
                  </div>
                </div>
              </div>
            </div>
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
      {isOptionsOpen && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/40 backdrop-blur-[1px] p-4">
          <div className="bg-white dark:bg-[#1E1E1E] text-slate-800 dark:text-slate-100 rounded-lg shadow-2xl border border-slate-300 dark:border-[#383838] w-full max-w-[420px] overflow-hidden text-slate-800 text-xs animate-in zoom-in-95 duration-100">
            {/* Header */}
            <div className="bg-[#185ABD] dark:bg-[#2B2B2B] text-white dark:border-b dark:border-[#383838] text-white px-4 py-2 flex items-center justify-between">
              <span className="font-semibold tracking-wide">Borders and Shading Options</span>
              <button
                onClick={() => setIsOptionsOpen(false)}
                className="text-white/80 hover:text-white rounded p-0.5"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Content */}
            <div className="p-4 flex flex-col gap-3.5">
              <div>
                <span className="font-bold text-slate-700 block mb-1.5">Margin Distances (pt):</span>
                <div className="grid grid-cols-2 gap-3 bg-slate-50 p-2.5 rounded border border-slate-200 dark:bg-[#252526] dark:border-slate-700">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600">Top:</span>
                    <input
                      type="number"
                      value={topDistancePt}
                      onChange={(e) => setTopDistancePt(Math.max(1, parseInt(e.target.value) || 18))}
                      className="w-16 px-1.5 py-1 border border-slate-300 dark:border-slate-700 rounded text-right bg-white dark:bg-[#2A2A2A] text-slate-800 dark:text-slate-100 shadow-2xs"
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600">Bottom:</span>
                    <input
                      type="number"
                      value={bottomDistancePt}
                      onChange={(e) => setBottomDistancePt(Math.max(1, parseInt(e.target.value) || 18))}
                      className="w-16 px-1.5 py-1 border border-slate-300 dark:border-slate-700 rounded text-right bg-white dark:bg-[#2A2A2A] text-slate-800 dark:text-slate-100 shadow-2xs"
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600">Left:</span>
                    <input
                      type="number"
                      value={leftDistancePt}
                      onChange={(e) => setLeftDistancePt(Math.max(1, parseInt(e.target.value) || 18))}
                      className="w-16 px-1.5 py-1 border border-slate-300 dark:border-slate-700 rounded text-right bg-white dark:bg-[#2A2A2A] text-slate-800 dark:text-slate-100 shadow-2xs"
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600">Right:</span>
                    <input
                      type="number"
                      value={rightDistancePt}
                      onChange={(e) => setRightDistancePt(Math.max(1, parseInt(e.target.value) || 18))}
                      className="w-16 px-1.5 py-1 border border-slate-300 dark:border-slate-700 rounded text-right bg-white dark:bg-[#2A2A2A] text-slate-800 dark:text-slate-100 shadow-2xs"
                    />
                  </div>
                </div>
              </div>

              <div>
                <span className="font-bold text-slate-700 block mb-1">Measure from:</span>
                <select
                  value={measureFrom}
                  onChange={(e) => setMeasureFrom(e.target.value as any)}
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs bg-white dark:bg-[#202020] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-[#383838] outline-none focus:border-[#185ABD] shadow-2xs cursor-pointer"
                >
                  <option value="edge">Edge of page</option>
                  <option value="text">Text margins</option>
                </select>
              </div>

              <div className="bg-slate-50 p-2.5 rounded border border-slate-200 flex flex-col gap-2 dark:bg-[#252526] dark:border-slate-700">
                <label className="flex items-center gap-2 cursor-pointer text-slate-700">
                  <input
                    type="checkbox"
                    checked={surroundHeader}
                    onChange={(e) => setSurroundHeader(e.target.checked)}
                    className="rounded text-[#185ABD] cursor-pointer"
                  />
                  <span>Surround header</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-slate-700">
                  <input
                    type="checkbox"
                    checked={surroundFooter}
                    onChange={(e) => setSurroundFooter(e.target.checked)}
                    className="rounded text-[#185ABD] cursor-pointer"
                  />
                  <span>Surround footer</span>
                </label>
              </div>
            </div>

            {/* Footer */}
            <div className="bg-slate-100 dark:bg-[#252526] px-4 py-2.5 border-t border-slate-200 dark:border-slate-700 flex justify-end gap-2">
              <button
                onClick={() => setIsOptionsOpen(false)}
                className="px-4 py-1 bg-[#185ABD] dark:bg-[#2B2B2B] text-white dark:border-b dark:border-[#383838] hover:bg-[#104A9B] text-white font-medium rounded text-xs transition cursor-pointer shadow-xs"
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
