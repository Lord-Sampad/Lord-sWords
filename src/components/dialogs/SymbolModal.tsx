import React, { useState } from 'react';
import { X, Search, Check } from 'lucide-react';

interface SymbolModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInsertSymbol: (symbol: string) => void;
}

interface SymbolCategory {
  name: string;
  symbols: { char: string; desc: string }[];
}

const SYMBOL_CATEGORIES: SymbolCategory[] = [
  {
    name: 'Common & Currency',
    symbols: [
      { char: '©', desc: 'Copyright' },
      { char: '®', desc: 'Registered' },
      { char: '™', desc: 'Trademark' },
      { char: '€', desc: 'Euro' },
      { char: '£', desc: 'Pound' },
      { char: '¥', desc: 'Yen' },
      { char: '$', desc: 'Dollar' },
      { char: '¢', desc: 'Cent' },
      { char: '₹', desc: 'Indian Rupee' },
      { char: '₽', desc: 'Ruble' },
      { char: '₩', desc: 'Won' },
      { char: '₿', desc: 'Bitcoin' },
      { char: '§', desc: 'Section' },
      { char: '¶', desc: 'Pilcrow / Paragraph' },
      { char: '•', desc: 'Bullet Point' },
      { char: '†', desc: 'Dagger' },
      { char: '‡', desc: 'Double Dagger' },
      { char: '°', desc: 'Degree' },
    ],
  },
  {
    name: 'Math & Logic',
    symbols: [
      { char: '±', desc: 'Plus-minus' },
      { char: '≠', desc: 'Not equal' },
      { char: '≤', desc: 'Less than or equal' },
      { char: '≥', desc: 'Greater than or equal' },
      { char: '÷', desc: 'Division' },
      { char: '×', desc: 'Multiplication' },
      { char: '∞', desc: 'Infinity' },
      { char: '√', desc: 'Square root' },
      { char: '∑', desc: 'Summation' },
      { char: '∫', desc: 'Integral' },
      { char: '≈', desc: 'Approximately equal' },
      { char: '≡', desc: 'Identical to' },
      { char: '∝', desc: 'Proportional to' },
      { char: '∇', desc: 'Nabla / Del' },
      { char: '∠', desc: 'Angle' },
      { char: '⊥', desc: 'Perpendicular' },
      { char: '∴', desc: 'Therefore' },
      { char: '∵', desc: 'Because' },
      { char: '∈', desc: 'Element of' },
      { char: '∉', desc: 'Not element of' },
      { char: '⊂', desc: 'Subset of' },
      { char: '∩', desc: 'Intersection' },
      { char: '∪', desc: 'Union' },
    ],
  },
  {
    name: 'Greek Alphabet',
    symbols: [
      { char: 'α', desc: 'Alpha' },
      { char: 'β', desc: 'Beta' },
      { char: 'γ', desc: 'Gamma' },
      { char: 'δ', desc: 'Delta' },
      { char: 'ε', desc: 'Epsilon' },
      { char: 'θ', desc: 'Theta' },
      { char: 'λ', desc: 'Lambda' },
      { char: 'μ', desc: 'Mu' },
      { char: 'π', desc: 'Pi' },
      { char: 'σ', desc: 'Sigma' },
      { char: 'φ', desc: 'Phi' },
      { char: 'ψ', desc: 'Psi' },
      { char: 'ω', desc: 'Omega' },
      { char: 'Δ', desc: 'Delta (Upper)' },
      { char: 'Θ', desc: 'Theta (Upper)' },
      { char: 'Λ', desc: 'Lambda (Upper)' },
      { char: 'Σ', desc: 'Sigma (Upper)' },
      { char: 'Φ', desc: 'Phi (Upper)' },
      { char: 'Ψ', desc: 'Psi (Upper)' },
      { char: 'Ω', desc: 'Omega (Upper)' },
    ],
  },
  {
    name: 'Arrows',
    symbols: [
      { char: '←', desc: 'Left arrow' },
      { char: '→', desc: 'Right arrow' },
      { char: '↑', desc: 'Up arrow' },
      { char: '↓', desc: 'Down arrow' },
      { char: '↔', desc: 'Left right arrow' },
      { char: '↕', desc: 'Up down arrow' },
      { char: '⇐', desc: 'Double left arrow' },
      { char: '⇒', desc: 'Double right arrow' },
      { char: '⇔', desc: 'Double left right arrow' },
      { char: '↗', desc: 'North east arrow' },
      { char: '↘', desc: 'South east arrow' },
      { char: '↙', desc: 'South west arrow' },
      { char: '↖', desc: 'North west arrow' },
    ],
  },
  {
    name: 'Typography',
    symbols: [
      { char: '—', desc: 'Em dash' },
      { char: '–', desc: 'En dash' },
      { char: '…', desc: 'Ellipsis' },
      { char: '“', desc: 'Left double quote' },
      { char: '”', desc: 'Right double quote' },
      { char: '‘', desc: 'Left single quote' },
      { char: '’', desc: 'Right single quote' },
      { char: '«', desc: 'Left guillemet' },
      { char: '»', desc: 'Right guillemet' },
      { char: '‰', desc: 'Per mille' },
      { char: '№', desc: 'Numero sign' },
      { char: '℠', desc: 'Service mark' },
    ],
  },
];

