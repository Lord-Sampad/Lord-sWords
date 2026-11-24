import React, { useState, useMemo, useEffect } from 'react';
import { X, Check, Code, Sparkles, BookOpen, AlertCircle } from 'lucide-react';
import katex from 'katex';

interface EquationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInsert: (equationHtml: string) => void;
}

interface MathFormulaPreset {
  id: string;
  name: string;
  latex: string;
  category: 'algebra' | 'calculus' | 'geometry' | 'physics' | 'advanced';
}

const FORMULA_PRESETS: MathFormulaPreset[] = [
  {
    id: 'quadratic',
    name: 'Quadratic Formula',
    latex: 'x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}',
    category: 'algebra',
  },
  {
    id: 'pythagorean',
    name: 'Pythagorean Theorem',
    latex: 'a^2 + b^2 = c^2',
    category: 'geometry',
  },
  {
    id: 'circle_area',
    name: 'Area of a Circle',
    latex: 'A = \\pi r^2',
    category: 'geometry',
  },
  {
    id: 'binomial',
    name: 'Binomial Expansion',
    latex: '(x + a)^n = \\sum_{k=0}^{n} \\binom{n}{k} x^k a^{n-k}',
    category: 'algebra',
  },
  {
    id: 'euler',
    name: "Euler's Identity",
    latex: 'e^{i\\pi} + 1 = 0',
    category: 'algebra',
  },
  {
    id: 'derivative',
    name: 'Definition of Derivative',
    latex: "f'(x) = \\lim_{h \\to 0} \\frac{f(x+h) - f(x)}{h}",
    category: 'calculus',
  },
  {
    id: 'integral',
    name: 'Fundamental Theorem of Calculus',
    latex: '\\int_{a}^{b} f(x)\\,dx = F(b) - F(a)',
    category: 'calculus',
  },
  {
    id: 'einstein',
    name: 'Mass-Energy Equivalence',
    latex: 'E = mc^2',
    category: 'physics',
  },
  {
    id: 'gaussian',
    name: 'Gaussian Normal Distribution',
    latex: 'f(x) = \\frac{1}{\\sigma \\sqrt{2\\pi}} e^{-\\frac{1}{2}\\left(\\frac{x-\\mu}{\\sigma}\\right)^2}',
    category: 'algebra',
  },
  {
    id: 'matrix',
    name: '2×2 Transformation Matrix',
    latex: '\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}',
    category: 'advanced',
  },
  {
    id: 'cauchy_schwarz',
    name: 'Cauchy-Schwarz Inequality',
    latex: '\\left( \\sum_{k=1}^n a_k b_k \\right)^2 \\leq \\left( \\sum_{k=1}^n a_k^2 \\right) \\left( \\sum_{k=1}^n b_k^2 \\right)',
    category: 'advanced',
  },
  {
    id: 'wave_equation',
    name: 'Wave Equation',
    latex: '\\frac{\\partial^2 u}{\\partial t^2} = c^2 \\nabla^2 u',
    category: 'physics',
  },
];

const QUICK_LATEX_HELPERS = [
  { label: 'Fraction', insert: '\\frac{a}{b}' },
  { label: 'Square Root', insert: '\\sqrt{x}' },
  { label: 'Exponent', insert: 'x^{2}' },
  { label: 'Subscript', insert: 'x_{i}' },
  { label: 'Integral', insert: '\\int_{a}^{b} f(x)\\,dx' },
  { label: 'Sum', insert: '\\sum_{k=1}^{n}' },
  { label: 'Limit', insert: '\\lim_{x \\to \\infty}' },
  { label: 'π', insert: '\\pi' },
  { label: 'θ', insert: '\\theta' },
  { label: 'α', insert: '\\alpha' },
  { label: 'β', insert: '\\beta' },
  { label: '±', insert: '\\pm' },
  { label: '×', insert: '\\times' },
  { label: '÷', insert: '\\div' },
  { label: '≤', insert: '\\leq' },
  { label: '≥', insert: '\\geq' },
  { label: '≠', insert: '\\neq' },
  { label: '∞', insert: '\\infty' },
  { label: 'Partial ∂', insert: '\\partial' },
  { label: 'Vector →', insert: '\\vec{v}' },
  { label: 'Matrix', insert: '\\begin{matrix} a & b \\\\ c & d \\end{matrix}' },
];

