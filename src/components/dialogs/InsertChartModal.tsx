import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  BarChart2,
  TrendingUp,
  PieChart,
  AlignLeft,
  Layers,
  Activity,
  Compass,
  BarChart,
  Check,
} from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';
import {
  CHART_CATEGORIES,
  ChartCategory,
  ChartTypeDef,
  findChartType,
} from '../../lib/chartTypes';
import { ChartThumbnailIcon } from '../charts/ChartThumbnailIcons';
import { generateChartHtml } from '../../lib/chartRenderer';

interface InsertChartModalProps {
  onInsertChart?: (type: string, data?: any) => void;
  onUpdateChartType?: (type: string) => void;
}

export const InsertChartModal: React.FC<InsertChartModalProps> = ({
  onInsertChart,
  onUpdateChartType,
}) => {
  const {
    isInsertChartModalOpen,
    insertChartModalMode,
    setInsertChartModalOpen,
    chartType,
    chartData,
  } = useDocumentStore();

  const [selectedCategory, setSelectedCategory] = useState<ChartCategory>('column');
  const [selectedType, setSelectedType] = useState<ChartTypeDef>(
    findChartType(chartType) || CHART_CATEGORIES[0].types[0]
  );

  useEffect(() => {
    if (isInsertChartModalOpen) {
      const current = findChartType(chartType);
      if (current) {
        setSelectedCategory(current.category);
        setSelectedType(current);
      } else {
        setSelectedCategory('column');
        setSelectedType(CHART_CATEGORIES[0].types[0]);
      }
    }
  }, [isInsertChartModalOpen, chartType]);

  const activeCategoryDef = useMemo(() => {
    return CHART_CATEGORIES.find((c) => c.id === selectedCategory) || CHART_CATEGORIES[0];
  }, [selectedCategory]);

  if (!isInsertChartModalOpen) return null;

  const isChangeMode = insertChartModalMode === 'change';

  const handleSelectCategory = (catId: ChartCategory) => {
    setSelectedCategory(catId);
    const cat = CHART_CATEGORIES.find((c) => c.id === catId);
    if (cat && cat.types.length > 0) {
      setSelectedType(cat.types[0]);
    }
  };

  const handleApply = () => {
    if (isChangeMode) {
      if (onUpdateChartType) {
        onUpdateChartType(selectedType.id);
      }
    } else {
      if (onInsertChart) {
        onInsertChart(selectedType.id, selectedType.defaultData);
      }
    }
    setInsertChartModalOpen(false);
  };

  const getCategoryIcon = (id: ChartCategory) => {
    switch (id) {
      case 'column':
        return <BarChart2 className="w-4 h-4 text-blue-600" />;
      case 'line':
        return <TrendingUp className="w-4 h-4 text-emerald-600" />;
      case 'pie':
        return <PieChart className="w-4 h-4 text-amber-600" />;
      case 'bar':
        return <AlignLeft className="w-4 h-4 text-indigo-600" />;
      case 'area':
        return <Layers className="w-4 h-4 text-purple-600" />;
      case 'stock':
        return <Activity className="w-4 h-4 text-rose-600" />;
      case 'scatter':
        return <span className="font-mono text-xs font-bold text-sky-600">XY</span>;
      case 'radar':
        return <Compass className="w-4 h-4 text-teal-600" />;
      case 'combo':
        return <BarChart className="w-4 h-4 text-orange-600" />;
      default:
        return <BarChart2 className="w-4 h-4" />;
    }
  };

  // Generate live SVG preview
  const previewHtml = generateChartHtml(
    selectedType.id,
    selectedType.name,
    true,
    'right',
    false,
    380,
    180,
    selectedType.defaultData || (chartData?.series?.length ? chartData : undefined)
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs select-none animate-in fade-in duration-150"
      onClick={() => setInsertChartModalOpen(false)}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white dark:bg-[#1E1E1E] text-slate-800 dark:text-slate-100 border border-slate-300 dark:border-[#383838] rounded-lg shadow-2xl w-[720px] max-w-[96vw] h-[550px] max-h-[92vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-100"
      >
        {/* Title Bar */}
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-dialog-border bg-dialog-header-bg text-dialog-header-text shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded bg-brand-primary/10 flex items-center justify-center">
              <BarChart2 className="w-3.5 h-3.5 text-brand-primary" />
            </div>
            <span className="font-semibold text-xs tracking-wide">
              {isChangeMode ? 'Change Chart Type' : 'Insert Chart'}
            </span>
          </div>
          <button
            onClick={() => setInsertChartModalOpen(false)}
            className="w-7 h-7 flex items-center justify-center rounded text-dialog-text-muted hover:text-dialog-text hover:bg-black/5 dark:hover:bg-white/10 transition cursor-pointer"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body: Left Categories + Right Subtype Gallery & Preview */}
        <div className="flex flex-1 min-h-0 overflow-hidden">
          {/* Left Navigation: Categories List */}
          <div className="w-48 bg-slate-50 dark:bg-[#252526] border-r border-slate-200 dark:border-[#333333] p-2 overflow-y-auto shrink-0 flex flex-col gap-0.5">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-2 py-1 mb-1">
              All Charts
            </div>
            {CHART_CATEGORIES.map((cat) => {
              const isSelected = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => handleSelectCategory(cat.id)}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded text-xs font-medium transition text-left cursor-pointer ${
                    isSelected
                      ? 'bg-blue-100/80 dark:bg-blue-900/40 text-[#185ABD] dark:text-blue-300 font-semibold'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-[#2A2D2E]'
                  }`}
                >
                  <div className="w-4 h-4 flex items-center justify-center shrink-0">
                    {getCategoryIcon(cat.id)}
                  </div>
                  <span>{cat.name}</span>
                </button>
              );
            })}
          </div>

          {/* Right Content: Sub-types Row + Interactive Live Preview + Description */}
          <div className="flex-1 p-4 flex flex-col justify-between overflow-y-auto min-h-0">
            {/* Top Subtypes Row (Cards with exact icons matching uploaded image) */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs font-bold text-slate-700 dark:text-slate-200">
                  {activeCategoryDef.name} Sub-types
                </h3>
                <span className="text-[11px] text-slate-400">
                  {activeCategoryDef.types.length} variations
                </span>
              </div>

              {/* Sub-types horizontal card row */}
              <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-200 dark:border-[#333333] no-scrollbar">
                {activeCategoryDef.types.map((typeDef) => {
                  const isSelected = selectedType.id === typeDef.id;
                  return (
                    <button
                      key={typeDef.id}
                      onClick={() => setSelectedType(typeDef)}
                      className={`flex flex-col items-center justify-center p-1.5 rounded-lg border transition-all cursor-pointer shrink-0 min-w-[54px] h-[58px] ${
                        isSelected
                          ? 'border-brand-primary bg-blue-50/70 dark:bg-blue-950/40 ring-2 ring-brand-primary/30 shadow-xs'
                          : 'border-slate-200 dark:border-[#383838] bg-white dark:bg-[#252526] hover:border-slate-400 hover:bg-slate-50'
                      }`}
                      title={typeDef.name}
                    >
                      <ChartThumbnailIcon typeId={typeDef.id} className="w-8 h-8" />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Middle: Live Interactive SVG Preview Frame */}
            <div className="my-2 flex-1 flex flex-col items-center justify-center bg-slate-50/60 dark:bg-[#181818] border border-slate-200 dark:border-[#333333] rounded-lg p-2 overflow-hidden shadow-inner relative">
              <div
                className="w-full h-full flex items-center justify-center [&_.docx-chart-container]:border-0 [&_.docx-chart-container]:shadow-none [&_.docx-chart-container]:my-0 [&_.docx-chart-container]:bg-transparent"
                dangerouslySetInnerHTML={{ __html: previewHtml }}
              />
              {selectedType.is3D && (
                <div className="absolute top-2 right-2 px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200 uppercase tracking-wider">
                  3-D Perspective
                </div>
              )}
            </div>

            {/* Bottom: Subtype Name & Description */}
            <div className="pt-2 border-t border-slate-200 dark:border-[#333333] bg-white dark:bg-[#1E1E1E]">
              <div className="font-semibold text-xs text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                <span>{selectedType.name}</span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                {selectedType.description}
              </p>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-2 px-4 py-3 border-t border-slate-200 dark:border-[#333333] bg-slate-50 dark:bg-[#252526] shrink-0">
          <button
            onClick={() => setInsertChartModalOpen(false)}
            className="px-4 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-[#2E2E2E] border border-slate-300 dark:border-[#444444] rounded hover:bg-slate-100 transition cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={handleApply}
            className="px-5 py-1.5 text-xs font-semibold text-white bg-brand-primary hover:bg-brand-primary-hover rounded shadow-xs transition flex items-center gap-1.5 cursor-pointer"
          >
            <Check className="w-3.5 h-3.5" />
            <span>{isChangeMode ? 'Apply Type' : 'Insert Chart'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
