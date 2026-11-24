import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Sparkles,
  Wand2,
  FileText,
  Table as TableIcon,
  CheckCircle2,
  ListTodo,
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
  Lock,
} from 'lucide-react';
import { useDocumentStore } from '../../../store/documentStore';
import {
  useCopilotStore,
  CopilotPersona,
  CopilotOutputMode,
  CustomPrompt,
} from '../../../store/copilotStore';
import { generateCopilotContent, isNoDataResponse, extractProofreadCleanText } from '../../../services/aiService';
import { TauriDocxService } from '../../../services/tauriDocxService';

interface BlueprintTemplate {
  id: string;
  label: string;
  desc: string;
  icon: any;
  color: string;
  prompt: string;
}

const BLUEPRINT_TEMPLATES: BlueprintTemplate[] = [
  {
    id: 'executive summary',
    label: 'Executive Summary',
    desc: 'Core problem, solution & ROI metrics',
    icon: FileText,
    color: 'text-blue-500',
    prompt: 'Draft an Executive Summary: include high-level business challenge, proposed solution architecture, expected ROI & quantifiable benefits, and strategic next steps.',
  },
  {
    id: 'meeting minutes',
    label: 'Meeting Minutes & Actions',
    desc: 'Structured attendees, decisions & tasks',
    icon: ListTodo,
    color: 'text-amber-500',
    prompt: 'Draft comprehensive Meeting Minutes: include Meeting Title, Date & Time, Attendees, Meeting Objectives, Key Discussion Points, Formal Decisions Made, and an Action Items Table (Task, Assignee, Priority, Due Date).',
  },
  {
    id: 'business proposal',
    label: 'Business Proposal',
    desc: 'Methodology, deliverables & pricing',
    icon: Briefcase,
    color: 'text-purple-500',
    prompt: 'Draft a formal Business Proposal: include Executive Overview, Client Needs & Objectives, Proposed Solution Architecture, Key Deliverables Table, Implementation Timeline, and Investment & Terms.',
  },
  {
    id: 'technical spec',
    label: 'Technical Architecture & Spec',
    desc: 'System design, components & data flow',
    icon: Layers,
    color: 'text-cyan-500',
    prompt: 'Draft a Technical Architecture Specification: include Architecture Overview, System Context Diagram Description, Core Components & Interfaces, Data Storage & Flow, Non-Functional Requirements (Scalability, Security, Latency), and Deployment Strategy.',
  },
  {
    id: 'project charter',
    label: 'Project Charter & Governance',
    desc: 'Purpose, milestones & timelines',
    icon: BookmarkCheck,
    color: 'text-blue-600',
    prompt: 'Draft a formal Project Charter: include Project Purpose & Scope, Success Criteria, Project Governance & Key Stakeholders, Milestone Schedule Table, and Assumptions & Constraints.',
  },
  {
    id: 'swot',
    label: 'SWOT Analysis Matrix',
    desc: '2x2 internal & external matrix table',
    icon: TableIcon,
    color: 'text-emerald-500',
    prompt: 'Generate a comprehensive 2x2 SWOT Analysis Matrix formatted as an HTML table (Strengths, Weaknesses, Opportunities, Threats) followed by strategic implications and recommendations.',
  },
  {
    id: 'sop',
    label: 'Standard Operating Procedure (SOP)',
    desc: 'Purpose, scope & step-by-step procedure',
    icon: ShieldCheck,
    color: 'text-rose-500',
    prompt: 'Draft a Standard Operating Procedure (SOP): include SOP Title, Document Control (Effective Date, Version, Owner), Purpose & Scope, Prerequisites & Safety, Numbered Step-by-Step Procedure, and Quality Control Verification Checklist.',
  },
  {
    id: 'faq',
    label: 'FAQ Section',
    desc: 'Frequently Asked Questions & answers',
    icon: Zap,
    color: 'text-indigo-500',
    prompt: 'Draft a professional FAQ Section with 4 core stakeholder questions (using <h4> for questions and <p> for thorough, reassuring answers).',
  },
  {
    id: 'case study',
    label: 'Client Case Study',
    desc: 'Challenge, solution & measured outcomes',
    icon: Sparkles,
    color: 'text-teal-500',
    prompt: 'Draft a compelling Customer Case Study: include Customer Profile & Background, Core Challenge & Pain Points, Implemented Solution Architecture, and Measured Results & Key ROI Metrics.',
  },
];

const STANDARD_SECTIONS = [
  {
    type: 'introduction',
    label: 'Introduction & Background',
    desc: 'Context, challenge, and document scope',
    prompt: 'Draft a compelling Introduction & Background section establishing document context, background, problem statement, and core objectives.',
  },
  {
    type: 'market_analysis',
    label: 'Market & Landscape Overview',
    desc: 'Industry trends, benchmarks & competitive landscape',
    prompt: 'Draft a thorough Market & Landscape Overview section analyzing relevant industry trends, key benchmarks, competitive landscape, and strategic opportunities.',
  },
  {
    type: 'methodology',
    label: 'Methodology & Framework',
    desc: 'Systematic approach, tools, and execution model',
    prompt: 'Draft a rigorous Methodology & Framework section outlining the systematic approach, procedural frameworks, tools, and technical specifications.',
  },
  {
    type: 'results',
    label: 'Results & Key Findings',
    desc: 'Quantifiable metrics, observations & outcomes',
    prompt: 'Draft an analytical Results & Key Findings section highlighting quantifiable metrics, performance outcomes, key observations, and data points.',
  },
  {
    type: 'discussion',
    label: 'Discussion & Strategic Implications',
    desc: 'Impact analysis, trade-offs & risks',
    prompt: 'Draft a critical Discussion & Strategic Implications section synthesizing the findings, evaluating operational trade-offs, risks, and organizational impact.',
  },
  {
    type: 'conclusion',
    label: 'Conclusion & Next Steps',
    desc: 'Decisive takeaways, milestones & recommendations',
    prompt: 'Draft a decisive Conclusion & Next Steps section summarizing findings, key recommendations, immediate milestones, and owner accountability.',
  },
];

const DATA_TABLES = [
  {
    type: 'comparison',
    label: 'Product & Feature Comparison',
    desc: 'Feature-by-feature evaluation across tiers',
    prompt: 'Generate an HTML comparison table with columns (Feature / Capability, Standard Tier, Professional Tier, Enterprise Tier, Notes) comparing 5 key capabilities.',
  },
  {
    type: 'pricing',
    label: 'Pricing & Subscription Tiers',
    desc: 'Tier pricing, billing cycles & included quotas',
    prompt: 'Generate an HTML pricing table with columns (Plan Tier, Monthly Price, Annual Price, Included Features, Ideal For) for 3 pricing tiers.',
  },
  {
    type: 'proscons',
    label: 'Pros & Cons Matrix',
    desc: '2-column balanced trade-off assessment',
    prompt: 'Generate a balanced 2-column HTML table (Advantages / Pros, Considerations / Limitations) with 4-5 bulleted points in each cell.',
  },
  {
    type: 'risk',
    label: 'Risk & Mitigation Matrix',
    desc: 'Severity, likelihood, strategy & owner',
    prompt: 'Generate a 5-column Risk Assessment and Mitigation HTML table (Risk Description, Severity [High/Med/Low], Likelihood, Mitigation Strategy, Risk Owner).',
  },
  {
    type: 'milestones',
    label: 'Milestone & Delivery Schedule',
    desc: 'Phases, deliverables, target dates & owners',
    prompt: 'Generate an HTML Milestone Delivery Schedule table with columns (Phase / Milestone, Key Deliverables, Target Completion Date, Owner, Status).',
  },
  {
    type: 'kpi',
    label: 'KPI & Performance Scorecard',
    desc: 'Key metrics, baselines, targets & statuses',
    prompt: 'Generate an HTML Key Performance Indicator (KPI) Scorecard table with columns (Strategic Objective, KPI Metric, Baseline Value, Target Goal, Current Status).',
  },
];