export const EquationModal: React.FC<EquationModalProps> = ({ isOpen, onClose, onInsert }) => {
  const [latexInput, setLatexInput] = useState<string>(FORMULA_PRESETS[0].latex);
  const [selectedPresetId, setSelectedPresetId] = useState<string>(FORMULA_PRESETS[0].id);
  const [equationStyle, setEquationStyle] = useState<'display' | 'inline'>('display');
  const [activeTab, setActiveTab] = useState<'presets' | 'custom'>('presets');

  useEffect(() => {
    if (isOpen) {
      if (!selectedPresetId) {
        setSelectedPresetId(FORMULA_PRESETS[0].id);
        setLatexInput(FORMULA_PRESETS[0].latex);
      }
    }
  }, [isOpen, selectedPresetId]);

  // Render LaTeX via KaTeX safely
  const { renderedPreview, renderError } = useMemo(() => {
    try {
      const html = katex.renderToString(latexInput || 'f(x)', {
        displayMode: equationStyle === 'display',
        throwOnError: true,
      });
      return { renderedPreview: html, renderError: null };
    } catch (err: any) {
      // Fallback with throwOnError false
      try {
        const fallback = katex.renderToString(latexInput || 'f(x)', {
          displayMode: equationStyle === 'display',
          throwOnError: false,
        });
        return { renderedPreview: fallback, renderError: err?.message || 'Syntax error' };
      } catch (e: any) {
        return { renderedPreview: '', renderError: e?.message || 'Invalid LaTeX syntax' };
      }
    }
  }, [latexInput, equationStyle]);

  if (!isOpen) return null;

  const handleSelectPreset = (preset: MathFormulaPreset) => {
    setSelectedPresetId(preset.id);
    setLatexInput(preset.latex);
  };

  const handleInsertSnippet = (snippet: string) => {
    setLatexInput((prev) => (prev ? `${prev} ${snippet}` : snippet));
  };

  const handleInsert = () => {
    const trimmed = latexInput.trim();
    if (!trimmed) return;

    try {
      const renderedMath = katex.renderToString(trimmed, {
        displayMode: equationStyle === 'display',
        throwOnError: false,
      });

      const escapedLatex = encodeURIComponent(trimmed);

      let containerHtml = '';
      if (equationStyle === 'display') {
        containerHtml = `
          <div class="doc-math-equation docx-equation my-4 text-center select-all" data-latex="${escapedLatex}" contenteditable="false" style="text-align: center; margin: 16px auto; padding: 12px 20px; background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 6px; box-shadow: 0 1px 3px rgba(0,0,0,0.03); max-width: 95%;">
            ${renderedMath}
          </div>
          <p><br/></p>
        `;
      } else {
        containerHtml = `
          <span class="doc-math-inline docx-equation inline-block select-all" data-latex="${escapedLatex}" contenteditable="false" style="display: inline-block; vertical-align: middle; padding: 1px 6px; margin: 0 2px; background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 4px;">
            ${renderedMath}
          </span>&nbsp;
        `;
      }

      onInsert(containerHtml);
      onClose();
    } catch (e) {
      console.error('Failed to render KaTeX formula:', e);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs select-none">
      <div className="bg-white dark:bg-[#1E1E1E] text-slate-800 dark:text-slate-100 rounded-xl shadow-2xl border border-slate-300 dark:border-[#383838] w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-[90vh]">
        {/* Titlebar */}
        <div className="bg-dialog-header-bg text-dialog-header-text border-b border-dialog-border px-4 py-2.5 flex items-center justify-between shrink-0 select-none">
          <div className="flex items-center gap-2">
            <span className="font-serif font-bold text-base leading-none text-brand-primary">∑</span>
            <span className="font-semibold text-xs tracking-wide">LaTeX Math Equation Editor</span>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded text-dialog-text-muted hover:text-dialog-text hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode & Category Tabs */}
        <div className="bg-slate-100 px-4 pt-2 border-b border-slate-200 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-1">
            <button
              onClick={() => setActiveTab('presets')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-t-md transition flex items-center gap-1.5 ${
                activeTab === 'presets'
                  ? 'bg-white text-[#185ABD] border-t border-x border-slate-200 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Standard Formulas</span>
            </button>
            <button
              onClick={() => setActiveTab('custom')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-t-md transition flex items-center gap-1.5 ${
                activeTab === 'custom'
                  ? 'bg-white text-[#185ABD] border-t border-x border-slate-200 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Code className="w-3.5 h-3.5" />
              <span>LaTeX Code Editor</span>
            </button>
          </div>

          <div className="flex items-center gap-2 pb-1 text-xs">
            <span className="text-slate-500 font-medium">Layout:</span>
            <button
              onClick={() => setEquationStyle('display')}
              className={`px-2.5 py-1 rounded text-[11px] font-medium transition flex items-center gap-1 cursor-pointer ${
                equationStyle === 'display'
                  ? 'bg-[#185ABD] text-white shadow-2xs font-semibold'
                  : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-200'
              }`}
            >
              {equationStyle === 'display' && <Check className="w-3 h-3 text-white" />}
              <span>Display (Centered Block)</span>
            </button>
            <button
              onClick={() => setEquationStyle('inline')}
              className={`px-2.5 py-1 rounded text-[11px] font-medium transition flex items-center gap-1 cursor-pointer ${
                equationStyle === 'inline'
                  ? 'bg-[#185ABD] text-white shadow-2xs font-semibold'
                  : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-200'
              }`}
            >
              {equationStyle === 'inline' && <Check className="w-3 h-3 text-white" />}
              <span>Inline (In-text)</span>
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-4 overflow-y-auto space-y-4 flex-1 text-xs">
          {/* Preset Formulas Gallery */}
          {activeTab === 'presets' && (
            <div>
              <label className="block text-slate-700 font-semibold mb-1.5 uppercase tracking-wider text-[10px]">
                Select a Standard Equation:
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-44 overflow-y-auto p-1 bg-slate-50 border border-slate-200 rounded-lg dark:bg-[#252526] dark:border-slate-700">
                {FORMULA_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    onClick={() => handleSelectPreset(preset)}
                    className={`relative p-2 rounded-md border text-left transition flex flex-col justify-between group cursor-pointer ${
                      selectedPresetId === preset.id
                        ? 'bg-blue-50/90 border-[#185ABD] ring-2 ring-[#185ABD]/30 font-semibold'
                        : 'bg-white border-slate-200 hover:border-blue-400 hover:bg-slate-50'
                    }`}
                  >
                    {selectedPresetId === preset.id && (
                      <Check className="w-3.5 h-3.5 text-[#185ABD] absolute top-1.5 right-1.5" />
                    )}
                    <span className="font-semibold text-slate-800 text-[11px] group-hover:text-[#185ABD] truncate pr-4">
                      {preset.name}
                    </span>
                    <span className="font-mono text-[9.5px] text-slate-400 truncate mt-1">
                      {preset.latex}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quick LaTeX Symbols / Helpers */}
          <div>
            <label className="block text-slate-700 font-semibold mb-1 uppercase tracking-wider text-[10px]">
              Quick LaTeX Math Elements (Click to Insert):
            </label>
            <div className="flex flex-wrap gap-1 p-1.5 bg-slate-50 border border-slate-200 rounded-lg max-h-24 overflow-y-auto dark:bg-[#252526] dark:border-slate-700">
              {QUICK_LATEX_HELPERS.map((h) => (
                <button
                  key={h.label}
                  type="button"
                  onClick={() => handleInsertSnippet(h.insert)}
                  className="px-2 py-1 bg-white hover:bg-blue-50 hover:text-[#185ABD] border border-slate-200 rounded text-[11px] font-mono transition shadow-2xs"
                  title={`Insert ${h.insert}`}
                >
                  {h.label}
                </button>
              ))}
            </div>
          </div>

          {/* LaTeX Input Box */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-slate-700 font-semibold uppercase tracking-wider text-[10px]">
                LaTeX Math Expression:
              </label>
              <span className="text-[10px] text-slate-400 font-mono">KaTeX Engine Active</span>
            </div>
            <textarea
              value={latexInput}
              onChange={(e) => setLatexInput(e.target.value)}
              placeholder="e.g. \int_{0}^{\infty} e^{-x^2} dx = \frac{\sqrt{\pi}}{2}"
              rows={3}
              className="w-full font-mono text-xs px-3 py-2 border border-slate-300 rounded-lg outline-none focus:border-[#185ABD] focus:ring-1 focus:ring-[#185ABD] bg-white dark:bg-[#202020] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-[#383838] text-slate-900 resize-none shadow-2xs"
            />
            {renderError && (
              <div className="flex items-center gap-1.5 text-amber-700 bg-amber-50 border border-amber-200 px-2 py-1 rounded text-[11px] mt-1">
                <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span className="truncate">{renderError}</span>
              </div>
            )}
          </div>

          {/* Live KaTeX Rendered Math Preview */}
          <div>
            <label className="block text-slate-700 font-semibold mb-1 uppercase tracking-wider text-[10px] flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-blue-500" />
              <span>Live Rendered Math Preview:</span>
            </label>
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-center min-h-[70px] overflow-x-auto shadow-inner text-slate-900 dark:bg-[#252526] dark:border-slate-700">
              {renderedPreview ? (
                <div
                  dangerouslySetInnerHTML={{ __html: renderedPreview }}
                  className="text-base select-none"
                />
              ) : (
                <span className="text-slate-400 italic">Enter LaTeX math above to see rendered preview</span>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-50 border-t border-slate-200 px-4 py-2.5 flex items-center justify-between shrink-0 dark:bg-[#252526] dark:border-slate-700">
          <span className="text-[11px] text-slate-500">
            Word 365 Math will be inserted at your current cursor position.
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-200 rounded transition"
            >
              Cancel
            </button>
            <button
              onClick={handleInsert}
              disabled={!latexInput.trim()}
              className="px-4 py-1.5 text-xs font-semibold bg-[#185ABD] dark:bg-[#2B2B2B] text-white dark:border-b dark:border-[#383838] hover:bg-[#104A9B] text-white rounded shadow-sm flex items-center gap-1.5 transition disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Insert Equation</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
