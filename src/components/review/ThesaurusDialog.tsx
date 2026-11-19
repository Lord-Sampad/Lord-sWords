import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  Search,
  X,
  Copy,
  Check,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';

const EXTENDED_SYNONYMS: Record<string, { synonyms: string[]; antonyms?: string[]; partOfSpeech?: string }> = {
  good: {
    synonyms: ['excellent', 'superior', 'commendable', 'virtuous', 'skillful', 'proficient', 'favorable', 'positive', 'splendid', 'admirable'],
    antonyms: ['bad', 'poor', 'inferior', 'terrible'],
    partOfSpeech: 'adjective',
  },
  bad: {
    synonyms: ['poor', 'inferior', 'substandard', 'defective', 'unfavorable', 'adverse', 'dreadful', 'awful', 'abysmal'],
    antonyms: ['good', 'great', 'superior'],
    partOfSpeech: 'adjective',
  },
  great: {
    synonyms: ['magnificent', 'outstanding', 'distinguished', 'exceptional', 'grand', 'imposing', 'prominent', 'remarkable'],
    antonyms: ['ordinary', 'minor', 'unremarkable'],
    partOfSpeech: 'adjective',
  },
  big: {
    synonyms: ['large', 'substantial', 'massive', 'colossal', 'extensive', 'enormous', 'immense', 'voluminous', 'gigantic'],
    antonyms: ['small', 'tiny', 'compact', 'diminutive'],
    partOfSpeech: 'adjective',
  },
  small: {
    synonyms: ['compact', 'minor', 'modest', 'diminutive', 'petite', 'minute', 'slender', 'miniature'],
    antonyms: ['big', 'large', 'massive'],
    partOfSpeech: 'adjective',
  },
  fast: {
    synonyms: ['rapid', 'swift', 'speedy', 'brisk', 'expeditious', 'accelerated', 'prompt', 'fleeting'],
    antonyms: ['slow', 'sluggish', 'gradual'],
    partOfSpeech: 'adjective',
  },
  slow: {
    synonyms: ['sluggish', 'gradual', 'leisurely', 'unhurried', 'deliberate', 'steady', 'ponderous'],
    antonyms: ['fast', 'rapid', 'quick'],
    partOfSpeech: 'adjective',
  },
  important: {
    synonyms: ['crucial', 'vital', 'essential', 'paramount', 'significant', 'imperative', 'momentous', 'pivotal', 'indispensable'],
    antonyms: ['trivial', 'unimportant', 'insignificant'],
    partOfSpeech: 'adjective',
  },
  create: {
    synonyms: ['generate', 'develop', 'produce', 'compose', 'originate', 'construct', 'fabricate', 'formulate', 'design'],
    antonyms: ['destroy', 'dismantle', 'ruin'],
    partOfSpeech: 'verb',
  },
  change: {
    synonyms: ['alter', 'modify', 'transform', 'adjust', 'revise', 'convert', 'remodel', 'adapt', 'evolve'],
    antonyms: ['preserve', 'maintain', 'retain'],
    partOfSpeech: 'verb',
  },
  help: {
    synonyms: ['assist', 'support', 'aid', 'facilitate', 'serve', 'bolster', 'reinforce', 'accommodate'],
    antonyms: ['hinder', 'impede', 'obstruct'],
    partOfSpeech: 'verb',
  },
  show: {
    synonyms: ['demonstrate', 'display', 'illustrate', 'exhibit', 'reveal', 'manifest', 'indicate', 'present'],
    antonyms: ['hide', 'conceal', 'mask'],
    partOfSpeech: 'verb',
  },
  use: {
    synonyms: ['utilize', 'employ', 'apply', 'adopt', 'operate', 'exercise', 'wield', 'harness'],
    antonyms: ['ignore', 'discard', 'neglect'],
    partOfSpeech: 'verb',
  },
  make: {
    synonyms: ['produce', 'create', 'construct', 'assemble', 'form', 'build', 'fashion', 'prepare'],
    antonyms: ['destroy', 'demolish'],
    partOfSpeech: 'verb',
  },
  start: {
    synonyms: ['commence', 'initiate', 'launch', 'embark', 'originate', 'inaugurate', 'trigger', 'kickoff'],
    antonyms: ['finish', 'end', 'conclude'],
    partOfSpeech: 'verb',
  },
  think: {
    synonyms: ['ponder', 'consider', 'contemplate', 'reflect', 'deliberate', 'meditate', 'reason', 'speculate'],
    partOfSpeech: 'verb',
  },
  work: {
    synonyms: ['labor', 'operate', 'function', 'perform', 'strive', 'endeavor', 'toil', 'execute'],
    partOfSpeech: 'verb / noun',
  },
  smart: {
    synonyms: ['intelligent', 'astute', 'clever', 'brilliant', 'sharp', 'shrewd', 'sagacious', 'ingenious'],
    antonyms: ['foolish', 'unwise'],
    partOfSpeech: 'adjective',
  },
  beautiful: {
    synonyms: ['gorgeous', 'stunning', 'attractive', 'exquisite', 'alluring', 'splendid', 'magnificent', 'radiant'],
    antonyms: ['ugly', 'plain', 'unattractive'],
    partOfSpeech: 'adjective',
  },
  difficult: {
    synonyms: ['arduous', 'challenging', 'demanding', 'formidable', 'strenuous', 'intricate', 'onerous', 'complex'],
    antonyms: ['easy', 'simple', 'effortless'],
    partOfSpeech: 'adjective',
  },
  happy: {
    synonyms: ['joyful', 'cheerful', 'delighted', 'content', 'elated', 'ecstatic', 'jubilant', 'gleeful'],
    antonyms: ['sad', 'depressed', 'gloomy'],
    partOfSpeech: 'adjective',
  },
};

