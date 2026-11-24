import React, { useState } from 'react';
import {
  Sparkles,
  X,
  Plus,
  Trash2,
  Edit2,
  Copy,
  RotateCcw,
  Check,
  FolderPlus,
  Play,
  Zap,
  BookmarkCheck,
} from 'lucide-react';
import { useCopilotStore, CustomPrompt } from '../../store/copilotStore';

interface CustomPromptsModalProps {
  selectedText?: string;
  onExecutePrompt?: (prompt: CustomPrompt) => void;
}

export const CustomPromptsModal: React.FC<CustomPromptsModalProps> = ({
  selectedText = '',
  onExecutePrompt,
}) => {
  const {
    isCustomPromptModalOpen,
    setCustomPromptModalOpen,
    customPrompts,
    addCustomPrompt,
    updateCustomPrompt,
    deleteCustomPrompt,
    resetCustomPrompts,
    openPromptDialog,
  } = useCopilotStore();

  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [editingPromptId, setEditingPromptId] = useState<string | null>(null);
  const [isCreatingNew, setIsCreatingNew] = useState(false);

  // Form State
  const [formTitle, setFormTitle] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formCategory, setFormCategory] = useState<'editing' | 'content' | 'analysis' | 'formatting'>('editing');
  const [formActionType, setFormActionType] = useState('rewrite');
  const [formTone, setFormTone] = useState('Professional');
  const [formPromptTemplate, setFormPromptTemplate] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (!isCustomPromptModalOpen) return null;

  const handleStartCreate = () => {
    setFormTitle('');
    setFormDescription('');
    setFormCategory('editing');
    setFormActionType('rewrite');
    setFormTone('Professional');
    setFormPromptTemplate('');
    setIsCreatingNew(true);
    setEditingPromptId(null);
  };

  const handleStartEdit = (p: CustomPrompt) => {
    setFormTitle(p.title);
    setFormDescription(p.description || '');
    setFormCategory(p.category);
    setFormActionType(p.actionType);
    setFormTone(p.tone || 'Professional');
    setFormPromptTemplate(p.promptTemplate);
    setEditingPromptId(p.id);
    setIsCreatingNew(false);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formPromptTemplate.trim()) return;

    if (isCreatingNew) {
      addCustomPrompt({
        title: formTitle.trim(),
        description: formDescription.trim(),
        category: formCategory,
        actionType: formActionType,
        tone: formTone,
        promptTemplate: formPromptTemplate.trim(),
      });
      setIsCreatingNew(false);
    } else if (editingPromptId) {
      updateCustomPrompt(editingPromptId, {
        title: formTitle.trim(),
        description: formDescription.trim(),
        category: formCategory,
        actionType: formActionType,
        tone: formTone,
        promptTemplate: formPromptTemplate.trim(),
      });
      setEditingPromptId(null);
    }
  };

  const handleRunPrompt = (prompt: CustomPrompt) => {
    setCustomPromptModalOpen(false);
    if (onExecutePrompt) {
      onExecutePrompt(prompt);
    } else {
      openPromptDialog({
        title: prompt.title,
        initialPrompt: prompt.promptTemplate,
        selectedText,
        actionType: prompt.actionType,
      });
    }
  };

  const filteredPrompts = customPrompts.filter((p) =>
    activeCategory === 'all' ? true : p.category === activeCategory
  );

  return (
    <div
      className="fixed inset-0 bg-black/45 backdrop-blur-2xs flex items-center justify-center z-50 p-4 animate-in fade-in duration-100 select-none"
      onClick={() => setCustomPromptModalOpen(false)}
    >
      <div
        className="bg-dialog-bg text-dialog-text border border-dialog-border shadow-2xl rounded-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-dialog-border bg-dialog-header">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-600">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-dialog-text">
                Custom Copilot Prompts & Actions
              </h2>
              <p className="text-[11px] text-dialog-text-muted">
                Create and personalize AI prompt shortcuts tailored to your workflow
              </p>
            </div>
          </div>
          <button
            onClick={() => setCustomPromptModalOpen(false)}
            className="p-1.5 rounded-md hover:bg-dialog-hover text-dialog-text-muted hover:text-dialog-text transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Categories Bar & Add Button */}
        <div className="flex items-center justify-between px-5 py-2.5 border-b border-dialog-border/70 bg-surface-secondary/40 text-xs">
          <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
            {['all', 'editing', 'content', 'analysis', 'formatting'].map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium capitalize transition cursor-pointer ${
                  activeCategory === cat
                    ? 'bg-brand-primary text-white shadow-xs'
                    : 'text-dialog-text-muted hover:bg-dialog-hover hover:text-dialog-text'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={resetCustomPrompts}
              title="Clear custom prompts"
              className="p-1.5 text-xs text-dialog-text-muted hover:text-dialog-text rounded-md hover:bg-dialog-hover transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleStartCreate}
              className="px-3 py-1 bg-brand-primary hover:bg-brand-primary-hover text-white rounded-md font-medium text-xs flex items-center gap-1.5 transition shadow-xs cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Prompt</span>
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-5 overflow-y-auto flex-1 flex flex-col gap-4">
          {/* Create / Edit Form Overlay */}
          {(isCreatingNew || editingPromptId) && (
            <form onSubmit={handleSave} className="p-4 bg-surface-secondary border border-dialog-border rounded-lg flex flex-col gap-3 text-xs">
              <div className="flex items-center justify-between border-b border-dialog-border pb-2">
                <span className="font-semibold text-sm text-dialog-text">
                  {isCreatingNew ? 'Create New Custom Prompt' : 'Edit Custom Prompt'}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setIsCreatingNew(false);
                    setEditingPromptId(null);
                  }}
                  className="p-1 text-dialog-text-muted hover:text-dialog-text"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="font-medium text-[11px] text-dialog-text-muted">Prompt Title</label>
                  <input
                    type="text"
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    placeholder="e.g. Legal Clause Review"
                    required
                    className="px-2.5 py-1.5 bg-dialog-input-bg border border-dialog-border rounded-md text-xs text-dialog-text"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-medium text-[11px] text-dialog-text-muted">Category</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as any)}
                    className="px-2.5 py-1.5 bg-dialog-input-bg border border-dialog-border rounded-md text-xs text-dialog-text"
                  >
                    <option value="editing">Editing & Style</option>
                    <option value="content">Content & Drafting</option>
                    <option value="analysis">Analysis & Insights</option>
                    <option value="formatting">Formatting & Structure</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-medium text-[11px] text-dialog-text-muted">Description (Optional)</label>
                <input
                  type="text"
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="e.g. Analyzes potential risks and proposes alternative wording"
                  className="px-2.5 py-1.5 bg-dialog-input-bg border border-dialog-border rounded-md text-xs text-dialog-text"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="font-medium text-[11px] text-dialog-text-muted">Target Tone</label>
                  <select
                    value={formTone}
                    onChange={(e) => setFormTone(e.target.value)}
                    className="px-2.5 py-1.5 bg-dialog-input-bg border border-dialog-border rounded-md text-xs text-dialog-text"
                  >
                    {['Professional', 'Executive', 'Academic', 'Creative', 'Casual', 'Direct', 'Persuasive'].map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-medium text-[11px] text-dialog-text-muted">Action Behavior</label>
                  <select
                    value={formActionType}
                    onChange={(e) => setFormActionType(e.target.value)}
                    className="px-2.5 py-1.5 bg-dialog-input-bg border border-dialog-border rounded-md text-xs text-dialog-text"
                  >
                    <option value="rewrite">Rewrite & Transform</option>
                    <option value="draft">Draft New Content</option>
                    <option value="table">Generate HTML Table</option>
                    <option value="callout">Format Callout Box</option>
                    <option value="faq">Generate FAQ</option>
                    <option value="explain">Explain & Analyze</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-medium text-[11px] text-dialog-text-muted">Prompt Template Instruction</label>
                <textarea
                  rows={3}
                  value={formPromptTemplate}
                  onChange={(e) => setFormPromptTemplate(e.target.value)}
                  placeholder="e.g. Inspect the text for compliance ambiguities and recommend clear revisions..."
                  required
                  className="px-2.5 py-1.5 bg-dialog-input-bg border border-dialog-border rounded-md text-xs text-dialog-text resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-dialog-border">
                <button
                  type="button"
                  onClick={() => {
                    setIsCreatingNew(false);
                    setEditingPromptId(null);
                  }}
                  className="px-3 py-1 rounded-md hover:bg-dialog-hover border border-dialog-border text-dialog-text"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3.5 py-1 bg-brand-primary hover:bg-brand-primary-hover text-white rounded-md font-medium"
                >
                  Save Prompt
                </button>
              </div>
            </form>
          )}

          {/* Prompts Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredPrompts.map((p) => (
              <div
                key={p.id}
                className="p-3.5 rounded-lg border border-dialog-border bg-surface-primary hover:border-brand-primary/60 transition group flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-semibold text-xs text-dialog-text group-hover:text-brand-primary transition">
                      {p.title}
                    </span>
                    <span className="text-[9.5px] uppercase tracking-wider px-2 py-0.5 rounded-full font-bold bg-surface-secondary text-dialog-text-muted">
                      {p.category}
                    </span>
                  </div>
                  {p.description && (
                    <p className="text-[11px] text-dialog-text-muted mt-1 line-clamp-2">
                      {p.description}
                    </p>
                  )}
                  <div className="mt-2 text-[10.5px] text-dialog-text/80 bg-surface-secondary/60 p-2 rounded border border-surface-border italic line-clamp-2">
                    "{p.promptTemplate}"
                  </div>
                </div>

                <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-dialog-border/60">
                  <div className="flex items-center gap-1.5 text-[10.5px] text-dialog-text-muted">
                    <span>Tone: <strong>{p.tone || 'Auto'}</strong></span>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleStartEdit(p)}
                      title="Edit Prompt"
                      className="p-1 text-dialog-text-muted hover:text-dialog-text rounded hover:bg-dialog-hover"
                    >
                      <Edit2 className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => deleteCustomPrompt(p.id)}
                      title="Delete Prompt"
                      className="p-1 text-dialog-text-muted hover:text-rose-500 rounded hover:bg-dialog-hover"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => handleRunPrompt(p)}
                      className="px-2.5 py-1 bg-brand-primary/10 hover:bg-brand-primary text-brand-primary hover:text-white rounded text-[11px] font-medium flex items-center gap-1 transition cursor-pointer"
                    >
                      <Play className="w-3 h-3 fill-current" />
                      <span>Run</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredPrompts.length === 0 && !isCreatingNew && (
            <div className="text-center py-12 flex flex-col items-center justify-center text-dialog-text-muted">
              <BookmarkCheck className="w-10 h-10 mb-2.5 text-dialog-text-muted/40 stroke-1" />
              <span className="font-semibold text-sm text-dialog-text">No Custom Prompts</span>
              <p className="text-xs max-w-sm mt-1">
                {activeCategory === 'all'
                  ? 'No custom prompts saved yet. Click "New Prompt" to build your personalized AI shortcuts.'
                  : `No custom prompts in the "${activeCategory}" category. Click "New Prompt" to add one.`}
              </p>
              <button
                type="button"
                onClick={handleStartCreate}
                className="mt-3.5 px-3.5 py-1.5 bg-brand-primary text-white text-xs font-medium rounded-md hover:bg-brand-primary-hover transition flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create Prompt</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