export const SymbolModal: React.FC<SymbolModalProps> = ({ isOpen, onClose, onInsertSymbol }) => {
  const [activeTab, setActiveTab] = useState(SYMBOL_CATEGORIES[0].name);
  const [search, setSearch] = useState('');

  if (!isOpen) return null;

  const handleSelect = (char: string) => {
    onInsertSymbol(char);
    onClose();
  };

  const currentCategory = SYMBOL_CATEGORIES.find((c) => c.name === activeTab) || SYMBOL_CATEGORIES[0];

  const filteredSymbols = search.trim()
    ? SYMBOL_CATEGORIES.flatMap((c) => c.symbols).filter(
        (s) =>
          s.desc.toLowerCase().includes(search.toLowerCase()) ||
          s.char.includes(search)
      )
    : currentCategory.symbols;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs select-none">
      <div className="bg-white dark:bg-[#1E1E1E] text-slate-800 dark:text-slate-100 rounded-lg shadow-2xl border border-slate-300 dark:border-[#383838] w-full max-w-xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="bg-dialog-header-bg text-dialog-header-text border-b border-dialog-border px-4 py-2.5 flex items-center justify-between select-none">
          <div className="flex items-center gap-2">
            <span className="font-serif font-bold text-base leading-none text-brand-primary">Ω</span>
            <span className="font-semibold text-xs tracking-wide">Special Symbol Character Map</span>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded text-dialog-text-muted hover:text-dialog-text hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search & Tabs */}
        <div className="p-3 bg-slate-50 border-b border-slate-200 space-y-2 dark:bg-[#252526] dark:border-slate-700">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search symbols by name (e.g. copyright, degree, alpha)..."
              className="w-full text-xs pl-8 pr-3 py-1.5 border border-slate-300 rounded bg-white dark:bg-[#202020] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-[#383838] outline-none focus:border-[#185ABD]"
            />
          </div>

          {!search && (
            <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
              {SYMBOL_CATEGORIES.map((cat) => (
                <button
                  key={cat.name}
                  onClick={() => setActiveTab(cat.name)}
                  className={`px-2.5 py-1 text-xs rounded whitespace-nowrap transition flex items-center gap-1 cursor-pointer ${
                    activeTab === cat.name
                      ? 'bg-[#185ABD] text-white font-medium shadow-2xs'
                      : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {activeTab === cat.name && <Check className="w-3 h-3 text-white" />}
                  <span>{cat.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Symbol Grid */}
        <div className="p-4 max-h-[320px] overflow-y-auto">
          <div className="grid grid-cols-6 sm:grid-cols-8 gap-2">
            {filteredSymbols.map((item, idx) => (
              <button
                key={idx}
                onClick={() => handleSelect(item.char)}
                title={`${item.desc} (${item.char})`}
                className="h-11 rounded border border-slate-200 hover:border-[#185ABD] hover:bg-blue-50/80 bg-white flex flex-col items-center justify-center transition shadow-2xs group cursor-pointer"
              >
                <span className="font-serif text-lg text-slate-800 group-hover:text-[#185ABD] group-hover:scale-110 transition">
                  {item.char}
                </span>
                <span className="text-[9px] text-slate-400 truncate w-full px-1 text-center font-sans">
                  {item.desc}
                </span>
              </button>
            ))}
          </div>

          {filteredSymbols.length === 0 && (
            <div className="py-12 text-center text-slate-400 text-xs">
              No matching symbols found for "{search}".
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-slate-50 border-t border-slate-200 px-4 py-2.5 flex items-center justify-between text-xs text-slate-500 dark:bg-[#252526] dark:border-slate-700">
          <span>Click any symbol to insert directly at the cursor location.</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-xs text-slate-600 hover:bg-slate-200 rounded transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