export interface ThesaurusDialogProps {
  onInsertWord?: (word: string) => void;
}

export const ThesaurusDialog: React.FC<ThesaurusDialogProps> = ({ onInsertWord }) => {
  const {
    isThesaurusDialogOpen,
    thesaurusInitialWord,
    setThesaurusDialogOpen,
  } = useDocumentStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [copiedWord, setCopiedWord] = useState<string | null>(null);

  useEffect(() => {
    if (isThesaurusDialogOpen) {
      setSearchQuery((thesaurusInitialWord || 'important').trim());
    }
  }, [isThesaurusDialogOpen, thesaurusInitialWord]);

  if (!isThesaurusDialogOpen) return null;

  const currentWordKey = searchQuery.toLowerCase().trim();
  const matchedData = EXTENDED_SYNONYMS[currentWordKey] || {
    synonyms: [
      `synonym of "${searchQuery}"`,
      `equivalent of "${searchQuery}"`,
      `alternative expression for "${searchQuery}"`,
      `correlative of "${searchQuery}"`,
    ],
    partOfSpeech: 'word / expression',
  };

  const handleSelectWord = (word: string) => {
    if (onInsertWord) {
      onInsertWord(word);
    }
    setThesaurusDialogOpen(false);
  };

  const handleCopyWord = (word: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard?.writeText(word);
    setCopiedWord(word);
    setTimeout(() => setCopiedWord(null), 1500);
  };

  return (
    <div
      className="fixed inset-0 bg-black/45 backdrop-blur-2xs flex items-center justify-center z-50 p-4 animate-in fade-in duration-100 select-none"
      onClick={() => setThesaurusDialogOpen(false)}
    >
      <div
        className="bg-surface-primary rounded-xl shadow-2xl border border-surface-border w-full max-w-md overflow-hidden text-surface-text animate-in zoom-in-95 duration-150 flex flex-col max-h-[80vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-surface-border bg-surface-secondary flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-950/60 text-brand-primary flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-surface-text">Word Thesaurus</h2>
              <p className="text-[11px] text-surface-text-muted">
                Explore synonyms, antonyms, and alternative phrasing
              </p>
            </div>
          </div>
          <button
            onClick={() => setThesaurusDialogOpen(false)}
            className="p-1.5 rounded-md hover:bg-surface-hover text-surface-text-muted hover:text-surface-text transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search Bar */}
        <div className="p-4 border-b border-surface-border bg-surface-secondary/30 shrink-0">
          <div className="relative flex items-center">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search word or phrase..."
              autoFocus
              className="w-full bg-surface-primary border border-surface-border rounded-lg pl-9 pr-3 py-1.5 text-xs outline-none focus:border-brand-primary"
            />
            <Search className="w-4 h-4 text-surface-text-muted absolute left-3" />
          </div>
        </div>

        {/* Content Body */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1 text-xs">
          {/* Main Word Card */}
          <div className="p-3.5 rounded-lg border border-surface-border bg-surface-secondary/50 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-sm text-surface-text capitalize">{searchQuery || 'Word'}</h3>
              <span className="text-[10px] text-surface-text-muted italic block">
                {matchedData.partOfSpeech || 'general term'}
              </span>
            </div>
            <span className="text-[11px] text-brand-primary font-medium bg-brand-primary/10 px-2 py-0.5 rounded-full">
              {matchedData.synonyms.length} synonyms
            </span>
          </div>

          {/* Synonyms List */}
          <div>
            <span className="text-[11px] font-semibold text-surface-text-muted uppercase tracking-wider block mb-2">
              Synonyms (Click to insert):
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {matchedData.synonyms.map((syn, idx) => (
                <div
                  key={idx}
                  onClick={() => handleSelectWord(syn)}
                  className="px-2.5 py-1.5 rounded-md border border-surface-border bg-surface-primary hover:border-brand-primary hover:bg-brand-primary/5 text-surface-text flex items-center justify-between cursor-pointer transition group"
                  title={`Click to insert "${syn}" into document`}
                >
                  <span className="truncate group-hover:text-brand-primary font-medium">{syn}</span>
                  <button
                    onClick={(e) => handleCopyWord(syn, e)}
                    className="p-1 text-surface-text-muted hover:text-surface-text transition"
                    title="Copy word"
                  >
                    {copiedWord === syn ? (
                      <Check className="w-3 h-3 text-emerald-600" />
                    ) : (
                      <Copy className="w-3 h-3 opacity-0 group-hover:opacity-100" />
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Antonyms if available */}
          {matchedData.antonyms && matchedData.antonyms.length > 0 && (
            <div>
              <span className="text-[11px] font-semibold text-surface-text-muted uppercase tracking-wider block mb-2">
                Antonyms (Opposites):
              </span>
              <div className="flex flex-wrap gap-1.5">
                {matchedData.antonyms.map((ant, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSelectWord(ant)}
                    className="px-2.5 py-1 rounded-md border border-surface-border bg-surface-secondary text-surface-text hover:border-brand-primary text-xs cursor-pointer transition"
                    title={`Click to insert "${ant}" into document`}
                  >
                    {ant}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-surface-border bg-surface-secondary flex items-center justify-between shrink-0">
          <span className="text-[10px] text-surface-text-muted">
            Press Shift+F7 to open Thesaurus anytime
          </span>
          <button
            onClick={() => setThesaurusDialogOpen(false)}
            className="px-4 py-1.5 bg-surface-primary border border-surface-border hover:bg-surface-hover text-surface-text rounded-md text-xs font-medium cursor-pointer transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
