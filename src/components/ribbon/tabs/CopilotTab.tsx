import React, { useState, useRef, useEffect, useCallback } from 'react';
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
  Sliders,
  UserCheck,
  BookmarkCheck,
  HelpCircle,
  ListOrdered,
  Quote,
  Layers,
  ShieldCheck,
  Replace,
  ArrowDownToLine,
  SidebarOpen,
} from 'lucide-react';
import { useDocumentStore } from '../../../store/documentStore';
import {
  useCopilotStore,
  CopilotPersona,
  CopilotOutputMode,
  CustomPrompt,
} from '../../../store/copilotStore';
import { generateCopilotContent } from '../../../services/aiService';

export interface CopilotTabProps {
  selectedText?: string;
  onInsertHtml?: (html: string) => void;
  onReplaceSelection?: (html: string) => void;
  onExecuteCommand?: (command: string, value?: string) => void;
}

export const CopilotTab: React.FC<CopilotTabProps> = React.memo(({
  selectedText = '',
  onInsertHtml,
  onReplaceSelection,
}) => {
  const { isCopilotOpen, setCopilotOpen } = useDocumentStore();
  const {
    settings,
    setSettings,
    setSettingsOpen,
    activeTone,
    setActiveTone,
    persona,
    setPersona,
    outputMode,
    setOutputMode,
    customPrompts,
    setCustomPromptModalOpen,
    openPromptDialog,
    triggerAction,
    clearMessages,
    addMessage,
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

  const hasSelection = Boolean(selectedText && selectedText.trim());
  const selectedWordCount = hasSelection ? selectedText.trim().split(/\s+/).length : 0;

  /**
   * Run Copilot Action either directly (replace/insert) or send to side pane
   */
  const handleExecuteAction = useCallback(
    async (
      action: any,
      prompt: string,
      label: string,
      targetTone?: string,
      explicitOutputMode?: CopilotOutputMode
    ) => {
      setActiveMenu(null);
      const chosenTone = targetTone || activeTone;
      const effectiveMode = explicitOutputMode || outputMode;

      // Validate configuration before execution
      const hasConfig = settings.provider === 'custom'
        ? Boolean(settings.customEndpoint?.trim())
        : Boolean(settings.apiKey?.trim());

      if (!hasConfig) {
        setSettingsOpen(true);
        if (effectiveMode === 'sidepane' || (!onReplaceSelection && !onInsertHtml)) {
          setCopilotOpen(true);
          addMessage({
            role: 'assistant',
            content: `<div class="p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-800 rounded-lg text-amber-900 dark:text-amber-200 text-xs">
              <strong>AI Setup Required:</strong> Please configure your ${
                settings.provider === 'gemini' ? 'Google Gemini API Key' : settings.provider === 'openai' ? 'OpenAI API Key' : 'Local Ollama Endpoint'
              } in AI Settings to continue.
            </div>`,
            action,
          });
        }
        return;
      }

      // If user chose side pane or has no insertion handlers, route through side pane
      if (effectiveMode === 'sidepane' || (!onReplaceSelection && !onInsertHtml)) {
        setCopilotOpen(true);
        triggerAction({
          id: `action-${Date.now()}`,
          action,
          prompt,
          label,
          targetTone: chosenTone,
          outputMode: effectiveMode,
        });
        return;
      }

      // Execute directly with resilient fallback
      try {
        const res = await generateCopilotContent({
          settings,
          action,
          prompt,
          selectedText,
          tone: chosenTone,
          persona,
        });

        if (effectiveMode === 'replace' && hasSelection && onReplaceSelection) {
          onReplaceSelection(res.html);
        } else if (effectiveMode === 'insert' && onInsertHtml) {
          onInsertHtml(res.html);
        } else if (onReplaceSelection && hasSelection) {
          onReplaceSelection(res.html);
        } else if (onInsertHtml) {
          onInsertHtml(res.html);
        }

        // Also record in Copilot history
        addMessage({
          role: 'user',
          content: `${label}: ${prompt || (hasSelection ? 'Selected Text' : 'Document')}`,
          action,
        });
        addMessage({
          role: 'assistant',
          content: res.html,
          rawText: res.rawText,
          modelUsed: res.modelUsed,
          action,
        });
      } catch (err: any) {
        console.warn('Direct execution error:', err);
        setCopilotOpen(true);
        addMessage({
          role: 'assistant',
          content: `<div class="p-3 bg-rose-50 dark:bg-rose-950/30 border border-rose-300 dark:border-rose-800 rounded-lg text-rose-900 dark:text-rose-200 text-xs">
            <strong>Copilot Error:</strong> ${err?.message || 'Failed to complete request'}
          </div>`,
          action,
        });
      }
    },
    [
      activeTone,
      outputMode,
      onReplaceSelection,
      onInsertHtml,
      setCopilotOpen,
      triggerAction,
      settings,
      selectedText,
      hasSelection,
      persona,
      addMessage,
      setSettingsOpen,
    ]
  );

  const handleOpenPromptModal = (actionType = 'draft', initialPrompt = '') => {
    setActiveMenu(null);
    openPromptDialog({
      title: hasSelection ? `Copilot: Transform Selection` : `Draft with Copilot`,
      initialPrompt,
      selectedText,
      actionType,
      onExecute: (p, t, m) => handleExecuteAction(actionType, p, 'Copilot Action', t, m),
    });
  };

  const handleRunCustomPrompt = (cp: CustomPrompt) => {
    setActiveMenu(null);
    handleExecuteAction(cp.actionType, cp.promptTemplate, cp.title, cp.tone || activeTone);
  };

  const isConfigured = settings.provider === 'custom'
    ? Boolean(settings.customEndpoint?.trim())
    : Boolean(settings.apiKey?.trim());

  const modelDisplayName = settings.provider === 'gemini'
    ? `Gemini ${settings.model.replace('gemini-', '')}`
    : settings.provider === 'openai'
    ? `OpenAI ${settings.model}`
    : `Ollama (${settings.model || 'llama3.2'})`;

  return (
    <div
      ref={containerRef}
      className="flex items-center h-full px-1 overflow-visible select-none text-dialog-text"
    >
      {/* GROUP 1: ASSISTANT & CHAT */}
      <div className="flex flex-col items-center justify-between h-full border-r border-ribbon-border/60 px-1.5 shrink-0">
        <div className="flex items-center gap-1.5 h-[68px]">
          {/* Toggle Side Pane Button */}
          <button
            onClick={() => setCopilotOpen(!isCopilotOpen)}
            className={`flex flex-col items-center justify-center min-w-[50px] h-[58px] p-1 rounded hover:bg-dialog-hover border transition cursor-pointer group ${
              isCopilotOpen
                ? 'bg-brand-primary/10 border-brand-primary text-brand-primary'
                : 'border-transparent text-dialog-text'
            }`}
            title="Toggle Microsoft Copilot right-aligned side drawer"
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

          {/* 2-row stack: Ask Copilot & New Topic */}
          <div className="flex flex-col justify-between h-[58px] py-0.5">
            {/* Ask Copilot / Floating Prompt */}
            <button
              onClick={() => handleOpenPromptModal(hasSelection ? 'rewrite' : 'draft')}
              className="flex items-center gap-1.5 px-2 py-1 rounded hover:bg-dialog-hover text-[11px] font-sans text-dialog-text transition cursor-pointer"
              title="Open interactive Copilot Prompt modal"
            >
              <Wand2 className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
              <span className="font-medium whitespace-nowrap">Ask Copilot</span>
            </button>

            {/* New Topic Button */}
            <button
              onClick={() => {
                setCopilotOpen(true);
                clearMessages();
              }}
              className="flex items-center gap-1.5 px-2 py-1 rounded hover:bg-dialog-hover text-[11px] font-sans text-dialog-text transition cursor-pointer"
              title="Start a fresh conversation topic"
            >
              <PlusCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span className="font-medium whitespace-nowrap">New Topic</span>
            </button>
          </div>
        </div>
        <span className="text-[10px] text-dialog-text-muted font-sans tracking-wide pb-0.5">
          Assistant
        </span>
      </div>

      {/* GROUP 2: REWRITE & SELECTION ACTIONS */}
      <div className={`flex flex-col items-center justify-between h-full border-r border-ribbon-border/60 px-1.5 shrink-0 transition-colors ${
        hasSelection ? 'bg-amber-500/5 dark:bg-amber-500/10' : ''
      }`}>
        <div className="flex items-center gap-1.5 h-[68px]">
          {/* Rewrite Selection with Dropdown */}
          <div className="relative">
            <button
              onClick={() => handleExecuteAction('rewrite', 'Rewrite selected text for optimal clarity and impact', 'Rewrite')}
              className={`flex flex-col items-center justify-center min-w-[52px] h-[58px] p-1 rounded hover:bg-dialog-hover border transition cursor-pointer group text-dialog-text ${
                hasSelection ? 'border-amber-400 bg-amber-50/50 dark:bg-amber-950/20 text-amber-900 dark:text-amber-200' : 'border-transparent'
              }`}
              title={hasSelection ? `Rewrite selected text (${selectedWordCount} words)` : 'Rewrite active text or selection'}
            >
              <div className="flex items-center gap-0.5">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <span
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleMenu('rewriteMenu');
                  }}
                  className="p-0.5 hover:bg-black/10 rounded cursor-pointer"
                  title="Choose rewrite mode"
                >
                  <ChevronDown className="w-3 h-3 text-dialog-text-muted" />
                </span>
              </div>
              <span className="text-[10px] leading-tight text-center mt-0.5 font-sans font-semibold">
                Rewrite<br />Text
              </span>
            </button>

            {activeMenu === 'rewriteMenu' && (
              <div className="absolute top-full left-0 mt-1 w-60 bg-dialog-bg border border-dialog-border rounded-lg shadow-xl py-1.5 z-50 text-xs animate-in fade-in duration-100">
                <div className="px-3 py-1 text-[10px] font-semibold text-dialog-text-muted uppercase tracking-wider">
                  Rewrite Destination
                </div>
                <button
                  onClick={() => handleExecuteAction('rewrite', 'Rewrite selected text for optimal flow and impact', 'Rewrite & Replace', undefined, 'replace')}
                  className="w-full px-3 py-1.5 text-left hover:bg-dialog-hover flex items-center gap-2 cursor-pointer transition text-dialog-text"
                >
                  <Replace className="w-3.5 h-3.5 text-emerald-600" />
                  <div>
                    <div className="font-medium">Rewrite & Replace</div>
                    <div className="text-[10px] text-dialog-text-muted">Replaces selected text in-place</div>
                  </div>
                </button>
                <button
                  onClick={() => handleExecuteAction('rewrite', 'Rewrite selected text for optimal flow and impact', 'Rewrite & Insert Below', undefined, 'insert')}
                  className="w-full px-3 py-1.5 text-left hover:bg-dialog-hover flex items-center gap-2 cursor-pointer transition text-dialog-text"
                >
                  <ArrowDownToLine className="w-3.5 h-3.5 text-blue-600" />
                  <div>
                    <div className="font-medium">Rewrite & Insert Below</div>
                    <div className="text-[10px] text-dialog-text-muted">Appends transformed text below</div>
                  </div>
                </button>
                <button
                  onClick={() => handleExecuteAction('rewrite', 'Rewrite selected text for optimal flow and impact', 'Rewrite in Side Pane', undefined, 'sidepane')}
                  className="w-full px-3 py-1.5 text-left hover:bg-dialog-hover flex items-center gap-2 cursor-pointer transition text-dialog-text border-t border-dialog-border/50 mt-1 pt-1.5"
                >
                  <SidebarOpen className="w-3.5 h-3.5 text-purple-600" />
                  <div>
                    <div className="font-medium">Preview in Side Pane</div>
                    <div className="text-[10px] text-dialog-text-muted">Compare side-by-side before inserting</div>
                  </div>
                </button>
              </div>
            )}
          </div>

          {/* 2-row compact stack: Row 1 = Tone + Transform; Row 2 = Concise + Elaborate + Explain */}
          <div className="flex flex-col justify-between h-[58px] py-0.5">
            {/* Row 1: Tone & Transform */}
            <div className="flex items-center gap-1">
              {/* Tone Selector */}
              <div className="relative">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleMenu('toneMenu');
                  }}
                  className={`flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-dialog-hover text-[11px] font-sans text-dialog-text transition cursor-pointer ${
                    activeMenu === 'toneMenu' ? 'bg-dialog-hover ring-1 ring-brand-primary/40' : ''
                  }`}
                  title="Select writing tone"
                >
                  <span className="text-[11px] font-bold text-brand-primary shrink-0">
                    {activeTone.slice(0, 4)}
                  </span>
                  <ChevronDown className="w-2.5 h-2.5 text-dialog-text-muted shrink-0" />
                </button>

                {activeMenu === 'toneMenu' && (
                  <div className="absolute top-full left-0 mt-1 w-52 bg-dialog-bg border border-dialog-border rounded-lg shadow-xl py-1.5 z-50 text-xs animate-in fade-in duration-100">
                    <div className="px-3 py-1 text-[10px] font-semibold text-dialog-text-muted uppercase tracking-wider flex items-center justify-between">
                      <span>Writing Tone</span>
                      {hasSelection && <span className="text-[9px] text-amber-600 font-bold">Applies to selection</span>}
                    </div>
                    {[
                      { name: 'Professional', desc: 'Balanced, clear business phrasing' },
                      { name: 'Executive', desc: 'Decisive, high-level, ROI-focused' },
                      { name: 'Academic', desc: 'Formal, scholarly, evidence-based' },
                      { name: 'Creative', desc: 'Vivid, dynamic rhythm, storytelling' },
                      { name: 'Casual', desc: 'Warm, approachable, conversational' },
                      { name: 'Direct', desc: 'Assertive, concise, immediate punch' },
                      { name: 'Persuasive', desc: 'Compelling pitch for stakeholders' },
                      { name: 'Technical', desc: 'Precise architectural terminology' },
                    ].map(({ name, desc }) => (
                      <button
                        key={name}
                        onClick={() => {
                          setActiveTone(name);
                          if (hasSelection) {
                            handleExecuteAction('tone_shift', `Rewrite text shifting delivery to a ${name} tone`, `Tone: ${name}`, name);
                          }
                          setActiveMenu(null);
                        }}
                        className="w-full px-3 py-1.5 text-left hover:bg-dialog-hover flex items-center justify-between text-dialog-text transition cursor-pointer"
                      >
                        <div>
                          <div className="font-medium">{name}</div>
                          <div className="text-[9.5px] text-dialog-text-muted">{desc}</div>
                        </div>
                        {activeTone === name && <Check className="w-3.5 h-3.5 text-brand-primary shrink-0" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Transform Format */}
              <div className="relative">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleMenu('transformMenu');
                  }}
                  className={`flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-dialog-hover text-[11px] font-sans text-dialog-text transition cursor-pointer ${
                    activeMenu === 'transformMenu' ? 'bg-dialog-hover ring-1 ring-brand-primary/40' : ''
                  }`}
                  title="Transform structure (Bullets, Steps, Table, Callout, FAQ)"
                >
                  <Layers className="w-3.5 h-3.5 text-cyan-600 shrink-0" />
                  <span className="font-medium whitespace-nowrap">Transform</span>
                  <ChevronDown className="w-2.5 h-2.5 text-dialog-text-muted shrink-0" />
                </button>

                {activeMenu === 'transformMenu' && (
                  <div className="absolute top-full left-0 mt-1 w-56 bg-dialog-bg border border-dialog-border rounded-lg shadow-xl py-1.5 z-50 text-xs animate-in fade-in duration-100">
                    <div className="px-3 py-1 text-[10px] font-semibold text-dialog-text-muted uppercase tracking-wider">
                      Structure Transformations
                    </div>
                    <button
                      onClick={() => handleExecuteAction('bulletize', 'Convert text into a structured bulleted list', 'To Bullets')}
                      className="w-full px-3 py-1.5 text-left hover:bg-dialog-hover flex items-center gap-2 cursor-pointer transition text-dialog-text"
                    >
                      <ListTodo className="w-3.5 h-3.5 text-blue-500" />
                      <span>Convert to Bulleted List</span>
                    </button>
                    <button
                      onClick={() => handleExecuteAction('numbered_steps', 'Convert text into sequential numbered steps', 'To Steps')}
                      className="w-full px-3 py-1.5 text-left hover:bg-dialog-hover flex items-center gap-2 cursor-pointer transition text-dialog-text"
                    >
                      <ListOrdered className="w-3.5 h-3.5 text-indigo-500" />
                      <span>Convert to Numbered Steps</span>
                    </button>
                    <button
                      onClick={() => handleExecuteAction('table', 'Convert content into a structured HTML comparison table', 'To Table')}
                      className="w-full px-3 py-1.5 text-left hover:bg-dialog-hover flex items-center gap-2 cursor-pointer transition text-dialog-text"
                    >
                      <TableIcon className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Convert to Data Table</span>
                    </button>
                    <button
                      onClick={() => handleExecuteAction('callout', 'Extract core takeaway into a styled callout box', 'To Callout')}
                      className="w-full px-3 py-1.5 text-left hover:bg-dialog-hover flex items-center gap-2 cursor-pointer transition text-dialog-text"
                    >
                      <Quote className="w-3.5 h-3.5 text-amber-500" />
                      <span>Convert to Callout Card</span>
                    </button>
                    <button
                      onClick={() => handleExecuteAction('faq', 'Convert content into an engaging Q&A FAQ', 'To FAQ')}
                      className="w-full px-3 py-1.5 text-left hover:bg-dialog-hover flex items-center gap-2 cursor-pointer transition text-dialog-text"
                    >
                      <HelpCircle className="w-3.5 h-3.5 text-purple-500" />
                      <span>Convert to Q&A FAQ</span>
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Row 2: Concise, Elaborate, Explain */}
            <div className="flex items-center gap-1">
              <button
                onClick={() => handleExecuteAction('concise', 'Condense text to be concise and punchy without losing facts', 'Make Concise')}
                className="flex items-center gap-0.5 px-1.5 py-0.5 rounded hover:bg-dialog-hover text-[11px] font-sans text-dialog-text transition cursor-pointer"
                title="Make selection concise and direct (removes filler phrases)"
              >
                <Minimize2 className="w-3 h-3 text-slate-600 dark:text-slate-300" />
                <span className="whitespace-nowrap font-medium">Concise</span>
              </button>
              <button
                onClick={() => handleExecuteAction('elaborate', 'Elaborate on text with professional context, pillars, and examples', 'Elaborate')}
                className="flex items-center gap-0.5 px-1.5 py-0.5 rounded hover:bg-dialog-hover text-[11px] font-sans text-dialog-text transition cursor-pointer"
                title="Elaborate and expand selected points"
              >
                <Maximize2 className="w-3 h-3 text-slate-600 dark:text-slate-300" />
                <span className="whitespace-nowrap font-medium">Elaborate</span>
              </button>
              <button
                onClick={() => handleExecuteAction('explain', 'Explain text simply and clearly in plain English avoiding jargon', 'Explain Selection')}
                className="flex items-center gap-0.5 px-1.5 py-0.5 rounded hover:bg-dialog-hover text-[11px] font-sans text-dialog-text transition cursor-pointer"
                title="Explain selected text simply in plain English"
              >
                <HelpCircle className="w-3 h-3 text-emerald-600" />
                <span className="whitespace-nowrap font-medium">Explain</span>
              </button>
            </div>
          </div>
        </div>
        <span className="text-[10px] font-sans tracking-wide pb-0.5 flex items-center gap-1">
          {hasSelection ? (
            <span className="font-bold text-amber-600 dark:text-amber-400">
              Selection ({selectedWordCount}w)
            </span>
          ) : (
            <span className="text-dialog-text-muted">Selection Actions</span>
          )}
        </span>
      </div>

      {/* GROUP 3: GENERATE & DRAFT */}
      <div className="flex flex-col items-center justify-between h-full border-r border-ribbon-border/60 px-1.5 shrink-0">
        <div className="flex items-center gap-1.5 h-[68px]">
          {/* Draft Section Button */}
          <button
            onClick={() => handleOpenPromptModal('draft')}
            className="flex flex-col items-center justify-center min-w-[50px] h-[58px] p-1 rounded hover:bg-dialog-hover border border-transparent transition cursor-pointer group text-dialog-text"
            title="Draft a new section with interactive Copilot prompt builder"
          >
            <Wand2 className="w-5 h-5 text-indigo-500" />
            <span className="text-[10px] leading-tight text-center mt-1 font-sans font-medium">
              Draft<br />Section
            </span>
          </button>

          {/* 2-row stack: Row 1 = Templates & Tables; Row 2 = Custom Prompts */}
          <div className="flex flex-col justify-between h-[58px] py-0.5">
            {/* Templates, Sections & Data Tables Dropdown */}
            <div className="relative">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleMenu('smartTemplates');
                }}
                className={`flex items-center gap-1 px-2 py-0.5 rounded hover:bg-dialog-hover text-[11px] font-sans text-dialog-text transition cursor-pointer ${
                  activeMenu === 'smartTemplates' ? 'bg-dialog-hover ring-1 ring-brand-primary/40' : ''
                }`}
                title="Insert pre-structured business, academic templates, sections & tables"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span className="font-medium whitespace-nowrap">Templates & Tables</span>
                <ChevronDown className="w-2.5 h-2.5 text-dialog-text-muted shrink-0" />
              </button>

              {activeMenu === 'smartTemplates' && (
                <div className="absolute top-full left-0 mt-1 w-64 bg-dialog-bg border border-dialog-border rounded-lg shadow-xl py-1.5 z-50 text-xs animate-in fade-in duration-100 max-h-80 overflow-y-auto">
                  {/* Document Blueprints */}
                  <div className="px-3 py-1 text-[10px] font-semibold text-dialog-text-muted uppercase tracking-wider">
                    Document Blueprints
                  </div>
                  {[
                    { id: 'executive summary', label: 'Executive Summary', desc: 'Core problem, solution & ROI metrics', icon: FileText, color: 'text-blue-500' },
                    { id: 'meeting minutes', label: 'Meeting Minutes & Actions', desc: 'Structured attendees, decisions & tasks', icon: ListTodo, color: 'text-amber-500' },
                    { id: 'business proposal', label: 'Business Proposal', desc: 'Methodology, deliverables & pricing', icon: Briefcase, color: 'text-purple-500' },
                    { id: 'swot', label: 'SWOT Analysis Matrix', desc: '2x2 internal & external matrix table', icon: TableIcon, color: 'text-emerald-500' },
                    { id: 'faq', label: 'FAQ Section', desc: 'Frequently Asked Questions & answers', icon: Zap, color: 'text-indigo-500' },
                    { id: 'project charter', label: 'Project Charter & Governance', desc: 'Purpose, milestones & timelines', icon: BookmarkCheck, color: 'text-cyan-500' },
                    { id: 'sop', label: 'Standard Operating Procedure (SOP)', desc: 'Purpose, scope & step-by-step procedure', icon: ShieldCheck, color: 'text-rose-500' },
                  ].map((tmpl) => (
                    <button
                      key={tmpl.id}
                      onClick={() => handleExecuteAction('draft', tmpl.id, tmpl.label, undefined, 'insert')}
                      className="w-full px-3 py-1.5 text-left hover:bg-dialog-hover flex items-center gap-2 cursor-pointer transition text-dialog-text"
                    >
                      <tmpl.icon className={`w-3.5 h-3.5 ${tmpl.color} shrink-0`} />
                      <div>
                        <div className="font-medium text-dialog-text">{tmpl.label}</div>
                        <div className="text-[10px] text-dialog-text-muted">{tmpl.desc}</div>
                      </div>
                    </button>
                  ))}

                  {/* Standard Sections */}
                  <div className="px-3 py-1 text-[10px] font-semibold text-dialog-text-muted uppercase tracking-wider border-t border-dialog-border/60 mt-1 pt-1.5">
                    Standard Sections
                  </div>
                  {[
                    { type: 'introduction', label: 'Introduction & Background' },
                    { type: 'methodology', label: 'Methodology & Architecture' },
                    { type: 'results', label: 'Results & Key Findings' },
                    { type: 'conclusion', label: 'Conclusion & Next Steps' },
                  ].map((sec) => (
                    <button
                      key={sec.type}
                      onClick={() => handleExecuteAction('draft', sec.type, sec.label, undefined, 'insert')}
                      className="w-full px-3 py-1.5 text-left hover:bg-dialog-hover text-dialog-text transition cursor-pointer flex items-center gap-2"
                    >
                      <FileText className="w-3.5 h-3.5 text-blue-500" />
                      <span>{sec.label}</span>
                    </button>
                  ))}

                  {/* Structured Data Tables */}
                  <div className="px-3 py-1 text-[10px] font-semibold text-dialog-text-muted uppercase tracking-wider border-t border-dialog-border/60 mt-1 pt-1.5">
                    Structured Data Tables
                  </div>
                  {[
                    { type: 'comparison', label: 'Product & Feature Comparison' },
                    { type: 'pricing', label: 'Pricing & Subscription Tiers' },
                    { type: 'proscons', label: 'Pros & Cons Matrix' },
                    { type: 'risk', label: 'Risk & Mitigation Matrix' },
                    { type: 'milestones', label: 'Milestone & Delivery Schedule' },
                  ].map((tbl) => (
                    <button
                      key={tbl.type}
                      onClick={() => handleExecuteAction('table', tbl.type, tbl.label, undefined, 'insert')}
                      className="w-full px-3 py-1.5 text-left hover:bg-dialog-hover text-dialog-text transition cursor-pointer flex items-center gap-2"
                    >
                      <TableIcon className="w-3.5 h-3.5 text-purple-500" />
                      <span>{tbl.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Custom Prompts Library Dropdown */}
            <div className="relative">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleMenu('customPromptsMenu');
                }}
                className={`flex items-center gap-1 px-2 py-0.5 rounded hover:bg-dialog-hover text-[11px] font-sans text-dialog-text transition cursor-pointer ${
                  activeMenu === 'customPromptsMenu' ? 'bg-dialog-hover ring-1 ring-brand-primary/40' : ''
                }`}
                title="Saved prompt shortcuts and templates library"
              >
                <BookmarkCheck className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                <span className="font-medium whitespace-nowrap">Custom Prompts</span>
                <ChevronDown className="w-2.5 h-2.5 text-dialog-text-muted shrink-0" />
              </button>

              {activeMenu === 'customPromptsMenu' && (
                <div className="absolute top-full left-0 mt-1 w-64 bg-dialog-bg border border-dialog-border rounded-lg shadow-xl py-1.5 z-50 text-xs animate-in fade-in duration-100 max-h-80 overflow-y-auto">
                  <div className="px-3 py-1 text-[10px] font-semibold text-dialog-text-muted uppercase tracking-wider flex items-center justify-between border-b border-border-subtle mb-1">
                    <span>Saved Prompts</span>
                    <button
                      onClick={() => {
                        setActiveMenu(null);
                        setCustomPromptModalOpen(true);
                      }}
                      className="text-brand-primary hover:underline text-[10px] font-medium cursor-pointer"
                    >
                      Manage
                    </button>
                  </div>

                  {customPrompts.slice(0, 6).map((cp) => (
                    <button
                      key={cp.id}
                      onClick={() => handleRunCustomPrompt(cp)}
                      className="w-full px-3 py-1.5 text-left hover:bg-dialog-hover flex flex-col transition cursor-pointer text-dialog-text"
                    >
                      <div className="font-medium flex items-center justify-between">
                        <span>{cp.title}</span>
                        <span className="text-[9px] px-1.5 py-0.2 rounded bg-surface-secondary text-dialog-text-muted uppercase">
                          {cp.category}
                        </span>
                      </div>
                      {cp.description && (
                        <span className="text-[10px] text-dialog-text-muted truncate">
                          {cp.description}
                        </span>
                      )}
                    </button>
                  ))}

                  <div className="border-t border-border-subtle mt-1 pt-1 px-2">
                    <button
                      onClick={() => {
                        setActiveMenu(null);
                        setCustomPromptModalOpen(true);
                      }}
                      className="w-full py-1.5 px-2 bg-brand-primary/10 hover:bg-brand-primary text-brand-primary hover:text-white rounded text-center font-medium text-xs transition cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <PlusCircle className="w-3.5 h-3.5" />
                      <span>Create & Manage Prompts...</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
        <span className="text-[10px] text-dialog-text-muted font-sans tracking-wide pb-0.5">
          Draft & Create
        </span>
      </div>

      {/* GROUP 4: TRANSFORM & INSIGHTS */}
      <div className="flex flex-col items-center justify-between h-full border-r border-ribbon-border/60 px-1.5 shrink-0">
        <div className="flex items-center gap-1.5 h-[68px]">
          {/* Summarize Dropdown */}
          <div className="relative">
            <button
              onClick={() => handleExecuteAction('summarize', 'Summarize key findings into executive summary and takeaways', 'Summarize')}
              className="flex flex-col items-center justify-center min-w-[50px] h-[58px] p-1 rounded hover:bg-dialog-hover border border-transparent transition cursor-pointer group text-dialog-text"
              title="Summarize document or active selection"
            >
              <div className="flex items-center gap-0.5">
                <FileText className="w-4 h-4 text-blue-600" />
                <span
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleMenu('summarizeMenu');
                  }}
                  className="p-0.5 hover:bg-black/10 rounded cursor-pointer"
                  title="Choose summary style"
                >
                  <ChevronDown className="w-3 h-3 text-dialog-text-muted" />
                </span>
              </div>
              <span className="text-[10px] leading-tight text-center mt-0.5 font-sans font-medium">
                Summarize<br />Text
              </span>
            </button>

            {activeMenu === 'summarizeMenu' && (
              <div className="absolute top-full left-0 mt-1 w-52 bg-dialog-bg border border-dialog-border rounded-lg shadow-xl py-1.5 z-50 text-xs animate-in fade-in duration-100">
                <div className="px-3 py-1 text-[10px] font-semibold text-dialog-text-muted uppercase tracking-wider">
                  Summary Mode
                </div>
                <button
                  onClick={() => handleExecuteAction('summarize', 'Provide an executive summary with bulleted takeaways', 'Executive Summary')}
                  className="w-full px-3 py-1.5 text-left hover:bg-dialog-hover text-dialog-text transition cursor-pointer"
                >
                  Executive Summary + Takeaways
                </button>
                <button
                  onClick={() => handleExecuteAction('summarize', 'Provide a 1-sentence TL;DR summary', '1-Sentence TL;DR')}
                  className="w-full px-3 py-1.5 text-left hover:bg-dialog-hover text-dialog-text transition cursor-pointer"
                >
                  1-Sentence TL;DR
                </button>
                <button
                  onClick={() => handleExecuteAction('summarize', 'Provide a 3-bullet core summary', 'Bullet Summary')}
                  className="w-full px-3 py-1.5 text-left hover:bg-dialog-hover text-dialog-text transition cursor-pointer"
                >
                  Key Bullet Points Only
                </button>
              </div>
            )}
          </div>

          {/* 2-row stack: Row 1 = Action Items + Proofread; Row 2 = Translate */}
          <div className="flex flex-col justify-between h-[58px] py-0.5">
            {/* Row 1: Action Items & Proofread */}
            <div className="flex items-center gap-1">
              <button
                onClick={() => handleExecuteAction('action_items', 'Extract all commitments, tasks, assignees, and deadlines into an HTML table', 'Action Items')}
                className="flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-dialog-hover text-[11px] font-sans text-dialog-text transition cursor-pointer"
                title="Extract tasks and deliverables into a table"
              >
                <ListTodo className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span className="font-medium whitespace-nowrap">Actions</span>
              </button>

              <button
                onClick={() => handleExecuteAction('proofread', 'Proofread for grammar, spelling, stylistic cadence, and clarity', 'Proofread')}
                className="flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-dialog-hover text-[11px] font-sans text-dialog-text transition cursor-pointer"
                title="Deep proofread and style check"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span className="font-medium whitespace-nowrap">Proofread</span>
              </button>
            </div>

            {/* Row 2: Translate Dropdown */}
            <div className="relative">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleMenu('translateMenu');
                }}
                className={`flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-dialog-hover text-[11px] font-sans text-dialog-text transition cursor-pointer ${
                  activeMenu === 'translateMenu' ? 'bg-dialog-hover ring-1 ring-brand-primary/40' : ''
                }`}
                title="Translate selection or document (12 languages & dedicated pane)"
              >
                <Globe className="w-3.5 h-3.5 text-cyan-600 shrink-0" />
                <span className="font-medium whitespace-nowrap">Translate</span>
                <ChevronDown className="w-2.5 h-2.5 text-dialog-text-muted shrink-0" />
              </button>

              {activeMenu === 'translateMenu' && (
                <div className="absolute top-full left-0 mt-1 w-56 bg-dialog-bg border border-dialog-border rounded-lg shadow-xl py-1.5 z-50 text-xs animate-in fade-in duration-100 max-h-80 overflow-y-auto">
                  <div className="px-3 py-1 text-[10px] font-semibold text-dialog-text-muted uppercase tracking-wider flex items-center justify-between border-b border-border-subtle mb-1">
                    <span>Translator</span>
                    <span className="text-[9px] text-[#185ABD] font-normal">Dedicated Pane</span>
                  </div>

                  <button
                    onClick={() => {
                      setActiveMenu(null);
                      useDocumentStore.getState().setTranslatorPaneOpen(true, hasSelection ? 'selection' : 'document');
                    }}
                    className="w-full px-3 py-2 text-left text-[#185ABD] hover:bg-dialog-hover font-semibold text-xs flex items-center justify-between transition cursor-pointer border-b border-border-subtle mb-1"
                  >
                    <div className="flex flex-col">
                      <span>Open Translator Pane</span>
                      <span className="text-[10px] text-dialog-text-muted font-normal">Side-by-side translation</span>
                    </div>
                    <SidebarOpen className="w-3.5 h-3.5" />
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
                      onClick={() => handleExecuteAction('translate', name, `Translate to ${name}`)}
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
        </div>
        <span className="text-[10px] text-dialog-text-muted font-sans tracking-wide pb-0.5">
          Transform & Insights
        </span>
      </div>

      {/* GROUP 5: MODEL, OUTPUT & SETTINGS */}
      <div className="flex flex-col items-center justify-between h-full px-1.5 shrink-0">
        <div className="flex items-center gap-1.5 h-[68px]">
          {/* 2-row stack: Row 1 = Model & Output; Row 2 = Persona */}
          <div className="flex flex-col justify-between h-[58px] py-0.5">
            {/* Row 1: Model Selector & Output Mode */}
            <div className="flex items-center gap-1">
              {/* Quick Model Selector Dropdown */}
              <div className="relative">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleMenu('modelSelectorMenu');
                  }}
                  className={`flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-dialog-hover text-[11px] font-sans text-dialog-text transition cursor-pointer max-w-[125px] border border-dialog-border ${
                    activeMenu === 'modelSelectorMenu' ? 'bg-dialog-hover ring-1 ring-brand-primary/40' : ''
                  }`}
                  title="Switch AI Model or provider"
                >
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      isConfigured ? 'bg-emerald-500' : 'bg-amber-500'
                    }`}
                  />
                  <span className="font-semibold truncate">{modelDisplayName}</span>
                  <ChevronDown className="w-2.5 h-2.5 text-dialog-text-muted shrink-0 ml-auto" />
                </button>

                {activeMenu === 'modelSelectorMenu' && (
                  <div className="absolute top-full right-0 mt-1 w-64 bg-dialog-bg border border-dialog-border rounded-lg shadow-xl py-1.5 z-50 text-xs animate-in fade-in duration-100">
                    <div className="px-3 py-1 text-[10px] font-semibold text-dialog-text-muted uppercase tracking-wider">
                      Active Intelligence Model
                    </div>
                    <button
                      onClick={() => {
                        setSettings({ provider: 'gemini', model: 'gemini-2.5-flash' });
                        setActiveMenu(null);
                      }}
                      className="w-full px-3 py-1.5 text-left hover:bg-dialog-hover flex items-center justify-between text-dialog-text transition cursor-pointer"
                    >
                      <div>
                        <div className="font-medium">Google Gemini 2.5 Flash</div>
                        <div className="text-[10px] text-dialog-text-muted">Recommended: Ultra-fast & capable</div>
                      </div>
                      {settings.provider === 'gemini' && settings.model === 'gemini-2.5-flash' && (
                        <Check className="w-3.5 h-3.5 text-brand-primary shrink-0" />
                      )}
                    </button>
                    <button
                      onClick={() => {
                        setSettings({ provider: 'gemini', model: 'gemini-2.5-pro' });
                        setActiveMenu(null);
                      }}
                      className="w-full px-3 py-1.5 text-left hover:bg-dialog-hover flex items-center justify-between text-dialog-text transition cursor-pointer"
                    >
                      <div>
                        <div className="font-medium">Google Gemini 2.5 Pro</div>
                        <div className="text-[10px] text-dialog-text-muted">Deep reasoning & complex synthesis</div>
                      </div>
                      {settings.provider === 'gemini' && settings.model === 'gemini-2.5-pro' && (
                        <Check className="w-3.5 h-3.5 text-brand-primary shrink-0" />
                      )}
                    </button>
                    <button
                      onClick={() => {
                        setSettings({ provider: 'openai', model: 'gpt-4o-mini' });
                        setActiveMenu(null);
                      }}
                      className="w-full px-3 py-1.5 text-left hover:bg-dialog-hover flex items-center justify-between text-dialog-text transition cursor-pointer"
                    >
                      <div>
                        <div className="font-medium">OpenAI GPT-4o Mini</div>
                        <div className="text-[10px] text-dialog-text-muted">Fast & cost-efficient</div>
                      </div>
                      {settings.provider === 'openai' && settings.model === 'gpt-4o-mini' && (
                        <Check className="w-3.5 h-3.5 text-brand-primary shrink-0" />
                      )}
                    </button>
                    <button
                      onClick={() => {
                        setSettings({ provider: 'openai', model: 'gpt-4o' });
                        setActiveMenu(null);
                      }}
                      className="w-full px-3 py-1.5 text-left hover:bg-dialog-hover flex items-center justify-between text-dialog-text transition cursor-pointer"
                    >
                      <div>
                        <div className="font-medium">OpenAI GPT-4o</div>
                        <div className="text-[10px] text-dialog-text-muted">High intelligence flagship</div>
                      </div>
                      {settings.provider === 'openai' && settings.model === 'gpt-4o' && (
                        <Check className="w-3.5 h-3.5 text-brand-primary shrink-0" />
                      )}
                    </button>
                    <button
                      onClick={() => {
                        setSettings({
                          provider: 'custom',
                          model: settings.model?.startsWith('gemini') || settings.model?.startsWith('gpt') ? 'llama3.2' : settings.model,
                          customEndpoint: settings.customEndpoint || 'http://localhost:11434/v1',
                        });
                        setActiveMenu(null);
                      }}
                      className="w-full px-3 py-1.5 text-left hover:bg-dialog-hover flex items-center justify-between text-dialog-text transition cursor-pointer border-t border-dialog-border/60 mt-1 pt-1.5"
                    >
                      <div>
                        <div className="font-medium text-indigo-600 dark:text-indigo-400">Local Ollama</div>
                        <div className="text-[10px] text-dialog-text-muted">Localhost API (http://localhost:11434/v1)</div>
                      </div>
                      {settings.provider === 'custom' && (
                        <Check className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                      )}
                    </button>
                    <div className="border-t border-dialog-border mt-1 pt-1 px-2">
                      <button
                        onClick={() => {
                          setActiveMenu(null);
                          setSettingsOpen(true);
                        }}
                        className="w-full py-1 text-center text-[11px] text-brand-primary hover:underline font-medium cursor-pointer"
                      >
                        Configure API Keys & Endpoints...
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Output Mode Quick Toggle */}
              <div className="relative">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleMenu('outputModeMenu');
                  }}
                  className={`flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-dialog-hover text-[11px] font-sans text-dialog-text transition cursor-pointer ${
                    activeMenu === 'outputModeMenu' ? 'bg-dialog-hover ring-1 ring-brand-primary/40' : ''
                  }`}
                  title="Destination: Where Copilot text outputs are placed"
                >
                  <Sliders className="w-3 h-3 text-slate-700 dark:text-slate-200 shrink-0" />
                  <span className="font-semibold capitalize">{outputMode}</span>
                  <ChevronDown className="w-2 h-2 text-dialog-text-muted shrink-0" />
                </button>

                {activeMenu === 'outputModeMenu' && (
                  <div className="absolute top-full right-0 mt-1 w-52 bg-dialog-bg border border-dialog-border rounded-lg shadow-xl py-1.5 z-50 text-xs animate-in fade-in duration-100">
                    <div className="px-3 py-1 text-[10px] font-semibold text-dialog-text-muted uppercase tracking-wider">
                      Target Destination
                    </div>
                    {[
                      { id: 'replace', name: 'Replace Selection', desc: 'Overwrites selected text in-place' },
                      { id: 'insert', name: 'Insert Below', desc: 'Appends output below cursor/selection' },
                      { id: 'sidepane', name: 'Open in Side Pane', desc: 'Displays in Copilot chat for preview' },
                    ].map((m) => (
                      <button
                        key={m.id}
                        onClick={() => {
                          setOutputMode(m.id as CopilotOutputMode);
                          setActiveMenu(null);
                        }}
                        className="w-full px-3 py-1.5 text-left hover:bg-dialog-hover flex items-center justify-between text-dialog-text transition cursor-pointer"
                      >
                        <div>
                          <div className="font-medium">{m.name}</div>
                          <div className="text-[9.5px] text-dialog-text-muted">{m.desc}</div>
                        </div>
                        {outputMode === m.id && <Check className="w-3.5 h-3.5 text-brand-primary shrink-0" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Row 2: Persona Dropdown */}
            <div className="relative">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleMenu('personaMenu');
                }}
                className={`flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-dialog-hover text-[11px] font-sans text-dialog-text transition cursor-pointer ${
                  activeMenu === 'personaMenu' ? 'bg-dialog-hover ring-1 ring-brand-primary/40' : ''
                }`}
                title="Select Copilot Assistant Persona"
              >
                <UserCheck className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                <span className="font-medium whitespace-nowrap capitalize">{persona} Persona</span>
                <ChevronDown className="w-2.5 h-2.5 text-dialog-text-muted shrink-0" />
              </button>

              {activeMenu === 'personaMenu' && (
                <div className="absolute top-full right-0 mt-1 w-56 bg-dialog-bg border border-dialog-border rounded-lg shadow-xl py-1.5 z-50 text-xs animate-in fade-in duration-100">
                  <div className="px-3 py-1 text-[10px] font-semibold text-dialog-text-muted uppercase tracking-wider">
                    AI Assistant Persona
                  </div>
                  {[
                    { id: 'general', name: 'General Copilot', desc: 'Balanced, standard professional' },
                    { id: 'executive', name: 'Executive Leader', desc: 'High-level, strategic, ROI-focused' },
                    { id: 'academic', name: 'Academic Researcher', desc: 'Methodical, formal, rigorous' },
                    { id: 'creative', name: 'Creative Copywriter', desc: 'Vivid imagery and storytelling' },
                    { id: 'legal', name: 'Legal & Compliance', desc: 'Precise, cautious, unambiguous' },
                    { id: 'technical', name: 'Technical Architect', desc: 'Detailed specifications and mechanics' },
                  ].map((p) => (
                    <button
                      key={p.id}
                      onClick={() => {
                        setPersona(p.id as CopilotPersona);
                        setActiveMenu(null);
                      }}
                      className="w-full px-3 py-1.5 text-left hover:bg-dialog-hover flex items-center justify-between text-dialog-text transition cursor-pointer"
                    >
                      <div>
                        <div className="font-medium">{p.name}</div>
                        <div className="text-[9.5px] text-dialog-text-muted">{p.desc}</div>
                      </div>
                      {persona === p.id && <Check className="w-3.5 h-3.5 text-brand-primary shrink-0" />}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* AI Settings BYOK Button */}
          <button
            onClick={() => setSettingsOpen(true)}
            className="flex flex-col items-center justify-center min-w-[48px] h-[58px] p-1 rounded hover:bg-dialog-hover border border-transparent transition cursor-pointer group text-dialog-text"
            title="Bring Your Own Key: Configure Google Gemini, OpenAI, or local Ollama endpoint"
          >
            <div className="relative">
              <Key className="w-4 h-4 text-brand-primary" />
              <Settings className="w-3 h-3 text-dialog-text-muted absolute -bottom-1 -right-1" />
            </div>
            <span className="text-[10px] leading-tight text-center mt-1 font-sans font-semibold">
              AI Settings<br />(BYOK)
            </span>
          </button>
        </div>
        <span className="text-[10px] text-dialog-text-muted font-sans tracking-wide pb-0.5">
          Model & Settings
        </span>
      </div>
    </div>
  );
});

CopilotTab.displayName = 'CopilotTab';
