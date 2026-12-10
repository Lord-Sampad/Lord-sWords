import React, { useEffect, useMemo, useState } from 'react';
import {
  X,
  Workflow,
  Plus,
  RefreshCw,
  Copy,
  Check,
  AlertTriangle,
  Download,
} from 'lucide-react';
import { usePluginStore } from '../../store/pluginStore';
import {
  MermaidDpiScale,
  MermaidThemeId,
  useMermaidDiagramsStore,
} from '../../store/mermaidDiagramsStore';
import { IllustrationItem, TauriDocxService } from '../../services/tauriDocxService';
import { useDocumentStore } from '../../store/documentStore';
import { rasterizeSvgToPng } from '../../lib/illustrationRasterizer';

interface MermaidDialogProps {
  onShowToast?: (msg: string) => void;
}

export const MermaidDialog: React.FC<MermaidDialogProps> = ({ onShowToast }) => {
  const isMermaidActive = usePluginStore((s) => s.isPluginActive('mermaid-diagrams'));
  const loadedRuntime = usePluginStore((s) => s.getMermaidRuntime());
  const {
    isDialogOpen,
    editingIllustrationId,
    source,
    theme,
    exportDpiScale,
    setDialogOpen,
    setEditingIllustrationId,
    setSource,
    setTheme,
    setExportDpiScale,
  } = useMermaidDiagramsStore();

  const [copiedSvg, setCopiedSvg] = useState(false);
  const [isBusy, setIsBusy] = useState(false);

  const templates = useMemo(() => loadedRuntime?.getTemplates?.() || [], [loadedRuntime]);
  const themes = useMemo(() => loadedRuntime?.getThemes?.() || [], [loadedRuntime]);

  const rendered = useMemo(() => {
    if (!loadedRuntime?.renderMermaidToSvg) {
      return {
        ok: false,
        svg: '',
        width: 480,
        height: 220,
        diagramType: 'unknown',
        nodeCount: 0,
        edgeCount: 0,
        errors: ['Mermaid runtime is loading...'],
        warnings: [],
      };
    }
    return loadedRuntime.renderMermaidToSvg(source, { theme });
  }, [loadedRuntime, source, theme]);

  useEffect(() => {
    if (!isDialogOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDialogOpen(false);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isDialogOpen, setDialogOpen]);

  if (!isMermaidActive || !isDialogOpen) return null;

  const fitDimensions = (rawW: number, rawH: number) => {
    const maxW = 560;
    const minW = 240;
    const w = Math.max(minW, Math.min(maxW, Math.round(rawW)));
    const ratio = rawW > 0 ? w / rawW : 1;
    const h = Math.max(150, Math.min(640, Math.round(rawH * ratio)));
    return { width: w, height: h };
  };

  const syncCanvasAfterMutation = (updatedPages: any[], insertedKindId?: string) => {
    const engine = TauriDocxService.getEngine();
    const html = engine.toHtml();
    useDocumentStore.getState().setContent(html, true);
    useDocumentStore.getState().setHasUnsavedChanges(true);
    useDocumentStore.getState().refreshHistory();
    window.dispatchEvent(new CustomEvent('native-docx-undo-redo'));
    window.dispatchEvent(new CustomEvent('docx-pages-updated', { detail: { pages: updatedPages } }));
    if (insertedKindId) {
      useDocumentStore.getState().setActiveIllustrationId(insertedKindId);
    }
  };

  const handleInsertOrUpdate = async (asNew: boolean = false) => {
    if (!rendered.ok || !rendered.svg) return;
    setIsBusy(true);
    try {
      const { width, height } = fitDimensions(rendered.width, rendered.height);
      const targetEditId = !asNew ? editingIllustrationId : null;
      if (targetEditId) {
        const updated = await TauriDocxService.updateMermaidDiagram(
          targetEditId,
          source,
          rendered.svg,
          width,
          height,
          { theme, scale: exportDpiScale, diagramType: rendered.diagramType }
        );
        syncCanvasAfterMutation(updated, targetEditId);
        setDialogOpen(false);
        onShowToast?.(
          `Updated Mermaid ${rendered.diagramType} diagram (${exportDpiScale}x DPI export ready).`
        );
      } else {
        const updated = await TauriDocxService.insertMermaidDiagram(
          source,
          rendered.svg,
          width,
          height,
          { theme, scale: exportDpiScale, diagramType: rendered.diagramType }
        );
        const allMermaid = updated
          .flatMap((p) => p.items)
          .filter(
            (it): it is IllustrationItem =>
              it.type === 'Illustration' && it.data?.kind === 'mermaid'
          );
        const created = allMermaid[allMermaid.length - 1];
        if (created?.id) {
          setEditingIllustrationId(created.id);
        }
        syncCanvasAfterMutation(updated, created?.id);
        setDialogOpen(false);
        onShowToast?.(`Inserted Mermaid ${rendered.diagramType} diagram onto canvas.`);
      }
    } catch (err) {
      console.error('Failed to insert Mermaid diagram:', err);
      onShowToast?.('Failed to insert Mermaid diagram into document.');
    } finally {
      setIsBusy(false);
    }
  };

  const handleCopySvg = async () => {
    if (!rendered.svg) return;
    try {
      await navigator.clipboard.writeText(rendered.svg);
      setCopiedSvg(true);
      setTimeout(() => setCopiedSvg(false), 1600);
    } catch {}
  };

  const handleDownloadHighDpiPng = async () => {
    if (!rendered.ok || !rendered.svg) return;
    try {
      const { dataUrl } = await rasterizeSvgToPng(
        rendered.svg,
        rendered.width,
        rendered.height,
        exportDpiScale
      );
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `mermaid-${rendered.diagramType}-${exportDpiScale}x.png`;
      a.click();
      onShowToast?.(`Downloaded ${exportDpiScale}x high-DPI PNG diagram.`);
    } catch (err) {
      console.error('Failed PNG export:', err);
    }
  };

  return (
    <div
      data-testid="mermaid-dialog"
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4 select-none no-print"
      onClick={() => setDialogOpen(false)}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Mermaid Diagrams Studio"
        className="w-full max-w-4xl max-h-[88vh] rounded-xl border border-surface-border bg-surface-primary text-surface-text shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Dialog Header */}
        <div className="px-5 py-3 border-b border-surface-border bg-surface-secondary/70 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 border border-cyan-500/30 flex items-center justify-center shrink-0">
              <Workflow className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-surface-text truncate">
                Mermaid Diagrams Studio
              </h2>
              <p className="text-[11px] text-surface-text-muted truncate">
                {editingIllustrationId
                  ? 'Editing selected canvas diagram • Double-click any Mermaid diagram to reopen'
                  : 'Create flowcharts, sequence, state, or pie diagrams with high-DPI .docx PNG export'}
              </p>
            </div>
          </div>

          <button
            type="button"
            data-testid="mermaid-dialog-close-btn"
            onClick={() => setDialogOpen(false)}
            className="p-1.5 rounded-lg hover:bg-surface-hover text-surface-text-muted hover:text-surface-text cursor-pointer"
            title="Close Mermaid Diagrams Dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Two-Column Body */}
        <div className="flex-1 overflow-y-auto p-5 grid grid-cols-1 md:grid-cols-2 gap-5 text-xs min-h-0">
          {/* Left: Starters, Theme/DPI Options, Code Source */}
          <div className="flex flex-col space-y-3 min-h-0">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-surface-text-muted">
                  Starters
                </span>
                {editingIllustrationId && (
                  <button
                    type="button"
                    onClick={() => setEditingIllustrationId(null)}
                    className="text-[10px] text-cyan-600 dark:text-cyan-400 hover:underline cursor-pointer"
                  >
                    + Detach / New Diagram
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {templates.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    data-testid={`mermaid-tpl-${tpl.id}`}
                    onClick={() => setSource(tpl.code)}
                    className="px-2.5 py-1 rounded-md border border-surface-border bg-surface-secondary hover:bg-surface-hover text-[11px] font-medium text-surface-text cursor-pointer transition"
                  >
                    {tpl.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <label className="space-y-1">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-surface-text-muted block">
                  Palette Theme
                </span>
                <select
                  data-testid="mermaid-theme-select"
                  value={theme}
                  onChange={(e) => setTheme(e.target.value as MermaidThemeId)}
                  className="w-full px-2.5 py-1.5 rounded-md border border-surface-border bg-surface-secondary text-xs text-surface-text focus:outline-none focus:ring-1 focus:ring-cyan-500"
                >
                  {(themes.length > 0
                    ? themes
                    : [
                        { id: 'ocean', name: 'Ocean Blue' },
                        { id: 'emerald', name: 'Emerald Forest' },
                        { id: 'slate', name: 'Minimal Slate' },
                        { id: 'amber', name: 'Warm Amber' },
                      ]
                  ).map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-surface-text-muted block">
                  DOCX PNG DPI
                </span>
                <select
                  data-testid="mermaid-scale-select"
                  value={String(exportDpiScale)}
                  onChange={(e) => setExportDpiScale(Number(e.target.value) as MermaidDpiScale)}
                  className="w-full px-2.5 py-1.5 rounded-md border border-surface-border bg-surface-secondary text-xs text-surface-text focus:outline-none focus:ring-1 focus:ring-cyan-500"
                >
                  <option value="2">2x Retina (192 DPI)</option>
                  <option value="3">3x Print (288 DPI)</option>
                  <option value="4">4x Ultra (384 DPI)</option>
                </select>
              </label>
            </div>

            <div className="flex-1 flex flex-col min-h-[220px]">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-surface-text-muted">
                  Mermaid Source
                </span>
                <span className="text-[10px] text-surface-text-muted font-mono">
                  {rendered.ok
                    ? `${rendered.diagramType} • ${rendered.nodeCount} nodes • ${rendered.edgeCount} links`
                    : 'syntax check'}
                </span>
              </div>
              <textarea
                data-testid="mermaid-source-textarea"
                value={source}
                onChange={(e) => setSource(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Tab') {
                    e.preventDefault();
                    const el = e.currentTarget;
                    const start = el.selectionStart;
                    const end = el.selectionEnd;
                    const next = source.slice(0, start) + '    ' + source.slice(end);
                    setSource(next);
                    requestAnimationFrame(() => {
                      el.selectionStart = el.selectionEnd = start + 4;
                    });
                  }
                }}
                spellCheck={false}
                rows={12}
                className="flex-1 w-full rounded-lg border border-surface-border bg-surface-secondary/70 p-3 font-mono text-[12px] leading-relaxed text-surface-text focus:outline-none focus:ring-1 focus:ring-cyan-500 resize-none select-text"
                placeholder="flowchart TD&#10;  A[Start] --> B[Finish]"
              />
            </div>
          </div>

          {/* Right: Live Vector Preview & Quick Export */}
          <div className="flex flex-col space-y-2 min-h-[300px]">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-surface-text-muted">
                Live Vector Preview
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleCopySvg}
                  disabled={!rendered.ok}
                  className="px-2 py-1 rounded border border-surface-border bg-surface-secondary hover:bg-surface-hover text-[11px] text-surface-text-muted hover:text-surface-text flex items-center gap-1 cursor-pointer disabled:opacity-40"
                  title="Copy SVG markup"
                >
                  {copiedSvg ? (
                    <Check className="w-3 h-3 text-emerald-500" />
                  ) : (
                    <Copy className="w-3 h-3" />
                  )}
                  <span>{copiedSvg ? 'Copied' : 'Copy SVG'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadHighDpiPng}
                  disabled={!rendered.ok}
                  className="px-2 py-1 rounded border border-surface-border bg-surface-secondary hover:bg-surface-hover text-[11px] text-surface-text-muted hover:text-surface-text flex items-center gap-1 cursor-pointer disabled:opacity-40"
                  title="Download rasterized high-DPI PNG"
                >
                  <Download className="w-3 h-3" />
                  <span>PNG ({exportDpiScale}x)</span>
                </button>
              </div>
            </div>

            <div
              data-testid="mermaid-preview-box"
              className="flex-1 rounded-lg border border-surface-border bg-white p-4 min-h-[300px] max-h-[430px] overflow-auto flex items-center justify-center shadow-inner"
            >
              {rendered.ok && rendered.svg ? (
                <div
                  className="w-full flex items-center justify-center [&>svg]:max-w-full [&>svg]:max-h-[385px] [&>svg]:w-auto [&>svg]:h-auto"
                  dangerouslySetInnerHTML={{ __html: rendered.svg }}
                />
              ) : (
                <div className="text-center text-rose-600 p-4 space-y-1.5">
                  <AlertTriangle className="w-6 h-6 mx-auto" />
                  <p className="text-xs font-semibold">
                    {rendered.errors?.[0] || 'Unable to parse diagram'}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Dialog Footer */}
        <div className="px-5 py-3 border-t border-surface-border bg-surface-secondary/60 flex items-center justify-between gap-2 shrink-0">
          <span className="text-[11px] text-surface-text-muted">
            Exports cleanly into MS Word <code className="font-mono">.docx</code> at {exportDpiScale}x PNG resolution with editable metadata.
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDialogOpen(false)}
              className="px-3.5 py-1.5 rounded-lg border border-surface-border bg-surface-primary hover:bg-surface-hover text-xs font-medium text-surface-text cursor-pointer"
            >
              Cancel
            </button>
            {editingIllustrationId && (
              <button
                type="button"
                data-testid="mermaid-insert-new-btn"
                disabled={!rendered.ok || isBusy}
                onClick={() => void handleInsertOrUpdate(true)}
                className="px-3 py-1.5 rounded-lg border border-surface-border bg-surface-primary hover:bg-surface-hover text-xs font-semibold text-surface-text cursor-pointer"
                title="Insert as a second separate diagram"
              >
                + Insert as New
              </button>
            )}
            <button
              type="button"
              data-testid="mermaid-insert-btn"
              disabled={!rendered.ok || isBusy}
              onClick={() => void handleInsertOrUpdate(false)}
              className="px-4 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-700 disabled:opacity-50 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs transition"
            >
              {editingIllustrationId ? (
                <RefreshCw className="w-3.5 h-3.5" />
              ) : (
                <Plus className="w-3.5 h-3.5" />
              )}
              <span>{editingIllustrationId ? 'Update Diagram' : 'Insert Diagram'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
