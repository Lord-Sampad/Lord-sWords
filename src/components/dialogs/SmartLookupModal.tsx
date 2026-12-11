import React, { useState, useEffect } from 'react';
import { X, Search, BookOpen, Globe, Quote, Plus, ExternalLink, Bookmark, Sparkles, GraduationCap, Check } from 'lucide-react';
import { TauriDocxService } from '../../services/tauriDocxService';
import { useDocumentStore } from '../../store/documentStore';

interface SmartLookupModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialQuery?: string;
  defaultTab?: 'smart_lookup' | 'researcher';
}

interface DefinitionResult {
  word: string;
  phonetic: string;
  partOfSpeech: string;
  definition: string;
  example?: string;
  synonyms?: string[];
}

interface ResearchArticle {
  id: string;
  title: string;
  authors: string;
  year: string;
  source: string;
  summary: string;
}

export const SmartLookupModal: React.FC<SmartLookupModalProps> = ({
  isOpen,
  onClose,
  initialQuery = '',
  defaultTab = 'smart_lookup',
}) => {
  const [activeTab, setActiveTab] = useState<'smart_lookup' | 'researcher'>(defaultTab);
  const [query, setQuery] = useState(initialQuery || '');
  const [loading, setLoading] = useState(false);
  const [definition, setDefinition] = useState<DefinitionResult | null>(null);
  const [wikiSnippet, setWikiSnippet] = useState<string>('');
  const [articles, setArticles] = useState<ResearchArticle[]>([]);

  useEffect(() => {
    if (isOpen) {
      const selected = TauriDocxService.getSelectedText().trim();
      const initial = selected || initialQuery || 'intelligence';
      setQuery(initial);
      executeLookup(initial, defaultTab);
      setActiveTab(defaultTab);
    }
  }, [isOpen, initialQuery, defaultTab]);

  if (!isOpen) return null;

  const executeLookup = (searchTerm: string, mode: 'smart_lookup' | 'researcher') => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return;
    setLoading(true);

    setTimeout(() => {
      // Mock / Offline knowledge base with rich responses
      const lookupDict: Record<string, DefinitionResult> = {
        intelligence: {
          word: 'intelligence',
          phonetic: '/ɪnˈtel.ə.dʒəns/',
          partOfSpeech: 'noun',
          definition: 'The ability to acquire and apply knowledge and skills, reason abstractly, and solve complex problems.',
          example: 'Artificial intelligence enables computers to learn from data patterns.',
          synonyms: ['intellect', 'acumen', 'comprehension', 'insight'],
        },
        document: {
          word: 'document',
          phonetic: '/ˈdɑː.kjə.mənt/',
          partOfSpeech: 'noun',
          definition: 'A piece of written, printed, or electronic matter that provides information or evidence or serves as an official record.',
          example: 'Please format the document with standard margins and footnotes.',
          synonyms: ['record', 'paper', 'manuscript', 'file'],
        },
        reference: {
          word: 'reference',
          phonetic: '/ˈref.ɚ.əns/',
          partOfSpeech: 'noun',
          definition: 'The action of mentioning or alluding to something, or a source of information cited in an academic work.',
          example: 'Each citation in the text links directly to the bibliography references.',
          synonyms: ['citation', 'source', 'mention', 'cross-reference'],
        },
      };

      const defaultDef: DefinitionResult = {
        word: searchTerm,
        phonetic: `/${searchTerm}/`,
        partOfSpeech: 'concept',
        definition: `A comprehensive concept or subject area explored within academic, technical, and professional discourse.`,
        example: `Analyzing ${searchTerm} across various document contexts.`,
        synonyms: ['topic', 'subject', 'domain'],
      };

      setDefinition(lookupDict[term] || defaultDef);
      setWikiSnippet(
        `${searchTerm.charAt(0).toUpperCase() + searchTerm.slice(1)} is studied extensively across modern literature, scientific disciplines, and computational systems, characterized by methodical structure and systematic exploration.`
      );

      // Researcher articles
      setArticles([
        {
          id: 'art-1',
          title: `Contemporary Perspectives on ${searchTerm.charAt(0).toUpperCase() + searchTerm.slice(1)} in Information Systems`,
          authors: 'H. Henderson, A. Vance, M. Sterling',
          year: '2023',
          source: 'Journal of Systems and Documentation, Vol. 48(2)',
          summary: `This paper explores computational architectures, contextual referencing, and structural organization of ${searchTerm} in modern knowledge networks.`,
        },
        {
          id: 'art-2',
          title: `Empirical Analysis and Methodologies in ${searchTerm.charAt(0).toUpperCase() + searchTerm.slice(1)}`,
          authors: 'C. Miller, D. R. Evans',
          year: '2022',
          source: 'IEEE Transactions on Applied Research, 34(6)',
          summary: `A quantitative evaluation of accuracy, reproducibility, and structured documentation methods across diverse test corpora.`,
        },
        {
          id: 'art-3',
          title: `The Evolution of Document Formatting, Citation Systems, and Modern Typography`,
          authors: 'K. R. Patel, S. L. Chen',
          year: '2024',
          source: 'Oxford Academic Press',
          summary: `Historical insights and modern standards for footnotes, endnotes, bibliographies, and table of contents generation.`,
        },
      ]);

      setLoading(false);
    }, 250);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeLookup(query, activeTab);
  };

  const dispatchCanvasRefresh = () => {
    window.dispatchEvent(
      new CustomEvent('signetword:canvas-updated', {
        detail: { pages: TauriDocxService.getEngine().pages, scrollToCaret: true },
      })
    );
  };

  const handleInsertDefinition = () => {
    if (!definition) return;
    const textToInsert = `"${definition.word}" (${definition.phonetic}) — ${definition.definition} ${definition.example ? `(${definition.example})` : ''}`;
    TauriDocxService.insertText(textToInsert);
    dispatchCanvasRefresh();
    onClose();
  };

  const handleInsertArticleCitation = (art: ResearchArticle) => {
    TauriDocxService.addCitationSource({
      id: art.id,
      type: 'journal',
      author: art.authors,
      title: art.title,
      year: art.year,
      journalName: art.source,
    });
    TauriDocxService.insertCitation(art.id, TauriDocxService.getCitationStyle());
    dispatchCanvasRefresh();
    onClose();
  };

  const handleInsertSummary = (art: ResearchArticle) => {
    const text = `According to ${art.authors.split(',')[0]} (${art.year}), ${art.summary}`;
    TauriDocxService.insertText(text);
    dispatchCanvasRefresh();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs select-none">
      <div className="bg-white dark:bg-[#1E1E1E] text-slate-800 dark:text-slate-100 rounded-lg shadow-2xl border border-slate-300 dark:border-[#333] w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="bg-dialog-header-bg text-dialog-header-text border-b border-dialog-border px-4 py-2.5 flex items-center justify-between select-none">
          <div className="flex items-center gap-2">
            {activeTab === 'smart_lookup' ? (
              <Search className="w-4 h-4 text-brand-primary shrink-0" />
            ) : (
              <GraduationCap className="w-4 h-4 text-brand-primary shrink-0" />
            )}
            <span className="font-semibold text-xs tracking-wide">
              {activeTab === 'smart_lookup' ? 'Smart Lookup' : 'Researcher'}
            </span>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded text-dialog-text-muted hover:text-dialog-text hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab switcher & Search Bar */}
        <div className="p-4 bg-slate-50 dark:bg-[#252526] border-b border-slate-200 dark:border-slate-700 space-y-3">
          <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-700 pb-2">
            <button
              onClick={() => {
                setActiveTab('smart_lookup');
                executeLookup(query, 'smart_lookup');
              }}
              className={`px-3 py-1 text-xs font-semibold rounded transition flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'smart_lookup'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {activeTab === 'smart_lookup' ? <Check className="w-3.5 h-3.5 text-white" /> : <Search className="w-3.5 h-3.5" />}
              <span>Smart Lookup (Explore & Define)</span>
            </button>
            <button
              onClick={() => {
                setActiveTab('researcher');
                executeLookup(query, 'researcher');
              }}
              className={`px-3 py-1 text-xs font-semibold rounded transition flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'researcher'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {activeTab === 'researcher' ? <Check className="w-3.5 h-3.5 text-white" /> : <GraduationCap className="w-3.5 h-3.5" />}
              <span>Researcher (Academic Topics)</span>
            </button>
          </div>

          <form onSubmit={handleSearchSubmit} className="flex gap-2">
            <div className="relative flex-1">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  activeTab === 'smart_lookup'
                    ? 'Search definition, concept, or term...'
                    : 'Search academic topic, journal, or paper...'
                }
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-white dark:bg-[#1E1E1E] border border-slate-300 dark:border-slate-700 rounded-md focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              />
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
            </div>
            <button
              type="submit"
              className="px-4 py-1.5 bg-[#185ABD] hover:bg-[#154fa8] text-white text-xs font-medium rounded-md shadow-xs transition"
            >
              Search
            </button>
          </form>
        </div>

        {/* Tab Content */}
        <div className="p-5 flex-1 overflow-y-auto space-y-4">
          {loading ? (
            <div className="py-12 flex flex-col items-center justify-center text-slate-400 space-y-2">
              <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
              <div className="text-xs">Gathering research and definitions...</div>
            </div>
          ) : activeTab === 'smart_lookup' ? (
            <>
              {/* Dictionary Definition Card */}
              {definition && (
                <div className="bg-white dark:bg-[#252526] border border-slate-200 dark:border-slate-700 rounded-lg p-4 shadow-xs space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-base font-bold text-slate-900 dark:text-white capitalize">
                        {definition.word}
                      </span>
                      <span className="ml-2 text-xs text-slate-500 dark:text-slate-400 font-mono">
                        {definition.phonetic}
                      </span>
                      <span className="ml-2 px-1.5 py-0.5 text-[10px] font-semibold bg-blue-100 text-blue-800 dark:bg-blue-900/60 dark:text-blue-200 rounded">
                        {definition.partOfSpeech}
                      </span>
                    </div>
                    <button
                      onClick={handleInsertDefinition}
                      className="px-2.5 py-1 text-xs bg-blue-50 text-blue-700 hover:bg-blue-100 dark:bg-blue-900/40 dark:text-blue-300 dark:hover:bg-blue-900/70 rounded border border-blue-200 dark:border-blue-800 font-medium transition flex items-center gap-1"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Insert Definition</span>
                    </button>
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    {definition.definition}
                  </p>
                  {definition.example && (
                    <div className="text-xs italic text-slate-500 dark:text-slate-400 pl-3 border-l-2 border-blue-400">
                      "{definition.example}"
                    </div>
                  )}
                  {definition.synonyms && (
                    <div className="pt-1 flex items-center gap-1.5 flex-wrap text-[11px] text-slate-500 dark:text-slate-400">
                      <span className="font-semibold">Synonyms:</span>
                      {definition.synonyms.map((s, idx) => (
                        <span
                          key={idx}
                          onClick={() => {
                            setQuery(s);
                            executeLookup(s, 'smart_lookup');
                          }}
                          className="px-1.5 py-0.5 bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950 text-slate-700 dark:text-slate-300 rounded cursor-pointer transition"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Wikipedia / Knowledge Card */}
              <div className="bg-white dark:bg-[#252526] border border-slate-200 dark:border-slate-700 rounded-lg p-4 shadow-xs space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-200">
                  <Globe className="w-3.5 h-3.5 text-blue-600" />
                  <span>Encyclopedia & Knowledge Overview</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {wikiSnippet}
                </p>
                <div className="flex items-center justify-between pt-1">
                  <button
                    onClick={() => {
                      TauriDocxService.insertText(wikiSnippet);
                      dispatchCanvasRefresh();
                      onClose();
                    }}
                    className="text-xs text-blue-600 hover:underline flex items-center gap-1 font-medium"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Insert overview snippet into document</span>
                  </button>
                  <span className="text-[10px] text-slate-400">Source: Open Reference Encyclopedia</span>
                </div>
              </div>
            </>
          ) : (
            /* Researcher Papers & Articles */
            <div className="space-y-3">
              <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span>Curated Scholarly Sources ({articles.length})</span>
                <span className="text-[10px] text-slate-400">APA / MLA Ready</span>
              </div>
              {articles.map((art) => (
                <div
                  key={art.id}
                  className="bg-white dark:bg-[#252526] border border-slate-200 dark:border-slate-700 rounded-lg p-3.5 shadow-xs space-y-2"
                >
                  <div className="text-xs font-bold text-blue-900 dark:text-blue-300">
                    {art.title}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {art.authors} ({art.year}) — <span className="italic">{art.source}</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {art.summary}
                  </p>
                  <div className="flex items-center gap-2 pt-1 border-t border-slate-100 dark:border-slate-800">
                    <button
                      onClick={() => handleInsertSummary(art)}
                      className="px-2.5 py-1 text-xs bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded text-slate-700 dark:text-slate-200 font-medium transition flex items-center gap-1"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Add to Document</span>
                    </button>
                    <button
                      onClick={() => handleInsertArticleCitation(art)}
                      className="px-2.5 py-1 text-xs bg-blue-50 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/70 rounded border border-blue-200 dark:border-blue-800 font-medium transition flex items-center gap-1"
                    >
                      <Quote className="w-3 h-3" />
                      <span>Cite Source (APA)</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-slate-100 dark:bg-[#252526] px-4 py-2.5 flex items-center justify-end border-t border-slate-200 dark:border-slate-700">
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 font-medium text-xs transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
