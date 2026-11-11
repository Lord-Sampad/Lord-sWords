import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  Wand2,
  FileText,
  Table as TableIcon,
  CheckCircle2,
  ListTodo,
  Settings,
  Key,
  Globe,
  ChevronDown,
  Minimize2,
  Maximize2,
  PlusCircle,
  Briefcase,
  FileSpreadsheet,
  Check,
  Zap,
} from 'lucide-react';
import { useDocumentStore } from '../../../store/documentStore';
import { useCopilotStore } from '../../../store/copilotStore';

export const CopilotTab: React.FC = React.memo(() => {
  const { isCopilotOpen, setCopilotOpen } = useDocumentStore();
  const {
    settings,
    setSettingsOpen,
    activeTone,
    setActiveTone,
    triggerAction,
    clearMessages,
  } = useCopilotStore();

  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setActiveMenu(null);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const toggleMenu = (name: string) => {
    setActiveMenu((prev) => (prev === name ? null : name));
  };

  const handleRunAction = (
    action: any,
    prompt: string,
    label: string,
    metadata?: Record<string, any>
  ) => {
    setActiveMenu(null);
    setCopilotOpen(true);
    triggerAction({
      id: `action-${Date.now()}`,
      action,
      prompt,
      label,
      targetTone: activeTone,
      metadata,
    });
  };

  const hasApiKey = Boolean(settings.apiKey && settings.apiKey.trim());

  return (
    <div
      ref={containerRef}
      className="flex items-center h-full px-1 overflow-visible select-none text-dialog-text"
    >
      {/* GROUP 1: ASSISTANT */}
      <div className="flex flex-col items-center justify-between h-full border-r border-ribbon-border/60 px-2 shrink-0">
        <div className="flex items-center gap-1.5 pt-1">
          {/* Toggle Pane Button */}
          <button
            onClick={() => setCopilotOpen(!isCopilotOpen)}
            className={`flex flex-col items-center justify-center min-w-[54px] h-[58px] p-1 rounded hover:bg-dialog-hover border transition cursor-pointer group ${
              isCopilotOpen
                ? 'bg-brand-primary/10 border-brand-primary text-brand-primary'
                : 'border-transparent text-dialog-text'
            }`}
            title="Toggle Microsoft Copilot right-aligned side pane"
          >
            <div className="relative">
              <Sparkles className="w-5 h-5 text-amber-500 animate-pulse" />
              {isCopilotOpen && (
                <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-black" />
              )}
            </div>
            <span className="text-[10px] leading-tight text-center mt-1 font-sans font-medium">
              Copilot<br />Pane
            </span>
          </button>

          {/* New Chat Button */}
          <button
            onClick={() => {
              setCopilotOpen(true);
              clearMessages();
            }}
            className="flex flex-col items-center justify-center min-w-[50px] h-[58px] p-1 rounded hover:bg-dialog-hover border border-transparent transition cursor-pointer group text-dialog-text"
            title="Start a fresh conversation topic"
          >
            <PlusCircle className="w-4 h-4 text-brand-primary" />
            <span className="text-[10px] leading-tight text-center mt-1 font-sans">
              New<br />Topic
            </span>
          </button>
        </div>
        <span className="text-[10px] text-dialog-text-muted font-sans tracking-wide pb-0.5">
          Assistant
        </span>
      </div>

      {/* GROUP 2: DRAFT & CREATE */}
      <div className="flex flex-col items-center justify-between h-full border-r border-ribbon-border/60 px-2 shrink-0">
        <div className="flex items-center gap-1 pt-1">
          {/* Draft Section Button */}
          <button
            onClick={() =>
              handleRunAction(
                'draft',
                'Draft a new section on project objectives, methodology, and key milestones',
                'Draft Section'
              )
            }
            className="flex flex-col items-center justify-center min-w-[54px] h-[58px] p-1 rounded hover:bg-dialog-hover border border-transparent transition cursor-pointer group text-dialog-text"
            title="Draft a new section with AI"
          >
            <Wand2 className="w-5 h-5 text-indigo-500" />
            <span className="text-[10px] leading-tight text-center mt-1 font-sans font-medium">
              Draft<br />Section
            </span>
          </button>

          {/* Smart Templates Dropdown */}
          <div className="relative">
            <button
              onClick={() => toggleMenu('smartTemplates')}
              className={`flex flex-col items-center justify-center min-w-[58px] h-[58px] p-1 rounded hover:bg-dialog-hover border transition cursor-pointer group text-dialog-text ${
                activeMenu === 'smartTemplates'
                  ? 'bg-dialog-hover border-dialog-border'
                  : 'border-transparent'
              }`}
              title="Insert pre-structured business, academic, or planning templates"
            >
              <div className="flex items-center gap-0.5">
                <FileSpreadsheet className="w-5 h-5 text-emerald-600" />
                <ChevronDown className="w-3 h-3 text-dialog-text-muted" />
              </div>
              <span className="text-[10px] leading-tight text-center mt-1 font-sans font-medium">
                Smart<br />Templates
              </span>
            </button>

            {activeMenu === 'smartTemplates' && (
              <div className="absolute top-full left-0 mt-1 w-64 bg-dialog-bg border border-dialog-border rounded-lg shadow-xl py-1.5 z-50 text-xs animate-in fade-in duration-100">
                <div className="px-3 py-1 text-[10px] font-semibold text-dialog-text-muted uppercase tracking-wider">
                  Document Outlines & Templates
                </div>
                <button
                  onClick={() =>
                    handleRunAction(
                      'draft',
                      'Draft a comprehensive Executive Summary outlining core problem, proposed solution, expected ROI, and implementation timeline.',
                      'Executive Summary'
                    )
                  }
                  className="w-full px-3 py-1.5 text-left hover:bg-dialog-hover flex items-center gap-2 cursor-pointer transition"
                >
                  <FileText className="w-3.5 h-3.5 text-blue-500" />
                  <div>
                    <div className="font-medium text-dialog-text">Executive Summary</div>
                    <div className="text-[10px] text-dialog-text-muted">Draft with AI via your API</div>
                  </div>
                </button>
                <button
                  onClick={() =>
                    handleRunAction(
                      'draft',
                      'Draft structured Meeting Minutes including attendees, key discussions, decisions made, and an action items table.',
                      'Meeting Minutes'
                    )
                  }
                  className="w-full px-3 py-1.5 text-left hover:bg-dialog-hover flex items-center gap-2 cursor-pointer transition"
                >
                  <ListTodo className="w-3.5 h-3.5 text-amber-500" />
                  <div>
                    <div className="font-medium text-dialog-text">Meeting Minutes & Actions</div>
                    <div className="text-[10px] text-dialog-text-muted">Generate with AI via your API</div>
                  </div>
                </button>
                <button
                  onClick={() =>
                    handleRunAction(
                      'draft',
                      'Draft a complete Business Proposal including problem statement, proposed technical architecture, deliverables, and acceptance terms.',
                      'Business Proposal'
                    )
                  }
                  className="w-full px-3 py-1.5 text-left hover:bg-dialog-hover flex items-center gap-2 cursor-pointer transition"
                >
                  <Briefcase className="w-3.5 h-3.5 text-purple-500" />
                  <div>
                    <div className="font-medium text-dialog-text">Business Proposal</div>
                    <div className="text-[10px] text-dialog-text-muted">Draft strategic proposal with AI</div>
                  </div>
                </button>
                <button
                  onClick={() =>
                    handleRunAction(
                      'table',
                      'Create a comprehensive SWOT Analysis Matrix (Strengths, Weaknesses, Opportunities, Threats) formatted as an HTML table.',
                      'SWOT Analysis Matrix'
                    )
                  }
                  className="w-full px-3 py-1.5 text-left hover:bg-dialog-hover flex items-center gap-2 cursor-pointer transition"
                >
                  <TableIcon className="w-3.5 h-3.5 text-emerald-500" />
                  <div>
                    <div className="font-medium text-dialog-text">SWOT Analysis Matrix</div>
                    <div className="text-[10px] text-dialog-text-muted">Generate SWOT matrix with AI</div>
                  </div>
                </button>
                <button
                  onClick={() =>
                    handleRunAction(
                      'draft',
                      'Draft an organized Frequently Asked Questions (FAQ) section with 4-5 relevant questions and detailed answers.',
                      'FAQ Section'
                    )
                  }
                  className="w-full px-3 py-1.5 text-left hover:bg-dialog-hover flex items-center gap-2 cursor-pointer transition"
                >
                  <Zap className="w-3.5 h-3.5 text-indigo-500" />
                  <div>
                    <div className="font-medium text-dialog-text">FAQ Section</div>
                    <div className="text-[10px] text-dialog-text-muted">Generate FAQ with AI</div>
                  </div>
                </button>
              </div>
            )}
          </div>

          {/* Insert Section Dropdown */}
          <div className="relative">
            <button
              onClick={() => toggleMenu('insertSection')}
              className={`flex flex-col items-center justify-center min-w-[54px] h-[58px] p-1 rounded hover:bg-dialog-hover border transition cursor-pointer group text-dialog-text ${
                activeMenu === 'insertSection'
                  ? 'bg-dialog-hover border-dialog-border'
                  : 'border-transparent'
              }`}
              title="Quickly generate specific document sections"
            >
              <div className="flex items-center gap-0.5">
                <FileText className="w-5 h-5 text-blue-600" />
                <ChevronDown className="w-3 h-3 text-dialog-text-muted" />
              </div>
              <span className="text-[10px] leading-tight text-center mt-1 font-sans font-medium">
                Insert<br />Section
              </span>
            </button>

            {activeMenu === 'insertSection' && (
              <div className="absolute top-full left-0 mt-1 w-56 bg-dialog-bg border border-dialog-border rounded-lg shadow-xl py-1.5 z-50 text-xs animate-in fade-in duration-100">
                <div className="px-3 py-1 text-[10px] font-semibold text-dialog-text-muted uppercase tracking-wider">
                  Targeted Section
                </div>
                <button
                  onClick={() =>
                    handleRunAction(
                      'draft',
                      'Draft an Introduction & Problem Statement section highlighting core background and problem context.',
                      'Introduction'
                    )
                  }
                  className="w-full px-3 py-1.5 text-left hover:bg-dialog-hover text-dialog-text transition cursor-pointer"
                >
                  Introduction & Background
                </button>
                <button
                  onClick={() =>
                    handleRunAction(
                      'draft',
                      'Draft a Methodology & Architecture section outlining approach, system components, and workflow.',
                      'Methodology'
                    )
                  }
                  className="w-full px-3 py-1.5 text-left hover:bg-dialog-hover text-dialog-text transition cursor-pointer"
                >
                  Methodology & Approach
                </button>
                <button
                  onClick={() =>
                    handleRunAction(
                      'draft',
                      'Draft a Results & Key Findings section highlighting metrics, observations, and benchmarks.',
                      'Results'
                    )
                  }
                  className="w-full px-3 py-1.5 text-left hover:bg-dialog-hover text-dialog-text transition cursor-pointer"
                >
                  Results & Key Findings
                </button>
                <button
                  onClick={() =>
                    handleRunAction(
                      'draft',
                      'Draft a Conclusion & Next Steps section summarizing deliverables, risks, and recommendations.',
                      'Conclusion'
                    )
                  }
                  className="w-full px-3 py-1.5 text-left hover:bg-dialog-hover text-dialog-text transition cursor-pointer"
                >
                  Conclusion & Next Steps
                </button>
              </div>
            )}
          </div>

          {/* Data Table Button */}
          <button
            onClick={() =>
              handleRunAction(
                'table',
                'Product and Feature Comparison Matrix evaluating 3 options across 5 criteria',
                'Comparison Table'
              )
            }
            className="flex flex-col items-center justify-center min-w-[52px] h-[58px] p-1 rounded hover:bg-dialog-hover border border-transparent transition cursor-pointer group text-dialog-text"
            title="Generate structured comparison tables with Copilot"
          >
            <TableIcon className="w-5 h-5 text-purple-600" />
            <span className="text-[10px] leading-tight text-center mt-1 font-sans font-medium">
              Data<br />Table
            </span>
          </button>
        </div>
        <span className="text-[10px] text-dialog-text-muted font-sans tracking-wide pb-0.5">
          Draft & Create
        </span>
      </div>

      {/* GROUP 3: REWRITE & TONE */}
      <div className="flex flex-col items-center justify-between h-full border-r border-ribbon-border/60 px-2 shrink-0">
        <div className="flex items-center gap-1 pt-1">
          {/* Rewrite Selection Button */}
          <button
            onClick={() =>
              handleRunAction(
                'rewrite',
                'Rewrite selected text for optimal clarity, flow, and professional impact',
                'Rewrite'
              )
            }
            className="flex flex-col items-center justify-center min-w-[54px] h-[58px] p-1 rounded hover:bg-dialog-hover border border-transparent transition cursor-pointer group text-dialog-text"
            title="Rewrite current selection to improve clarity and style"
          >
            <Sparkles className="w-5 h-5 text-amber-500" />
            <span className="text-[10px] leading-tight text-center mt-1 font-sans font-medium">
              Rewrite<br />Selection
            </span>
          </button>

          {/* Tone Preset Dropdown */}
          <div className="relative">
            <button
              onClick={() => toggleMenu('toneMenu')}
              className={`flex flex-col items-center justify-center min-w-[54px] h-[58px] p-1 rounded hover:bg-dialog-hover border transition cursor-pointer group text-dialog-text ${
                activeMenu === 'toneMenu'
                  ? 'bg-dialog-hover border-dialog-border'
                  : 'border-transparent'
              }`}
              title="Select active writing tone"
            >
              <div className="flex items-center gap-0.5">
                <span className="text-xs font-semibold text-brand-primary">
                  {activeTone.slice(0, 4)}
                </span>
                <ChevronDown className="w-3 h-3 text-dialog-text-muted" />
              </div>
              <span className="text-[10px] leading-tight text-center mt-1 font-sans font-medium">
                Tone<br />Preset
              </span>
            </button>

            {activeMenu === 'toneMenu' && (
              <div className="absolute top-full left-0 mt-1 w-48 bg-dialog-bg border border-dialog-border rounded-lg shadow-xl py-1.5 z-50 text-xs animate-in fade-in duration-100">
                <div className="px-3 py-1 text-[10px] font-semibold text-dialog-text-muted uppercase tracking-wider">
                  Select Writing Tone
                </div>
                {['Professional', 'Executive', 'Academic', 'Creative', 'Casual', 'Direct'].map(
                  (tone) => (
                    <button
                      key={tone}
                      onClick={() => {
                        setActiveTone(tone);
                        setActiveMenu(null);
                      }}
                      className="w-full px-3 py-1.5 text-left hover:bg-dialog-hover flex items-center justify-between text-dialog-text transition cursor-pointer"
                    >
                      <span>{tone}</span>
                      {activeTone === tone && (
                        <Check className="w-3.5 h-3.5 text-brand-primary" />
                      )}
                    </button>
                  )
                )}
              </div>
            )}
          </div>

          {/* Make Concise */}
          <button
            onClick={() =>
              handleRunAction(
                'concise',
                'Condense selected text to be concise and punchy without losing facts',
                'Make Concise'
              )
            }
            className="flex flex-col items-center justify-center min-w-[50px] h-[58px] p-1 rounded hover:bg-dialog-hover border border-transparent transition cursor-pointer group text-dialog-text"
            title="Make selection concise and direct"
          >
            <Minimize2 className="w-4 h-4 text-slate-600 dark:text-slate-300" />
            <span className="text-[10px] leading-tight text-center mt-1 font-sans">
              Make<br />Concise
            </span>
          </button>

          {/* Elaborate */}
          <button
            onClick={() =>
              handleRunAction(
                'elaborate',
                'Elaborate on selected text with professional context and examples',
                'Elaborate'
              )
            }
            className="flex flex-col items-center justify-center min-w-[50px] h-[58px] p-1 rounded hover:bg-dialog-hover border border-transparent transition cursor-pointer group text-dialog-text"
            title="Elaborate and expand selected points"
          >
            <Maximize2 className="w-4 h-4 text-slate-600 dark:text-slate-300" />
            <span className="text-[10px] leading-tight text-center mt-1 font-sans">
              Elaborate<br />Points
            </span>
          </button>
        </div>
        <span className="text-[10px] text-dialog-text-muted font-sans tracking-wide pb-0.5">
          Rewrite & Tone
        </span>
      </div>

      {/* GROUP 4: TRANSFORM & INSIGHTS */}
      <div className="flex flex-col items-center justify-between h-full border-r border-ribbon-border/60 px-2 shrink-0">
        <div className="flex items-center gap-1 pt-1">
          {/* Summarize */}
          <button
            onClick={() =>
              handleRunAction(
                'summarize',
                'Summarize the key findings into an executive paragraph and bulleted takeaways',
                'Summarize'
              )
            }
            className="flex flex-col items-center justify-center min-w-[54px] h-[58px] p-1 rounded hover:bg-dialog-hover border border-transparent transition cursor-pointer group text-dialog-text"
            title="Summarize document or active selection"
          >
            <FileText className="w-5 h-5 text-blue-600" />
            <span className="text-[10px] leading-tight text-center mt-1 font-sans font-medium">
              Summarize<br />Text
            </span>
          </button>

          {/* Extract Action Items */}
          <button
            onClick={() =>
              handleRunAction(
                'action_items',
                'Extract all commitments, tasks, assignees, and deadlines into a structured table',
                'Action Items'
              )
            }
            className="flex flex-col items-center justify-center min-w-[54px] h-[58px] p-1 rounded hover:bg-dialog-hover border border-transparent transition cursor-pointer group text-dialog-text"
            title="Extract tasks and deliverables into a table"
          >
            <ListTodo className="w-5 h-5 text-amber-600" />
            <span className="text-[10px] leading-tight text-center mt-1 font-sans font-medium">
              Action<br />Items
            </span>
          </button>

          {/* Proofread */}
          <button
            onClick={() =>
              handleRunAction(
                'proofread',
                'Proofread for grammar, spelling, stylistic cadence, and clarity',
                'Proofread'
              )
            }
            className="flex flex-col items-center justify-center min-w-[50px] h-[58px] p-1 rounded hover:bg-dialog-hover border border-transparent transition cursor-pointer group text-dialog-text"
            title="Deep proofread and style check"
          >
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <span className="text-[10px] leading-tight text-center mt-1 font-sans font-medium">
              Proofread<br />Style
            </span>
          </button>

          {/* Translate Dropdown */}
          <div className="relative">
            <button
              onClick={() => toggleMenu('translateMenu')}
              className={`flex flex-col items-center justify-center min-w-[54px] h-[58px] p-1 rounded hover:bg-dialog-hover border transition cursor-pointer group text-dialog-text ${
                activeMenu === 'translateMenu'
                  ? 'bg-dialog-hover border-dialog-border'
                  : 'border-transparent'
              }`}
              title="Google Translate: Translate selection or document"
            >
              <div className="flex items-center gap-0.5">
                <Globe className="w-5 h-5 text-cyan-600" />
                <ChevronDown className="w-3 h-3 text-dialog-text-muted" />
              </div>
              <span className="text-[10px] leading-tight text-center mt-1 font-sans font-medium">
                Translate<br />Lang
              </span>
            </button>

            {activeMenu === 'translateMenu' && (
              <div className="absolute top-full left-0 mt-1 w-56 bg-dialog-bg border border-dialog-border rounded-lg shadow-xl py-1.5 z-50 text-xs animate-in fade-in duration-100 max-h-80 overflow-y-auto">
                <div className="px-3 py-1 text-[10px] font-semibold text-dialog-text-muted uppercase tracking-wider flex items-center justify-between border-b border-border-subtle mb-1">
                  <span>Translator</span>
                  <span className="text-[9px] text-[#185ABD] font-normal">Dedicated Pane</span>
                </div>

                <button
                  onClick={() => {
                    toggleMenu('translateMenu');
                    useDocumentStore.getState().setTranslatorPaneOpen(true, 'selection');
                  }}
                  className="w-full px-3 py-2 text-left text-[#185ABD] hover:bg-dialog-hover font-semibold text-xs flex items-center justify-between transition cursor-pointer border-b border-border-subtle mb-1"
                >
                  <div className="flex flex-col">
                    <span>Open Translator Pane</span>
                    <span className="text-[10px] text-dialog-text-muted font-normal">Translate selection or document</span>
                  </div>
                  <Globe className="w-3.5 h-3.5" />
                </button>

                <div className="px-3 py-1 text-[10px] font-semibold text-dialog-text-muted uppercase tracking-wider">
                  Quick Translate:
                </div>

                {[
                  { name: 'Spanish', code: 'es' },
                  { name: 'French', code: 'fr' },
                  { name: 'German', code: 'de' },
                  { name: 'Italian', code: 'it' },
                  { name: 'Portuguese', code: 'pt' },
                  { name: 'Japanese', code: 'ja' },
                  { name: 'Chinese (Simplified)', code: 'zh-CN' },
                  { name: 'Hindi', code: 'hi' },
                  { name: 'Arabic', code: 'ar' },
                  { name: 'Russian', code: 'ru' },
                  { name: 'Korean', code: 'ko' },
                  { name: 'Dutch', code: 'nl' },
                ].map(({ name, code }) => (
                  <button
                    key={code}
                    onClick={() => {
                      toggleMenu('translateMenu');
                      useDocumentStore.getState().setTranslatorPaneOpen(true, 'selection');
                    }}
                    className="w-full px-3 py-1.5 text-left hover:bg-dialog-hover text-dialog-text transition cursor-pointer flex items-center justify-between"
                  >
                    <span>{name}</span>
                    <span className="text-[10px] text-dialog-text-muted font-mono">{code}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
        <span className="text-[10px] text-dialog-text-muted font-sans tracking-wide pb-0.5">
          Transform & Insights
        </span>
      </div>

      {/* GROUP 5: CONFIGURATION & BYOK */}
      <div className="flex flex-col items-center justify-between h-full px-2 shrink-0">
        <div className="flex items-center gap-1.5 pt-1">
          {/* Configure BYOK Button */}
          <button
            onClick={() => setSettingsOpen(true)}
            className="flex flex-col items-center justify-center min-w-[58px] h-[58px] p-1 rounded hover:bg-dialog-hover border border-transparent transition cursor-pointer group text-dialog-text"
            title="Bring Your Own Key: Configure Google Gemini, OpenAI, or local endpoint"
          >
            <div className="relative">
              <Key className="w-5 h-5 text-brand-primary" />
              <Settings className="w-3 h-3 text-dialog-text-muted absolute -bottom-1 -right-1" />
            </div>
            <span className="text-[10px] leading-tight text-center mt-1 font-sans font-semibold">
              AI Settings<br />(BYOK)
            </span>
          </button>

          {/* Model Status Pill */}
          <button
            onClick={() => setSettingsOpen(true)}
            className="flex flex-col items-start justify-center px-2 py-1.5 rounded-lg border border-dialog-border hover:bg-dialog-hover transition text-left cursor-pointer max-w-[130px]"
            title="Click to configure API Key or switch AI model"
          >
            <div className="flex items-center gap-1 text-[10.5px] font-semibold text-dialog-text truncate w-full">
              <span
                className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                  hasApiKey || settings.provider === 'custom' ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
              />
              <span className="truncate">
                {settings.provider === 'gemini'
                  ? settings.model.replace('gemini-', '')
                  : settings.provider === 'openai'
                  ? settings.model
                  : 'Custom'}
              </span>
            </div>
            <span className="text-[9.5px] text-dialog-text-muted mt-0.5 truncate w-full">
              {hasApiKey || settings.provider === 'custom'
                ? 'BYOK Connected'
                : 'Key Required'}
            </span>
          </button>
        </div>
        <span className="text-[10px] text-dialog-text-muted font-sans tracking-wide pb-0.5">
          Configuration
        </span>
      </div>
    </div>
  );
});

CopilotTab.displayName = 'CopilotTab';