export interface CopilotTabProps {
  selectedText?: string;
  onInsertHtml?: (html: string) => void;
  onReplaceSelection?: (html: string) => void;
  onInsertAiOutput?: (html: string, mode: 'insert' | 'replace') => void;
  onExecuteCommand?: (command: string, value?: string) => void;
}

export const CopilotTab: React.FC<CopilotTabProps> = React.memo(({
  selectedText = '',
  onInsertHtml,
  onReplaceSelection,
  onInsertAiOutput,
}) => {
  const { isCopilotOpen, setCopilotOpen, openOptionsToTab } = useDocumentStore();
  const {
    settings,
    setSettings,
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

  const isConfigured = settings.provider === 'custom'
    ? Boolean(settings.customEndpoint?.trim())
    : Boolean(settings.apiKey?.trim());

  const handleLockedClick = useCallback((e?: React.MouseEvent) => {
    e?.stopPropagation();
    e?.preventDefault();
    openOptionsToTab('copilot');
  }, [openOptionsToTab]);

  const toggleMenu = (name: string) => {
    if (!isConfigured) {
      return;
    }
    setActiveMenu((prev) => (prev === name ? null : name));
  };

  const activeSelectedText = (selectedText && selectedText.trim())
    || (typeof TauriDocxService !== 'undefined' ? TauriDocxService.getSelectedText()?.trim() : '')
    || '';
  const hasSelection = Boolean(activeSelectedText);
  const selectedWordCount = hasSelection ? activeSelectedText.split(/\s+/).length : 0;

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
      // Explain action always routes to Copilot pane and never alters the document
      const effectiveMode = action === 'explain' ? 'sidepane' : (explicitOutputMode || outputMode);

      // Validate configuration before execution
      const hasConfig = settings.provider === 'custom'
        ? Boolean(settings.customEndpoint?.trim())
        : Boolean(settings.apiKey?.trim());

      if (!hasConfig) {
        openOptionsToTab('copilot');
        return;
      }

      // 1. Resolve selected text and document context reliably
      let currentSelected = (selectedText && selectedText.trim()) || '';
      if (!currentSelected && typeof TauriDocxService !== 'undefined') {
        currentSelected = TauriDocxService.getSelectedText()?.trim() || '';
      }

      // 2. If no text is selected but action is a rewrite, proofread or transformation action,
      // check if there is text in the current paragraph and auto-select it!
      const isSelectionAction = [
        'rewrite', 'concise', 'elaborate', 'explain',
        'bulletize', 'numbered_steps', 'callout', 'faq', 'tone_shift', 'proofread'
      ].includes(action);

      if (!currentSelected && isSelectionAction && typeof TauriDocxService !== 'undefined') {
        const currentPara = TauriDocxService.getCurrentParagraphText()?.trim();
        if (currentPara) {
          if (action !== 'explain') {
            TauriDocxService.selectCurrentBlock();
          }
          currentSelected = currentPara;
        } else {
          // Document or paragraph is empty, open prompt modal so user can tell Copilot what to draft
          handleOpenPromptModal(action, prompt);
          return;
        }
      }

      const fullDocText = typeof TauriDocxService !== 'undefined'
        ? TauriDocxService.getFullDocumentText()?.trim() || ''
        : '';

      // For summarize, action items, or translate, if no selection, ensure document has content
      if (!currentSelected && ['summarize', 'action_items', 'translate'].includes(action) && !fullDocText) {
        setCopilotOpen(true);
        addMessage({
          role: 'assistant',
          content: `<div class="p-3 bg-blue-50 dark:bg-blue-950/30 border border-blue-300 dark:border-blue-800 rounded-lg text-blue-900 dark:text-blue-200 text-xs">
            <strong>Document Empty:</strong> Please write or paste content in your document before running ${label}.
          </div>`,
          action,
        });
        return;
      }

      const hasValidSelection = Boolean(currentSelected);

      // If action is explain, user chose side pane, or has no insertion handlers, route through side pane
      if (action === 'explain' || effectiveMode === 'sidepane' || (!onReplaceSelection && !onInsertHtml)) {
        setCopilotOpen(true);
        triggerAction({
          id: `action-${Date.now()}`,
          action,
          prompt,
          label,
          targetTone: chosenTone,
          outputMode: 'sidepane',
          selectedText: currentSelected,
        });
        return;
      }

      // Execute directly with resilient fallback
      useCopilotStore.getState().startGenerating(`Generating ${label}...`, undefined, currentSelected);
      try {
        const res = await generateCopilotContent({
          settings,
          action,
          prompt,
          selectedText: currentSelected,
          fullDocumentText: fullDocText,
          tone: chosenTone,
          persona,
        });

        // Check for "no data" response from AI or empty data condition
        if (isNoDataResponse(res.rawText) || isNoDataResponse(res.html)) {
          useDocumentStore.getState().showMessageBox({
            title: 'No Data Provided',
            message: 'No proper data was provided or the document is empty. Please add or select content before using this feature.',
            type: 'warning',
          });
          return;
        }

        if (!res.html || !res.html.trim()) {
          throw new Error('AI generation returned an empty response. Original text has been preserved.');
        }

        const contentToInsert = action === 'proofread' ? extractProofreadCleanText(res.html) : res.html;

        if (onInsertAiOutput) {
          onInsertAiOutput(contentToInsert, effectiveMode === 'replace' && hasValidSelection ? 'replace' : 'insert');
        } else if (effectiveMode === 'replace' && hasValidSelection && onReplaceSelection) {
          onReplaceSelection(contentToInsert);
        } else if (effectiveMode === 'insert' && onInsertHtml) {
          if (typeof TauriDocxService !== 'undefined') {
            TauriDocxService.clearSelection();
          }
          onInsertHtml(contentToInsert);
        } else if (hasValidSelection && onReplaceSelection) {
          onReplaceSelection(contentToInsert);
        } else if (onInsertHtml) {
          if (typeof TauriDocxService !== 'undefined') {
            TauriDocxService.clearSelection();
          }
          onInsertHtml(contentToInsert);
        } else if (onReplaceSelection) {
          onReplaceSelection(contentToInsert);
        }

        // Also record in Copilot history
        addMessage({
          role: 'user',
          content: `${label}: ${prompt || (hasValidSelection ? 'Selected Text' : 'Document')}`,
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
      } finally {
        useCopilotStore.getState().stopGenerating();
      }
    },
    [
      activeTone,
      outputMode,
      onReplaceSelection,
      onInsertHtml,
      onInsertAiOutput,
      setCopilotOpen,
      triggerAction,
      settings,
      selectedText,
      persona,
      addMessage,
      openOptionsToTab,
    ]
  );

  const handleOpenPromptModal = useCallback((actionType = 'draft', initialPrompt = '') => {
    setActiveMenu(null);
    if (!isConfigured) {
      return;
    }
    let targetSelected = (selectedText && selectedText.trim()) || '';
    if (!targetSelected && typeof TauriDocxService !== 'undefined') {
      targetSelected = TauriDocxService.getSelectedText()?.trim() || '';
    }
    openPromptDialog({
      title: targetSelected ? `Copilot: Transform Selection` : `Draft with Copilot`,
      initialPrompt,
      selectedText: targetSelected,
      actionType,
      onExecute: (p, t, m) => handleExecuteAction(actionType, p, 'Copilot Action', t, m),
    });
  }, [selectedText, openPromptDialog, handleExecuteAction, isConfigured]);

  const handleRunCustomPrompt = (cp: CustomPrompt) => {
    setActiveMenu(null);
    if (!isConfigured) {
      return;
    }
    handleExecuteAction(cp.actionType, cp.promptTemplate, cp.title, cp.tone || activeTone);
  };

  const modelDisplayName = settings.provider === 'gemini'
    ? `Gemini ${settings.model.replace('gemini-', '')}`
    : settings.provider === 'openai'
    ? `OpenAI ${settings.model}`
    : `Ollama (${settings.model || 'llama3.2'})`;

  return (
    <div
      ref={containerRef}
      className="relative flex items-center h-full px-1 overflow-visible select-none text-slate-700 dark:text-slate-200"
    >
      {/* FLOATING LOCKED MESSAGE OVER THE RIBBON (persistent, cannot be closed, keeps ribbon layout under it completely intact) */}
      {!isConfigured && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-40 pointer-events-auto flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-white/95 dark:bg-[#1e1e1e]/95 backdrop-blur-md border border-amber-400/80 dark:border-amber-500/70 text-slate-800 dark:text-slate-100 shadow-2xl ring-1 ring-amber-500/20 animate-in fade-in zoom-in-95 duration-200 select-none">
          <div className="p-1.5 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400 shrink-0">
            <Lock className="w-4 h-4" />
          </div>
          <div className="flex flex-col text-left pr-1">
            <span className="text-[11px] font-bold leading-tight text-slate-900 dark:text-white flex items-center gap-1">
              Copilot Locked
            </span>
            <span className="text-[9.5px] text-slate-500 dark:text-slate-400 leading-tight whitespace-nowrap">
              Add your API key in File &gt; Options to unlock AI features
            </span>
          </div>
          <button
            onClick={handleLockedClick}
            className="px-3 py-1 bg-brand-primary hover:bg-brand-primary-hover text-white text-[11px] font-semibold rounded-lg shadow-2xs transition cursor-pointer flex items-center gap-1.5 shrink-0"
            title="Open File > Options > Copilot & AI (BYOK)"
          >
            <Key className="w-3.5 h-3.5" />
            <span>Setup Key</span>
          </button>
        </div>
      )}

      {/* LOCKED BACKDROP OVERLAY: Intercepts clicks and displays not-allowed cursor */}
      {!isConfigured && (
        <div
          className="absolute inset-0 z-30 cursor-not-allowed bg-slate-50/5 dark:bg-black/5"
          onClick={(e) => {
            e.stopPropagation();
            e.preventDefault();
          }}
          onMouseDown={(e) => {
            e.stopPropagation();
            e.preventDefault();
          }}
          aria-hidden="true"
        />
      )}

      {/* RIBBON GROUPS CONTAINER */}
      <div
        className={`flex items-center h-full transition-opacity duration-200 ${
          !isConfigured ? 'pointer-events-none select-none opacity-40' : ''
        }`}
        aria-disabled={!isConfigured}
      >
        {/* GROUP 1: ASSISTANT */}
        <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] dark:border-slate-700 px-1.5 shrink-0">
          <div className="flex items-center gap-1.5 h-[68px]">
            {/* Toggle Side Pane Button */}
            <button
              disabled={!isConfigured}
              tabIndex={!isConfigured ? -1 : 0}
              onClick={() => {
                if (!isConfigured) return;
                setCopilotOpen(!isCopilotOpen);
              }}
              className={`relative flex flex-col items-center justify-center min-w-[50px] h-[58px] p-1 rounded hover:bg-slate-200/80 dark:hover:bg-slate-700/80 border transition group ${
                !isConfigured
                  ? 'border-transparent text-slate-700 dark:text-slate-200 cursor-not-allowed'
                  : isCopilotOpen
                  ? 'bg-brand-primary/10 border-brand-primary text-brand-primary font-semibold hover:border-brand-primary cursor-pointer'
                  : 'border-transparent hover:border-slate-300 dark:hover:border-slate-600 text-slate-700 dark:text-slate-200 cursor-pointer'
              }`}
              title={!isConfigured ? 'Copilot Locked: Configure key in File > Options' : 'Toggle Microsoft Copilot right-aligned side drawer'}
            >
              <div className="relative">
                <Sparkles className="w-5 h-5 text-amber-500 animate-pulse" />
                {!isConfigured ? (
                  <span className="absolute -top-1 -right-1 p-0.5 rounded-full bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-400/40">
                    <Lock className="w-2.5 h-2.5" />
                  </span>
                ) : isCopilotOpen ? (
                  <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-black" />
                ) : null}
              </div>
              <span className="text-[10px] leading-tight text-center mt-1 font-sans font-medium">
                Copilot<br />Pane
              </span>
            </button>

            {/* 2-row stack: Ask Copilot & New Topic */}
            <div className="flex flex-col justify-between h-[58px] py-0.5">
              {/* Ask Copilot / Chat Assistant */}
              <button
                disabled={!isConfigured}
                tabIndex={!isConfigured ? -1 : 0}
                onClick={() => {
                  if (!isConfigured) return;
                  setCopilotOpen(true);
                  setTimeout(() => {
                    const el = document.getElementById('copilot-drawer-textarea');
                    el?.focus();
                  }, 120);
                }}
                className={`flex items-center gap-1.5 px-2 py-1 rounded hover:bg-slate-200/80 dark:hover:bg-slate-700/80 border border-transparent hover:border-slate-300 dark:hover:border-slate-600 text-[11px] font-sans text-slate-700 dark:text-slate-200 transition relative ${
                  !isConfigured ? 'cursor-not-allowed' : 'cursor-pointer'
                }`}
                title={!isConfigured ? 'Copilot Locked: Configure key in File > Options' : 'Ask Copilot questions and chat in side pane'}
              >
                <Sparkles className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                <span className="font-medium whitespace-nowrap">Ask Copilot</span>
                {!isConfigured && <Lock className="w-2.5 h-2.5 text-amber-500 ml-0.5 shrink-0" />}
              </button>

              {/* New Topic Button */}
              <button
                disabled={!isConfigured}
                tabIndex={!isConfigured ? -1 : 0}
                onClick={() => {
                  if (!isConfigured) return;
                  setCopilotOpen(true);
                  clearMessages();
                }}
                className={`flex items-center gap-1.5 px-2 py-1 rounded hover:bg-slate-200/80 dark:hover:bg-slate-700/80 border border-transparent hover:border-slate-300 dark:hover:border-slate-600 text-[11px] font-sans text-slate-700 dark:text-slate-200 transition ${
                  !isConfigured ? 'cursor-not-allowed' : 'cursor-pointer'
                }`}
                title={!isConfigured ? 'Copilot Locked: Configure key in File > Options' : 'Start a fresh conversation topic'}
              >
                <PlusCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span className="font-medium whitespace-nowrap">New Topic</span>
              </button>
            </div>
          </div>
          <span className="text-[10px] text-slate-400 dark:text-slate-400 font-sans tracking-wide pb-0.5 flex items-center gap-1">
            {!isConfigured && <Lock className="w-2.5 h-2.5 text-amber-500" />}
            <span>Assistant</span>
          </span>
        </div>

      {/* GROUP 2: DRAFT & CREATE (Reordered to 2nd position) */}
      <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] dark:border-slate-700 px-1.5 shrink-0">
        <div className="flex items-center gap-1.5 h-[68px]">
          {/* Draft Section Button */}
          <button
            disabled={!isConfigured}
            tabIndex={!isConfigured ? -1 : 0}
            onClick={() => {
              if (!isConfigured) return;
              handleOpenPromptModal('draft');
            }}
            className={`relative flex flex-col items-center justify-center min-w-[50px] h-[58px] p-1 rounded hover:bg-slate-200/80 dark:hover:bg-slate-700/80 border border-transparent hover:border-slate-300 dark:hover:border-slate-600 transition group text-slate-700 dark:text-slate-200 ${
              !isConfigured ? 'cursor-not-allowed' : 'cursor-pointer'
            }`}
            title={!isConfigured ? 'Copilot Locked: Configure key in File > Options' : 'Draft a new section with interactive Copilot prompt builder'}
          >
            <div className="relative">
              <Wand2 className="w-5 h-5 text-indigo-500" />
              {!isConfigured && (
                <span className="absolute -top-1 -right-1 p-0.5 rounded-full bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-400/40">
                  <Lock className="w-2.5 h-2.5" />
                </span>
              )}
            </div>
            <span className="text-[10px] leading-tight text-center mt-1 font-sans font-medium">
              Draft<br />Section
            </span>
          </button>

          {/* 2-row stack: Row 1 = Templates & Tables; Row 2 = Custom Prompts */}
          <div className="flex flex-col justify-between h-[58px] py-0.5">
            {/* Templates, Sections & Data Tables Dropdown */}
            <div className="relative">
              <button
                disabled={!isConfigured}
                tabIndex={!isConfigured ? -1 : 0}
                onClick={(e) => {
                  e.stopPropagation();
                  if (!isConfigured) return;
                  toggleMenu('smartTemplates');
                }}
                className={`flex items-center gap-1 px-2 py-0.5 rounded hover:bg-slate-200/80 dark:hover:bg-slate-700/80 border border-transparent hover:border-slate-300 dark:hover:border-slate-600 text-[11px] font-sans text-slate-700 dark:text-slate-200 transition ${
                  !isConfigured ? 'cursor-not-allowed' : 'cursor-pointer'
                } ${
                  activeMenu === 'smartTemplates' ? 'bg-slate-200 dark:bg-slate-700 border-slate-300 dark:border-slate-600 text-slate-900 dark:text-white font-semibold' : ''
                }`}
                title="Insert pre-structured business, academic templates, sections & tables"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span className="font-medium whitespace-nowrap">Templates & Blueprints</span>
                {!isConfigured ? (
                  <Lock className="w-2.5 h-2.5 text-amber-500 shrink-0" />
                ) : (
                  <ChevronDown className="w-2.5 h-2.5 text-slate-500 dark:text-slate-400 shrink-0" />
                )}
              </button>

              {activeMenu === 'smartTemplates' && isConfigured && (
                <div className="absolute top-full left-0 mt-1 w-84 bg-white dark:bg-[#252526] border border-slate-300 dark:border-slate-700 rounded-lg shadow-xl py-1.5 z-50 text-xs animate-in fade-in duration-100 max-h-96 overflow-y-auto">
                  {/* Document Blueprints */}
                  <div className="px-3.5 py-1.5 text-[10px] font-semibold text-slate-400 uppercase tracking-wider flex items-center justify-between">
                    <span>Document Blueprints</span>
                    <span className="text-[9px] font-normal text-slate-400 lowercase">click to customize · ⚡ direct</span>
                  </div>
                  {BLUEPRINT_TEMPLATES.map((tmpl) => (
                    <div
                      key={tmpl.id}
                      onClick={() => handleOpenPromptModal('draft', tmpl.prompt)}
                      className="group relative flex items-center justify-between px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer text-slate-700 dark:text-slate-200"
                    >
                      <div className="flex items-center gap-2.5 min-w-0 pr-2">
                        <tmpl.icon className={`w-4 h-4 ${tmpl.color} shrink-0`} />
                        <div className="truncate">
                          <div className="font-medium text-slate-800 dark:text-slate-100 text-[11.5px] truncate">
                            {tmpl.label}
                          </div>
                          <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                            {tmpl.desc}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleExecuteAction('draft', tmpl.prompt, tmpl.label, undefined, 'insert');
                        }}
                        title="Quick Draft directly into document"
                        className="shrink-0 opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700 text-amber-500 dark:text-amber-400 transition cursor-pointer"
                      >
                        <Zap className="w-3.5 h-3.5 fill-current" />
                      </button>
                    </div>
                  ))}

                  {/* Standard Sections */}
                  <div className="px-3.5 py-1.5 text-[10px] font-semibold text-slate-400 uppercase tracking-wider border-t border-slate-200 dark:border-slate-700 mt-1 pt-1.5 flex items-center justify-between">
                    <span>Standard Sections</span>
                    <span className="text-[9px] font-normal text-slate-400 lowercase">click to customize · ⚡ direct</span>
                  </div>
                  {STANDARD_SECTIONS.map((sec) => (
                    <div
                      key={sec.type}
                      onClick={() => handleOpenPromptModal('draft', sec.prompt)}
                      className="group relative flex items-center justify-between px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer text-slate-700 dark:text-slate-200"
                    >
                      <div className="flex items-center gap-2.5 min-w-0 pr-2">
                        <FileText className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                        <div className="truncate">
                          <div className="font-medium text-slate-800 dark:text-slate-100 text-[11.5px] truncate">
                            {sec.label}
                          </div>
                          <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                            {sec.desc}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleExecuteAction('draft', sec.prompt, sec.label, undefined, 'insert');
                        }}
                        title="Quick Draft directly into document"
                        className="shrink-0 opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700 text-amber-500 dark:text-amber-400 transition cursor-pointer"
                      >
                        <Zap className="w-3.5 h-3.5 fill-current" />
                      </button>
                    </div>
                  ))}

                  {/* Structured Data Tables */}
                  <div className="px-3.5 py-1.5 text-[10px] font-semibold text-slate-400 uppercase tracking-wider border-t border-slate-200 dark:border-slate-700 mt-1 pt-1.5 flex items-center justify-between">
                    <span>Structured Data Tables</span>
                    <span className="text-[9px] font-normal text-slate-400 lowercase">click to customize · ⚡ direct</span>
                  </div>
                  {DATA_TABLES.map((tbl) => (
                    <div
                      key={tbl.type}
                      onClick={() => handleOpenPromptModal('table', tbl.prompt)}
                      className="group relative flex items-center justify-between px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer text-slate-700 dark:text-slate-200"
                    >
                      <div className="flex items-center gap-2.5 min-w-0 pr-2">
                        <TableIcon className="w-3.5 h-3.5 text-purple-500 shrink-0" />
                        <div className="truncate">
                          <div className="font-medium text-slate-800 dark:text-slate-100 text-[11.5px] truncate">
                            {tbl.label}
                          </div>
                          <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                            {tbl.desc}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleExecuteAction('table', tbl.prompt, tbl.label, undefined, 'insert');
                        }}
                        title="Quick Draft directly into document"
                        className="shrink-0 opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700 text-amber-500 dark:text-amber-400 transition cursor-pointer"
                      >
                        <Zap className="w-3.5 h-3.5 fill-current" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Custom Prompts Library Dropdown */}
            <div className="relative">
              <button
                disabled={!isConfigured}
                tabIndex={!isConfigured ? -1 : 0}
                onClick={(e) => {
                  e.stopPropagation();
                  if (!isConfigured) return;
                  toggleMenu('customPromptsMenu');
                }}
                className={`flex items-center gap-1 px-2 py-0.5 rounded hover:bg-slate-200/80 dark:hover:bg-slate-700/80 border border-transparent hover:border-slate-300 dark:hover:border-slate-600 text-[11px] font-sans text-slate-700 dark:text-slate-200 transition ${
                  !isConfigured ? 'cursor-not-allowed' : 'cursor-pointer'
                } ${
                  activeMenu === 'customPromptsMenu' ? 'bg-slate-200 dark:bg-slate-700 border-slate-300 dark:border-slate-600 text-slate-900 dark:text-white font-semibold' : ''
                }`}
                title="Saved prompt shortcuts and templates library"
              >
                <BookmarkCheck className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                <span className="font-medium whitespace-nowrap">Custom Prompts</span>
                {!isConfigured ? (
                  <Lock className="w-2.5 h-2.5 text-amber-500 shrink-0" />
                ) : (
                  <ChevronDown className="w-2.5 h-2.5 text-slate-500 dark:text-slate-400 shrink-0" />
                )}
              </button>

              {activeMenu === 'customPromptsMenu' && isConfigured && (
                <div className="absolute top-full left-0 mt-1 w-72 bg-white dark:bg-[#252526] border border-slate-300 dark:border-slate-700 rounded-lg shadow-xl py-1.5 z-50 text-xs animate-in fade-in duration-100 max-h-80 overflow-y-auto">
                  <div className="px-3 py-1 text-[10px] font-semibold text-slate-400 uppercase tracking-wider flex items-center justify-between border-b border-slate-200 dark:border-slate-700 mb-1">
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

                  {customPrompts.length === 0 ? (
                    <div className="px-4 py-5 text-center flex flex-col items-center">
                      <BookmarkCheck className="w-7 h-7 mb-1.5 text-slate-400 dark:text-slate-500 stroke-[1.5]" />
                      <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                        No Custom Prompts
                      </div>
                      <div className="text-[10.5px] text-slate-500 dark:text-slate-400 mt-0.5 max-w-[200px] leading-relaxed">
                        Create reusable prompt shortcuts tailored to your workflow.
                      </div>
                    </div>
                  ) : (
                    customPrompts.slice(0, 8).map((cp) => (
                      <button
                        key={cp.id}
                        onClick={() => handleRunCustomPrompt(cp)}
                        className="w-full px-3 py-1.5 text-left hover:bg-slate-100 dark:hover:bg-slate-800 flex flex-col transition cursor-pointer text-slate-700 dark:text-slate-200"
                      >
                        <div className="font-medium flex items-center justify-between">
                          <span>{cp.title}</span>
                          <span className="text-[9px] px-1.5 py-0.2 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 uppercase">
                            {cp.category}
                          </span>
                        </div>
                        {cp.description && (
                          <span className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                            {cp.description}
                          </span>
                        )}
                      </button>
                    ))
                  )}

                  <div className="border-t border-slate-200 dark:border-slate-700 mt-1 pt-1 px-2">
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
        <span className="text-[10px] text-slate-400 dark:text-slate-400 font-sans tracking-wide pb-0.5 flex items-center gap-1">
          {!isConfigured && <Lock className="w-2.5 h-2.5 text-amber-500" />}
          <span>Draft & Create</span>
        </span>
      </div>

      {/* GROUP 3: REWRITE & REFINE (Reordered to 3rd position) */}
      <div className={`flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] dark:border-slate-700 px-1.5 shrink-0 transition-colors ${
        hasSelection ? 'bg-amber-500/5 dark:bg-amber-500/10' : ''
      }`}>
        <div className="flex items-center gap-1.5 h-[68px]">
          {/* Rewrite Selection with Dropdown */}
          <div className="relative">
            <button
              disabled={!isConfigured}
              tabIndex={!isConfigured ? -1 : 0}
              onClick={() => {
                if (!isConfigured) return;
                handleExecuteAction('rewrite', 'Rewrite selected text for optimal clarity and impact', 'Rewrite');
              }}
              className={`relative flex flex-col items-center justify-center min-w-[52px] h-[58px] p-1 rounded hover:bg-slate-200/80 dark:hover:bg-slate-700/80 border transition group text-slate-700 dark:text-slate-200 ${
                !isConfigured
                  ? 'cursor-not-allowed border-transparent'
                  : hasSelection
                  ? 'border-amber-400 bg-amber-50/50 dark:bg-amber-950/20 text-amber-900 dark:text-amber-200 hover:border-amber-500 cursor-pointer'
                  : 'border-transparent hover:border-slate-300 dark:hover:border-slate-600 cursor-pointer'
              }`}
              title={!isConfigured ? 'Copilot Locked: Configure key in File > Options' : hasSelection ? `Rewrite selected text (${selectedWordCount} words)` : 'Rewrite active text or selection'}
            >
              <div className="flex items-center gap-0.5">
                <Sparkles className="w-4 h-4 text-amber-500" />
                {!isConfigured ? (
                  <Lock className="w-2.5 h-2.5 text-amber-500" />
                ) : (
                  <span
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleMenu('rewriteMenu');
                    }}
                    className="p-0.5 hover:bg-slate-300/80 dark:hover:bg-slate-600/80 rounded cursor-pointer transition"
                    title="Choose rewrite mode"
                  >
                    <ChevronDown className="w-3 h-3 text-slate-500 dark:text-slate-400" />
                  </span>
                )}
              </div>
              <span className="text-[10px] leading-tight text-center mt-0.5 font-sans font-semibold">
                Rewrite<br />Text
              </span>
            </button>

            {activeMenu === 'rewriteMenu' && isConfigured && (
              <div className="absolute top-full left-0 mt-1 w-60 bg-white dark:bg-[#252526] border border-slate-300 dark:border-slate-700 rounded-lg shadow-xl py-1.5 z-50 text-xs animate-in fade-in duration-100">
                <div className="px-3 py-1 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                  Rewrite Destination
                </div>
                <button
                  onClick={() => handleExecuteAction('rewrite', 'Rewrite selected text for optimal flow and impact', 'Rewrite & Replace', undefined, 'replace')}
                  className="w-full px-3 py-1.5 text-left hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2 cursor-pointer transition text-slate-700 dark:text-slate-200"
                >
                  <Replace className="w-3.5 h-3.5 text-emerald-600" />
                  <div>
                    <div className="font-medium text-slate-800 dark:text-slate-100">Rewrite & Replace</div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400">Replaces selected text in-place</div>
                  </div>
                </button>
                <button
                  onClick={() => handleExecuteAction('rewrite', 'Rewrite selected text for optimal flow and impact', 'Rewrite & Insert Below', undefined, 'insert')}
                  className="w-full px-3 py-1.5 text-left hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2 cursor-pointer transition text-slate-700 dark:text-slate-200"
                >
                  <ArrowDownToLine className="w-3.5 h-3.5 text-blue-600" />
                  <div>
                    <div className="font-medium text-slate-800 dark:text-slate-100">Rewrite & Insert Below</div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400">Appends transformed text below</div>
                  </div>
                </button>
                <button
                  onClick={() => handleExecuteAction('rewrite', 'Rewrite selected text for optimal flow and impact', 'Rewrite in Side Pane', undefined, 'sidepane')}
                  className="w-full px-3 py-1.5 text-left hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2 cursor-pointer transition text-slate-700 dark:text-slate-200 border-t border-slate-200 dark:border-slate-700 mt-1 pt-1.5"
                >
                  <SidebarOpen className="w-3.5 h-3.5 text-purple-600" />
                  <div>
                    <div className="font-medium text-slate-800 dark:text-slate-100">Preview in Side Pane</div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400">Compare side-by-side before inserting</div>
                  </div>
                </button>
              </div>
            )}
          </div>

          {/* 2-row compact stack: Row 1 = Tone + Transform; Row 2 = Concise + Elaborate + Explain */}
          <div className="flex flex-col justify-between h-[58px] py-0.5">
            {/* Row 1: Tone & Transform */}
            <div className="flex items-center gap-1.5">
              {/* Tone Selector (Cleanly displayed without clipping) */}
              <div className="relative">
                <button
                  disabled={!isConfigured}
                  tabIndex={!isConfigured ? -1 : 0}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!isConfigured) return;
                    toggleMenu('toneMenu');
                  }}
                  className={`flex items-center gap-1 px-2 py-0.5 rounded hover:bg-slate-200/80 dark:hover:bg-slate-700/80 border border-transparent hover:border-slate-300 dark:hover:border-slate-600 text-[11px] font-sans text-slate-700 dark:text-slate-200 transition ${
                    !isConfigured ? 'cursor-not-allowed' : 'cursor-pointer'
                  } ${
                    activeMenu === 'toneMenu' ? 'bg-slate-200 dark:bg-slate-700 border-slate-300 dark:border-slate-600 text-slate-900 dark:text-white font-semibold' : ''
                  }`}
                  title={!isConfigured ? 'Copilot Locked: Configure key in File > Options' : `Tone: ${activeTone}`}
                >
                  <span className="text-[10.5px] text-slate-500 dark:text-slate-400">Tone:</span>
                  <span className="text-[11px] font-semibold text-brand-primary truncate max-w-[85px]">
                    {activeTone}
                  </span>
                  {!isConfigured ? (
                    <Lock className="w-2.5 h-2.5 text-amber-500 shrink-0" />
                  ) : (
                    <ChevronDown className="w-2.5 h-2.5 text-slate-500 dark:text-slate-400 shrink-0" />
                  )}
                </button>

                {activeMenu === 'toneMenu' && isConfigured && (
                  <div className="absolute top-full left-0 mt-1 w-52 bg-white dark:bg-[#252526] border border-slate-300 dark:border-slate-700 rounded-lg shadow-xl py-1.5 z-50 text-xs animate-in fade-in duration-100">
                    <div className="px-3 py-1 text-[10px] font-semibold text-slate-400 uppercase tracking-wider flex items-center justify-between">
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
                        className="w-full px-3 py-1.5 text-left hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between text-slate-700 dark:text-slate-200 transition cursor-pointer"
                      >
                        <div>
                          <div className="font-medium text-slate-800 dark:text-slate-100">{name}</div>
                          <div className="text-[9.5px] text-slate-500 dark:text-slate-400">{desc}</div>
                        </div>
                        {activeTone === name && <Check className="w-3.5 h-3.5 text-brand-primary shrink-0" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Transform Format Dropdown */}
              <div className="relative">
                <button
                  disabled={!isConfigured}
                  tabIndex={!isConfigured ? -1 : 0}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!isConfigured) return;
                    toggleMenu('transformMenu');
                  }}
                  className={`flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-slate-200/80 dark:hover:bg-slate-700/80 border border-transparent hover:border-slate-300 dark:hover:border-slate-600 text-[11px] font-sans text-slate-700 dark:text-slate-200 transition ${
                    !isConfigured ? 'cursor-not-allowed' : 'cursor-pointer'
                  } ${
                    activeMenu === 'transformMenu' ? 'bg-slate-200 dark:bg-slate-700 border-slate-300 dark:border-slate-600 text-slate-900 dark:text-white font-semibold' : ''
                  }`}
                  title="Transform structure (Bullets, Steps, Table, Callout, FAQ)"
                >
                  <Layers className="w-3.5 h-3.5 text-cyan-600 shrink-0" />
                  <span className="font-medium whitespace-nowrap">Transform</span>
                  {!isConfigured ? (
                    <Lock className="w-2.5 h-2.5 text-amber-500 shrink-0" />
                  ) : (
                    <ChevronDown className="w-2.5 h-2.5 text-slate-500 dark:text-slate-400 shrink-0" />
                  )}
                </button>

                {activeMenu === 'transformMenu' && isConfigured && (
                  <div className="absolute top-full left-0 mt-1 w-56 bg-white dark:bg-[#252526] border border-slate-300 dark:border-slate-700 rounded-lg shadow-xl py-1.5 z-50 text-xs animate-in fade-in duration-100">
                    <div className="px-3 py-1 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                      Structure Transformations
                    </div>
                    <button
                      onClick={() => handleExecuteAction('bulletize', 'Convert text into a structured bulleted list', 'To Bullets')}
                      className="w-full px-3 py-1.5 text-left hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2 cursor-pointer transition text-slate-700 dark:text-slate-200"
                    >
                      <ListTodo className="w-3.5 h-3.5 text-blue-500" />
                      <span>Convert to Bulleted List</span>
                    </button>
                    <button
                      onClick={() => handleExecuteAction('numbered_steps', 'Convert text into sequential numbered steps', 'To Steps')}
                      className="w-full px-3 py-1.5 text-left hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2 cursor-pointer transition text-slate-700 dark:text-slate-200"
                    >
                      <ListOrdered className="w-3.5 h-3.5 text-indigo-500" />
                      <span>Convert to Numbered Steps</span>
                    </button>
                    <button
                      onClick={() => handleExecuteAction('table', 'Convert content into a structured HTML comparison table', 'To Table')}
                      className="w-full px-3 py-1.5 text-left hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2 cursor-pointer transition text-slate-700 dark:text-slate-200"
                    >
                      <TableIcon className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Convert to Data Table</span>
                    </button>
                    <button
                      onClick={() => handleExecuteAction('callout', 'Extract core takeaway into a styled callout box', 'To Callout')}
                      className="w-full px-3 py-1.5 text-left hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2 cursor-pointer transition text-slate-700 dark:text-slate-200"
                    >
                      <Quote className="w-3.5 h-3.5 text-amber-500" />
                      <span>Convert to Callout Card</span>
                    </button>
                    <button
                      onClick={() => handleExecuteAction('faq', 'Convert content into an engaging Q&A FAQ', 'To FAQ')}
                      className="w-full px-3 py-1.5 text-left hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2 cursor-pointer transition text-slate-700 dark:text-slate-200"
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
                disabled={!isConfigured}
                tabIndex={!isConfigured ? -1 : 0}
                onClick={() => {
                  if (!isConfigured) return;
                  handleExecuteAction('concise', 'Condense text to be concise and punchy without losing facts', 'Make Concise');
                }}
                className={`flex items-center gap-0.5 px-1.5 py-0.5 rounded hover:bg-slate-200/80 dark:hover:bg-slate-700/80 border border-transparent hover:border-slate-300 dark:hover:border-slate-600 text-[11px] font-sans text-slate-700 dark:text-slate-200 transition ${
                  !isConfigured ? 'cursor-not-allowed' : 'cursor-pointer'
                }`}
                title="Make selection concise and direct (removes filler phrases)"
              >
                <Minimize2 className="w-3 h-3 text-slate-600 dark:text-slate-300" />
                <span className="whitespace-nowrap font-medium">Concise</span>
              </button>
              <button
                disabled={!isConfigured}
                tabIndex={!isConfigured ? -1 : 0}
                onClick={() => {
                  if (!isConfigured) return;
                  handleExecuteAction('elaborate', 'Elaborate on text with professional context, pillars, and examples', 'Elaborate');
                }}
                className={`flex items-center gap-0.5 px-1.5 py-0.5 rounded hover:bg-slate-200/80 dark:hover:bg-slate-700/80 border border-transparent hover:border-slate-300 dark:hover:border-slate-600 text-[11px] font-sans text-slate-700 dark:text-slate-200 transition ${
                  !isConfigured ? 'cursor-not-allowed' : 'cursor-pointer'
                }`}
                title="Elaborate and expand selected points"
              >
                <Maximize2 className="w-3 h-3 text-slate-600 dark:text-slate-300" />
                <span className="whitespace-nowrap font-medium">Elaborate</span>
              </button>
              <button
                disabled={!isConfigured}
                tabIndex={!isConfigured ? -1 : 0}
                onClick={() => {
                  if (!isConfigured) return;
                  handleExecuteAction('explain', 'Explain text simply and clearly in plain English avoiding jargon', 'Explain Selection', undefined, 'sidepane');
                }}
                className={`flex items-center gap-0.5 px-1.5 py-0.5 rounded hover:bg-slate-200/80 dark:hover:bg-slate-700/80 border border-transparent hover:border-slate-300 dark:hover:border-slate-600 text-[11px] font-sans text-slate-700 dark:text-slate-200 transition ${
                  !isConfigured ? 'cursor-not-allowed' : 'cursor-pointer'
                }`}
                title="Explain selected text in Copilot Pane (does not modify document)"
              >
                <HelpCircle className="w-3 h-3 text-emerald-600" />
                <span className="whitespace-nowrap font-medium">Explain</span>
              </button>
            </div>
          </div>
        </div>
        <span className="text-[10px] font-sans tracking-wide pb-0.5 flex items-center gap-1">
          {!isConfigured && <Lock className="w-2.5 h-2.5 text-amber-500" />}
          {hasSelection ? (
            <span className="font-bold text-amber-600 dark:text-amber-400">
              Selection ({selectedWordCount}w)
            </span>
          ) : (
            <span className="text-slate-400 dark:text-slate-400">Rewrite & Refine</span>
          )}
        </span>
      </div>

      {/* GROUP 4: REVIEW & INSIGHTS (Reordered to 4th position) */}
      <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] dark:border-slate-700 px-1.5 shrink-0">
        <div className="flex items-center gap-1.5 h-[68px]">
          {/* Summarize Dropdown */}
          <div className="relative">
            <button
              disabled={!isConfigured}
              tabIndex={!isConfigured ? -1 : 0}
              onClick={() => {
                if (!isConfigured) return;
                handleExecuteAction('summarize', 'Provide a crisp executive summary with 3-5 bulleted key takeaways', 'Summarize', undefined, outputMode === 'sidepane' ? 'sidepane' : 'insert');
              }}
              className={`relative flex flex-col items-center justify-center min-w-[50px] h-[58px] p-1 rounded hover:bg-slate-200/80 dark:hover:bg-slate-700/80 border border-transparent hover:border-slate-300 dark:hover:border-slate-600 transition group text-slate-700 dark:text-slate-200 ${
                !isConfigured ? 'cursor-not-allowed' : 'cursor-pointer'
              }`}
              title={!isConfigured ? 'Copilot Locked: Configure key in File > Options' : 'Summarize document or active selection'}
            >
              <div className="flex items-center gap-0.5">
                <FileText className="w-4 h-4 text-blue-600" />
                {!isConfigured ? (
                  <Lock className="w-2.5 h-2.5 text-amber-500" />
                ) : (
                  <span
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleMenu('summarizeMenu');
                    }}
                    className="p-0.5 hover:bg-slate-300/80 dark:hover:bg-slate-600/80 rounded cursor-pointer transition"
                    title="Choose summary style"
                  >
                    <ChevronDown className="w-3 h-3 text-slate-500 dark:text-slate-400" />
                  </span>
                )}
              </div>
              <span className="text-[10px] leading-tight text-center mt-0.5 font-sans font-medium">
                Summarize<br />Text
              </span>
            </button>

            {activeMenu === 'summarizeMenu' && isConfigured && (
              <div className="absolute top-full left-0 mt-1 w-52 bg-white dark:bg-[#252526] border border-slate-300 dark:border-slate-700 rounded-lg shadow-xl py-1.5 z-50 text-xs animate-in fade-in duration-100">
                <div className="px-3 py-1 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                  Summary Mode
                </div>
                <button
                  onClick={() => handleExecuteAction('summarize', 'Provide a crisp executive summary with 3-5 bulleted key takeaways', 'Executive Summary', undefined, outputMode === 'sidepane' ? 'sidepane' : 'insert')}
                  className="w-full px-3 py-1.5 text-left hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition cursor-pointer"
                >
                  Executive Summary + Takeaways
                </button>
                <button
                  onClick={() => handleExecuteAction('summarize', 'Provide a single, decisive 1-sentence TL;DR summarizing the core thesis', '1-Sentence TL;DR', undefined, outputMode === 'sidepane' ? 'sidepane' : 'insert')}
                  className="w-full px-3 py-1.5 text-left hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition cursor-pointer"
                >
                  1-Sentence TL;DR
                </button>
                <button
                  onClick={() => handleExecuteAction('summarize', 'Extract and list the 5 most critical key takeaways as bullet points', 'Bullet Summary', undefined, outputMode === 'sidepane' ? 'sidepane' : 'insert')}
                  className="w-full px-3 py-1.5 text-left hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition cursor-pointer"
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
                disabled={!isConfigured}
                tabIndex={!isConfigured ? -1 : 0}
                onClick={() => {
                  if (!isConfigured) return;
                  handleExecuteAction('action_items', 'Extract all actionable tasks, assignments, deliverables, and deadlines into an organized HTML table (columns: Action Item, Assignee / Role, Priority, Target Date)', 'Action Items', undefined, outputMode === 'sidepane' ? 'sidepane' : 'insert');
                }}
                className={`flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-slate-200/80 dark:hover:bg-slate-700/80 border border-transparent hover:border-slate-300 dark:hover:border-slate-600 text-[11px] font-sans text-slate-700 dark:text-slate-200 transition ${
                  !isConfigured ? 'cursor-not-allowed' : 'cursor-pointer'
                }`}
                title="Extract tasks and deliverables into a table"
              >
                <ListTodo className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span className="font-medium whitespace-nowrap">Actions</span>
              </button>

              <button
                disabled={!isConfigured}
                tabIndex={!isConfigured ? -1 : 0}
                onClick={() => {
                  if (!isConfigured) return;
                  handleExecuteAction(
                    'proofread',
                    'Proofread text for grammatical and phonetic errors, suggest corrections, and provide tone line enhancements',
                    'Proofread',
                    undefined,
                    'sidepane'
                  );
                }}
                className={`flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-slate-200/80 dark:hover:bg-slate-700/80 border border-transparent hover:border-slate-300 dark:hover:border-slate-600 text-[11px] font-sans text-slate-700 dark:text-slate-200 transition ${
                  !isConfigured ? 'cursor-not-allowed' : 'cursor-pointer'
                }`}
                title="Search for grammatical and phonetic errors, suggest corrections, and improve line flow and tone"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span className="font-medium whitespace-nowrap">Proofread</span>
              </button>
            </div>

            {/* Row 2: Translate Dropdown */}
            <div className="relative">
              <button
                disabled={!isConfigured}
                tabIndex={!isConfigured ? -1 : 0}
                onClick={(e) => {
                  e.stopPropagation();
                  if (!isConfigured) return;
                  toggleMenu('translateMenu');
                }}
                className={`flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-slate-200/80 dark:hover:bg-slate-700/80 border border-transparent hover:border-slate-300 dark:hover:border-slate-600 text-[11px] font-sans text-slate-700 dark:text-slate-200 transition ${
                  !isConfigured ? 'cursor-not-allowed' : 'cursor-pointer'
                } ${
                  activeMenu === 'translateMenu' ? 'bg-slate-200 dark:bg-slate-700 border-slate-300 dark:border-slate-600 text-slate-900 dark:text-white font-semibold' : ''
                }`}
                title="Translate selection or document (12 languages & dedicated pane)"
              >
                <Globe className="w-3.5 h-3.5 text-cyan-600 shrink-0" />
                <span className="font-medium whitespace-nowrap">Translate</span>
                {!isConfigured ? (
                  <Lock className="w-2.5 h-2.5 text-amber-500 shrink-0" />
                ) : (
                  <ChevronDown className="w-2.5 h-2.5 text-slate-500 dark:text-slate-400 shrink-0" />
                )}
              </button>

              {activeMenu === 'translateMenu' && isConfigured && (
                <div className="absolute top-full left-0 mt-1 w-56 bg-white dark:bg-[#252526] border border-slate-300 dark:border-slate-700 rounded-lg shadow-xl py-1.5 z-50 text-xs animate-in fade-in duration-100 max-h-80 overflow-y-auto">
                  <div className="px-3 py-1 text-[10px] font-semibold text-slate-400 uppercase tracking-wider flex items-center justify-between border-b border-slate-200 dark:border-slate-700 mb-1">
                    <span>Translator</span>
                    <span className="text-[9px] text-[#185ABD] font-normal">Dedicated Pane</span>
                  </div>

                  <button
                    onClick={() => {
                      setActiveMenu(null);
                      useDocumentStore.getState().setTranslatorPaneOpen(true, hasSelection ? 'selection' : 'document');
                    }}
                    className="w-full px-3 py-2 text-left text-[#185ABD] hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold text-xs flex items-center justify-between transition cursor-pointer border-b border-slate-200 dark:border-slate-700 mb-1"
                  >
                    <div className="flex flex-col">
                      <span>Open Translator Pane</span>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 font-normal">Side-by-side translation</span>
                    </div>
                    <SidebarOpen className="w-3.5 h-3.5" />
                  </button>

                  <div className="px-3 py-1 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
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
                      className="w-full px-3 py-1.5 text-left hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition cursor-pointer flex items-center justify-between"
                    >
                      <span>{name}</span>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">{code}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
        <span className="text-[10px] text-slate-400 dark:text-slate-400 font-sans tracking-wide pb-0.5 flex items-center gap-1">
          {!isConfigured && <Lock className="w-2.5 h-2.5 text-amber-500" />}
          <span>Review & Insights</span>
        </span>
      </div>

      {/* GROUP 5: MODEL & OUTPUT (No standalone BYOK button) */}
      <div className="flex flex-col items-center justify-between h-full px-1.5 shrink-0">
        <div className="flex items-center gap-1.5 h-[68px]">
          {/* 2-row stack: Row 1 = Model & Output; Row 2 = Persona */}
          <div className="flex flex-col justify-between h-[58px] py-0.5">
            {/* Row 1: Model Selector & Output Mode */}
            <div className="flex items-center gap-1">
              {/* Quick Model Selector Dropdown */}
              <div className="relative">
                <button
                  disabled={!isConfigured}
                  tabIndex={!isConfigured ? -1 : 0}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!isConfigured) return;
                    toggleMenu('modelSelectorMenu');
                  }}
                  className={`flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-slate-200/80 dark:hover:bg-slate-700/80 border border-slate-300 dark:border-slate-600 hover:border-slate-400 dark:hover:border-slate-500 text-[11px] font-sans text-slate-700 dark:text-slate-200 transition max-w-[130px] ${
                    !isConfigured ? 'cursor-not-allowed' : 'cursor-pointer'
                  } ${
                    activeMenu === 'modelSelectorMenu' ? 'bg-slate-200 dark:bg-slate-700 border-slate-400 dark:border-slate-500 text-slate-900 dark:text-white font-semibold' : ''
                  }`}
                  title={!isConfigured ? 'Copilot Locked: Configure key in File > Options' : 'Switch AI Model or provider'}
                >
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      isConfigured ? 'bg-emerald-500' : 'bg-amber-500'
                    }`}
                  />
                  <span className="font-semibold truncate">{modelDisplayName}</span>
                  {!isConfigured ? (
                    <Lock className="w-2.5 h-2.5 text-amber-500 shrink-0 ml-auto" />
                  ) : (
                    <ChevronDown className="w-2.5 h-2.5 text-slate-500 dark:text-slate-400 shrink-0 ml-auto" />
                  )}
                </button>

                {activeMenu === 'modelSelectorMenu' && isConfigured && (
                  <div className="absolute top-full right-0 mt-1 w-64 bg-white dark:bg-[#252526] border border-slate-300 dark:border-slate-700 rounded-lg shadow-xl py-1.5 z-50 text-xs animate-in fade-in duration-100">
                    <div className="px-3 py-1 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                      Active Intelligence Model
                    </div>
                    <button
                      onClick={() => {
                        setSettings({ provider: 'gemini', model: 'gemini-2.5-flash' });
                        setActiveMenu(null);
                      }}
                      className="w-full px-3 py-1.5 text-left hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between text-slate-700 dark:text-slate-200 transition cursor-pointer"
                    >
                      <div>
                        <div className="font-medium text-slate-800 dark:text-slate-100">Google Gemini 2.5 Flash</div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400">Recommended: Ultra-fast & capable</div>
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
                      className="w-full px-3 py-1.5 text-left hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between text-slate-700 dark:text-slate-200 transition cursor-pointer"
                    >
                      <div>
                        <div className="font-medium text-slate-800 dark:text-slate-100">Google Gemini 2.5 Pro</div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400">Deep reasoning & complex synthesis</div>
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
                      className="w-full px-3 py-1.5 text-left hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between text-slate-700 dark:text-slate-200 transition cursor-pointer"
                    >
                      <div>
                        <div className="font-medium text-slate-800 dark:text-slate-100">OpenAI GPT-4o Mini</div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400">Fast & cost-efficient</div>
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
                      className="w-full px-3 py-1.5 text-left hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between text-slate-700 dark:text-slate-200 transition cursor-pointer"
                    >
                      <div>
                        <div className="font-medium text-slate-800 dark:text-slate-100">OpenAI GPT-4o</div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400">High intelligence flagship</div>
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
                      className="w-full px-3 py-1.5 text-left hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between text-slate-700 dark:text-slate-200 transition cursor-pointer border-t border-slate-200 dark:border-slate-700 mt-1 pt-1.5"
                    >
                      <div>
                        <div className="font-medium text-indigo-600 dark:text-indigo-400">Local Ollama</div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400">Localhost API (http://localhost:11434/v1)</div>
                      </div>
                      {settings.provider === 'custom' && (
                        <Check className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                      )}
                    </button>

                    <div className="border-t border-slate-200 dark:border-slate-700 mt-1 pt-1 px-2">
                      <button
                        onClick={() => {
                          setActiveMenu(null);
                          openOptionsToTab('copilot');
                        }}
                        className="w-full py-1 text-center text-[11px] text-brand-primary hover:underline font-medium cursor-pointer flex items-center justify-center gap-1"
                      >
                        <Key className="w-3 h-3" />
                        <span>Manage Keys in File &gt; Options...</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Output Mode Quick Toggle */}
              <div className="relative">
                <button
                  disabled={!isConfigured}
                  tabIndex={!isConfigured ? -1 : 0}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!isConfigured) return;
                    toggleMenu('outputModeMenu');
                  }}
                  className={`flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-slate-200/80 dark:hover:bg-slate-700/80 border border-transparent hover:border-slate-300 dark:hover:border-slate-600 text-[11px] font-sans text-slate-700 dark:text-slate-200 transition ${
                    !isConfigured ? 'cursor-not-allowed' : 'cursor-pointer'
                  } ${
                    activeMenu === 'outputModeMenu' ? 'bg-slate-200 dark:bg-slate-700 border-slate-300 dark:border-slate-600 text-slate-900 dark:text-white font-semibold' : ''
                  }`}
                  title="Destination: Where Copilot text outputs are placed"
                >
                  <Sliders className="w-3 h-3 text-slate-700 dark:text-slate-200 shrink-0" />
                  <span className="font-semibold capitalize">{outputMode}</span>
                  {!isConfigured ? (
                    <Lock className="w-2.5 h-2.5 text-amber-500 shrink-0" />
                  ) : (
                    <ChevronDown className="w-2 h-2 text-slate-500 dark:text-slate-400 shrink-0" />
                  )}
                </button>

                {activeMenu === 'outputModeMenu' && isConfigured && (
                  <div className="absolute top-full right-0 mt-1 w-52 bg-white dark:bg-[#252526] border border-slate-300 dark:border-slate-700 rounded-lg shadow-xl py-1.5 z-50 text-xs animate-in fade-in duration-100">
                    <div className="px-3 py-1 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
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
                        className="w-full px-3 py-1.5 text-left hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between text-slate-700 dark:text-slate-200 transition cursor-pointer"
                      >
                        <div>
                          <div className="font-medium text-slate-800 dark:text-slate-100">{m.name}</div>
                          <div className="text-[9.5px] text-slate-500 dark:text-slate-400">{m.desc}</div>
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
                disabled={!isConfigured}
                tabIndex={!isConfigured ? -1 : 0}
                onClick={(e) => {
                  e.stopPropagation();
                  if (!isConfigured) return;
                  toggleMenu('personaMenu');
                }}
                className={`flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-slate-200/80 dark:hover:bg-slate-700/80 border border-transparent hover:border-slate-300 dark:hover:border-slate-600 text-[11px] font-sans text-slate-700 dark:text-slate-200 transition ${
                  !isConfigured ? 'cursor-not-allowed' : 'cursor-pointer'
                } ${
                  activeMenu === 'personaMenu' ? 'bg-slate-200 dark:bg-slate-700 border-slate-300 dark:border-slate-600 text-slate-900 dark:text-white font-semibold' : ''
                }`}
                title="Select Copilot Assistant Persona"
              >
                <UserCheck className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                <span className="font-medium whitespace-nowrap capitalize">{persona} Persona</span>
                {!isConfigured ? (
                  <Lock className="w-2.5 h-2.5 text-amber-500 shrink-0" />
                ) : (
                  <ChevronDown className="w-2.5 h-2.5 text-slate-500 dark:text-slate-400 shrink-0" />
                )}
              </button>

              {activeMenu === 'personaMenu' && isConfigured && (
                <div className="absolute top-full right-0 mt-1 w-56 bg-white dark:bg-[#252526] border border-slate-300 dark:border-slate-700 rounded-lg shadow-xl py-1.5 z-50 text-xs animate-in fade-in duration-100">
                  <div className="px-3 py-1 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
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
                      className="w-full px-3 py-1.5 text-left hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between text-slate-700 dark:text-slate-200 transition cursor-pointer"
                    >
                      <div>
                        <div className="font-medium text-slate-800 dark:text-slate-100">{p.name}</div>
                        <div className="text-[9.5px] text-slate-500 dark:text-slate-400">{p.desc}</div>
                      </div>
                      {persona === p.id && <Check className="w-3.5 h-3.5 text-brand-primary shrink-0" />}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
        <span className="text-[10px] text-slate-400 dark:text-slate-400 font-sans tracking-wide pb-0.5 flex items-center gap-1">
          {!isConfigured && <Lock className="w-2.5 h-2.5 text-amber-500" />}
          <span>Model & Output</span>
        </span>
      </div>
    </div> {/* Closes Ribbon Groups Container */}
  </div>
);
});

CopilotTab.displayName = 'CopilotTab';
