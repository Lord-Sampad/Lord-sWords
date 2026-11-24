import React, { useState } from 'react';
import { X, Table, Check, Plus, Trash2 } from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';

export const ChartDataModal: React.FC<{ onApplyChartData?: (categories: string[], series: any[]) => void }> = ({
  onApplyChartData,
}) => {
  const { isChartDataEditorOpen, setChartDataEditorOpen, chartData, setChartData } = useDocumentStore();

  const [categories, setCategories] = useState<string[]>(chartData?.categories || ['Q1', 'Q2', 'Q3', 'Q4']);
  const [series, setSeries] = useState(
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
    setSeries(series.map((s) => ({ ...s, values: [...s.values, 3.0] })));
  };

  const removeCategory = (cIdx: number) => {
    if (categories.length <= 2) return;
    setCategories(categories.filter((_, i) => i !== cIdx));
    setSeries(series.map((s) => ({ ...s, values: s.values.filter((_, i) => i !== cIdx) })));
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
        className="bg-white dark:bg-[#202020] text-slate-800 dark:text-slate-100 border border-slate-300 dark:border-[#383838] rounded shadow-2xl w-[520px] max-w-[95vw] text-xs flex flex-col overflow-hidden"
      >
        {/* Titlebar */}
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-dialog-border bg-dialog-header-bg text-dialog-header-text select-none">
          <div className="flex items-center gap-2">
            <Table className="w-4 h-4 text-brand-primary shrink-0" />
            <span className="font-semibold text-xs tracking-wide">Chart Data Editor</span>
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
        <div className="p-3 overflow-auto max-h-[380px]">
          <div className="border border-slate-300 rounded overflow-hidden">
            <table className="w-full border-collapse text-left font-sans text-xs">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-300">
                  <th className="p-2 border-r border-slate-300 w-24 font-semibold text-slate-600">Category</th>
                  {series.map((s, sIdx) => (
                    <th key={sIdx} className="p-1.5 border-r border-slate-300">
                      <div className="flex items-center gap-1">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: s.color }} />
                        <input
                          type="text"
                          value={s.name}
                          onChange={(e) => handleSeriesNameChange(sIdx, e.target.value)}
                          className="w-20 font-semibold px-1 py-0.5 bg-white border border-slate-300 rounded text-xs"
                        />
                      </div>
                    </th>
                  ))}
                  <th className="p-1 text-center w-8"></th>
                </tr>
              </thead>
              <tbody>
                {categories.map((cat, cIdx) => (
                  <tr key={cIdx} className="border-b border-slate-200 hover:bg-slate-50 dark:bg-[#252526] dark:border-slate-700">
                    <td className="p-1.5 border-r border-slate-300">
                      <input
                        type="text"
                        value={cat}
                        onChange={(e) => handleCategoryChange(cIdx, e.target.value)}
                        className="w-full px-1.5 py-0.5 border border-slate-200 rounded font-medium text-xs"
                      />
                    </td>
                    {series.map((s, sIdx) => (
                      <td key={sIdx} className="p-1.5 border-r border-slate-300">
                        <input
                          type="number"
                          step={0.1}
                          value={s.values[cIdx] ?? 0}
                          onChange={(e) => handleValueChange(sIdx, cIdx, e.target.value)}
                          className="w-full px-1.5 py-0.5 border border-slate-200 rounded font-mono text-xs text-right"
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

          <div className="mt-2 flex justify-start">
            <button
              onClick={addCategory}
              className="flex items-center gap-1 text-[11px] font-medium text-emerald-700 hover:bg-emerald-50 px-2 py-1 rounded transition border border-emerald-200"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Category Row</span>
            </button>
          </div>
        </div>

        {/* Footer actions */}
        <div className="flex items-center justify-between px-3.5 py-2.5 bg-slate-50 border-t border-slate-200 dark:bg-[#252526] dark:border-slate-700">
          <span className="text-[11px] text-slate-500">Changes update the active chart in real-time.</span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setChartDataEditorOpen(false)}
              className="px-3 py-1.5 border border-slate-300 text-slate-700 hover:bg-slate-100 rounded text-xs transition"
            >
              Cancel
            </button>
            <button
              onClick={handleApply}
              className="px-4 py-1.5 bg-[#107C41] hover:bg-[#0B5C30] text-white font-medium rounded text-xs shadow-xs transition flex items-center gap-1.5"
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
