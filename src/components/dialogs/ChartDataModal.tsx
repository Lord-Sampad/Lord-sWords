import React, { useState } from 'react';
import { X, Table, Check, Plus, Trash2, Palette } from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';
import { OFFICE_COLOR_PALETTES } from '../../lib/chartRenderer';

export const ChartDataModal: React.FC<{ onApplyChartData?: (categories: string[], series: any[]) => void }> = ({
  onApplyChartData,
}) => {
  const { isChartDataEditorOpen, setChartDataEditorOpen, chartData, setChartData } = useDocumentStore();

  const [categories, setCategories] = useState<string[]>(chartData?.categories || ['Q1', 'Q2', 'Q3', 'Q4']);
  const [series, setSeries] = useState<any[]>(
    chartData?.series || [
      { name: 'Series 1', values: [4.3, 2.5, 3.5, 4.5], color: '#4472C4' },
      { name: 'Series 2', values: [2.4, 4.4, 1.8, 2.8], color: '#ED7D31' },
      { name: 'Series 3', values: [2.0, 2.0, 3.0, 5.0], color: '#A5A5A5' },
    ]
  );

  React.useEffect(() => {
    if (isChartDataEditorOpen && chartData) {
      if (chartData.categories) setCategories(chartData.categories);
      if (chartData.series) setSeries(chartData.series);
    }
  }, [isChartDataEditorOpen, chartData]);

  if (!isChartDataEditorOpen) return null;

  const palette = OFFICE_COLOR_PALETTES.colorful;

  const handleValueChange = (sIdx: number, cIdx: number, val: string) => {
    const num = parseFloat(val) || 0;
    const newSeries = [...series];
    newSeries[sIdx].values[cIdx] = num;
    setSeries(newSeries);
  };

  const handleCategoryChange = (cIdx: number, val: string) => {
    const newCats = [...categories];
    newCats[cIdx] = val;
    setCategories(newCats);
  };

  const handleSeriesNameChange = (sIdx: number, val: string) => {
    const newSeries = [...series];
    newSeries[sIdx].name = val;
    setSeries(newSeries);
  };

  const addCategory = () => {
    const nextCat = `Category ${categories.length + 1}`;
    setCategories([...categories, nextCat]);
    setSeries(series.map((s) => ({ ...s, values: [...(s.values || []), 3.0] })));
  };

  const removeCategory = (cIdx: number) => {
    if (categories.length <= 2) return;
    setCategories(categories.filter((_, i) => i !== cIdx));
    setSeries(series.map((s) => ({ ...s, values: s.values.filter((_: any, i: number) => i !== cIdx) })));
  };

  const addSeries = () => {
    const newIdx = series.length + 1;
    const color = palette[(newIdx - 1) % palette.length];
    const newValues = categories.map(() => Math.round((Math.random() * 4 + 1) * 10) / 10);
    setSeries([...series, { name: `Series ${newIdx}`, values: newValues, color }]);
  };

  const removeSeries = (sIdx: number) => {
    if (series.length <= 1) return;
    setSeries(series.filter((_, i) => i !== sIdx));
  };

  const handleApply = () => {
    const updated = { categories, series };
    setChartData(updated);
    if (onApplyChartData) onApplyChartData(categories, series);
    setChartDataEditorOpen(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-xs select-none animate-in fade-in duration-100"
      onClick={() => setChartDataEditorOpen(false)}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white dark:bg-[#202020] text-slate-800 dark:text-slate-100 border border-slate-300 dark:border-[#383838] rounded-lg shadow-2xl w-[620px] max-w-[96vw] text-xs flex flex-col overflow-hidden"
      >
        {/* Titlebar */}
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-dialog-border bg-dialog-header-bg text-dialog-header-text select-none">
          <div className="flex items-center gap-2">
            <Table className="w-4 h-4 text-brand-primary shrink-0" />
            <span className="font-semibold text-xs tracking-wide">Chart Data Editor (Microsoft Word)</span>
          </div>
          <button
            onClick={() => setChartDataEditorOpen(false)}
            className="w-7 h-7 flex items-center justify-center rounded text-dialog-text-muted hover:text-dialog-text hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Data Grid table */}
        <div className="p-3.5 overflow-auto max-h-[380px]">
          <div className="border border-slate-300 dark:border-slate-700 rounded-md overflow-hidden shadow-2xs">
            <table className="w-full border-collapse text-left font-sans text-xs">
              <thead>
                <tr className="bg-slate-100 dark:bg-[#2A2D2E] border-b border-slate-300 dark:border-slate-700">
                  <th className="p-2 border-r border-slate-300 dark:border-slate-700 w-28 font-semibold text-slate-600 dark:text-slate-300">
                    Category
                  </th>
                  {series.map((s, sIdx) => (
                    <th key={sIdx} className="p-1.5 border-r border-slate-300 dark:border-slate-700 min-w-[100px]">
                      <div className="flex items-center justify-between gap-1">
                        <div className="flex items-center gap-1.5 flex-1 min-w-0">
                          <span className="w-3 h-3 rounded-full shrink-0 shadow-2xs" style={{ backgroundColor: s.color }} />
                          <input
                            type="text"
                            value={s.name}
                            onChange={(e) => handleSeriesNameChange(sIdx, e.target.value)}
                            className="w-full font-semibold px-1 py-0.5 bg-white dark:bg-[#1E1E1E] border border-slate-300 dark:border-slate-600 rounded text-xs"
                          />
                        </div>
                        {series.length > 1 && (
                          <button
                            onClick={() => removeSeries(sIdx)}
                            className="p-0.5 text-slate-400 hover:text-rose-600 rounded"
                            title="Delete Series Column"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </th>
                  ))}
                  <th className="p-1 text-center w-8"></th>
                </tr>
              </thead>
              <tbody>
                {categories.map((cat, cIdx) => (
                  <tr
                    key={cIdx}
                    className="border-b border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-[#282828] bg-white dark:bg-[#1E1E1E]"
                  >
                    <td className="p-1.5 border-r border-slate-300 dark:border-slate-700">
                      <input
                        type="text"
                        value={cat}
                        onChange={(e) => handleCategoryChange(cIdx, e.target.value)}
                        className="w-full px-1.5 py-0.5 border border-slate-200 dark:border-slate-700 rounded font-medium text-xs bg-transparent"
                      />
                    </td>
                    {series.map((s, sIdx) => (
                      <td key={sIdx} className="p-1.5 border-r border-slate-300 dark:border-slate-700">
                        <input
                          type="number"
                          step={0.1}
                          value={s.values[cIdx] ?? 0}
                          onChange={(e) => handleValueChange(sIdx, cIdx, e.target.value)}
                          className="w-full px-1.5 py-0.5 border border-slate-200 dark:border-slate-700 rounded font-mono text-xs text-right bg-transparent"
                        />
                      </td>
                    ))}
                    <td className="p-1 text-center">
                      {categories.length > 2 && (
                        <button
                          onClick={() => removeCategory(cIdx)}
                          className="p-1 text-slate-400 hover:text-rose-600 rounded"
                          title="Delete Row"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-2.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button
                onClick={addCategory}
                className="flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 px-2.5 py-1 rounded transition border border-emerald-300 dark:border-emerald-800 cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                <span>Add Category Row</span>
              </button>
              <button
                onClick={addSeries}
                className="flex items-center gap-1 text-[11px] font-semibold text-blue-700 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 px-2.5 py-1 rounded transition border border-blue-300 dark:border-blue-800 cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                <span>Add Series Column</span>
              </button>
            </div>
            <span className="text-[11px] text-slate-400">
              {categories.length} categories × {series.length} series
            </span>
          </div>
        </div>

        {/* Footer actions */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-slate-50 border-t border-slate-200 dark:bg-[#252526] dark:border-slate-700">
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            Click Apply to update the document's chart in real-time.
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setChartDataEditorOpen(false)}
              className="px-3.5 py-1.5 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#333333] rounded text-xs transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={handleApply}
              className="px-4 py-1.5 bg-[#107C41] hover:bg-[#0B5C30] text-white font-semibold rounded text-xs shadow-xs transition flex items-center gap-1.5 cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Apply to Chart</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
