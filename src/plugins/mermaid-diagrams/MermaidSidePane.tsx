import React, { useMemo, useState } from 'react';
import { X, Workflow, Plus, RefreshCw, Copy, Check, AlertTriangle, Download } from 'lucide-react';
import { usePluginStore } from '../../store/pluginStore';
import {
  MermaidDpiScale,
  MermaidThemeId,
  useMermaidDiagramsStore,
} from '../../store/mermaidDiagramsStore';
import { IllustrationItem, TauriDocxService } from '../../services/tauriDocxService';
import { useDocumentStore } from '../../store/documentStore';
import { rasterizeSvgToPng } from '../../lib/illustrationRasterizer';

interface MermaidSidePaneProps {
  onShowToast?: (msg: string) => void;
}

export const MermaidSidePane: React.FC<MermaidSidePaneProps> = ({ onShowToast }) => {
  const isMermaidActive = usePluginStore((s) => s.isPluginActive('mermaid-diagrams'));
  const loadedRuntime = usePluginStore((s) => s.getMermaidRuntime());
  const {
    isPaneOpen,
    editingIllustrationId,
    source,
    theme,
    exportDpiScale,
    setPaneOpen,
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

  if (!isMermaidActive || !isPaneOpen) return null;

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
        onShowToast?.(`Updated Mermaid ${rendered.diagramType} diagram (${exportDpiScale}x DPI export ready).`);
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
    <aside
      data-testid="mermaid-side-pane"
      className="w-[385px] shrink-0 h-full bg-surface-primary border-l border-surface-border flex flex-col z-20 shadow-lg select-none"
    >
      {/* Header */}
      <div className="px-3.5 py-2.5 border-b border-surface-border bg-surface-secondary/70 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-md bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 border border-cyan-500/30 flex items-center justify-center shrink-0">
            <Workflow className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h3 className="text-xs font-bold text-surface-text truncate">
              Mermaid Diagrams
            </h3>
            <p className="text-[10px] text-surface-text-muted truncate">
              {editingIllustrationId ? 'Editing selected canvas diagram' : 'Text-to-diagram • High-DPI .docx export'}
            </p>
          </div>
        </div>
        <button
          type="button"
          data-testid="mermaid-pane-close-btn"
          onClick={() => setPaneOpen(false)}
          className="p-1 rounded hover:bg-surface-hover text-surface-text-muted hover:text-surface-text cursor-pointer"
          title="Close Mermaid Diagrams Pane"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3 text-xs">
        {/* Starter Template Pills */}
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
          <div className="flex flex-wrap gap-1">
            {templates.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                data-testid={`mermaid-tpl-${tpl.id}`}
                onClick={() => setSource(tpl.code)}
                className="px-2 py-1 rounded border border-surface-border bg-surface-secondary hover:bg-surface-hover text-[11px] font-medium text-surface-text cursor-pointer transition"
              >
                {tpl.label}
              </button>
            ))}
          </div>
        </div>

        {/* Palette & High-DPI Scale */}
        <div className="grid grid-cols-2 gap-2">
          <label className="space-y-1">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-surface-text-muted block">
              Theme
            </span>
            <select
              data-testid="mermaid-theme-select"
              value={theme}
              onChange={(e) => setTheme(e.target.value as MermaidThemeId)}
              className="w-full px-2 py-1.5 rounded border border-surface-border bg-surface-secondary text-xs text-surface-text focus:outline-none focus:ring-1 focus:ring-cyan-500"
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
              className="w-full px-2 py-1.5 rounded border border-surface-border bg-surface-secondary text-xs text-surface-text focus:outline-none focus:ring-1 focus:ring-cyan-500"
            >
              <option value="2">2x (192 DPI)</option>
              <option value="3">3x (288 DPI)</option>
              <option value="4">4x (384 DPI)</option>
            </select>
          </label>
        </div>

        {/* Diagram Code Editor */}
        <div>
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
            rows={8}
            className="w-full rounded-lg border border-surface-border bg-surface-secondary/70 p-2.5 font-mono text-[11.5px] leading-relaxed text-surface-text focus:outline-none focus:ring-1 focus:ring-cyan-500 resize-y select-text"
            placeholder="flowchart TD&#10;  A[Start] --> B[Finish]"
          />
        </div>

        {/* Live Vector Preview */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-surface-text-muted">
              Live Vector Preview
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleCopySvg}
                disabled={!rendered.ok}
                className="px-1.5 py-0.5 rounded border border-surface-border bg-surface-secondary hover:bg-surface-hover text-[10px] text-surface-text-muted hover:text-surface-text flex items-center gap-1 cursor-pointer disabled:opacity-40"
                title="Copy SVG markup"
              >
                {copiedSvg ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                <span>{copiedSvg ? 'Copied' : 'SVG'}</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadHighDpiPng}
                disabled={!rendered.ok}
                className="px-1.5 py-0.5 rounded border border-surface-border bg-surface-secondary hover:bg-surface-hover text-[10px] text-surface-text-muted hover:text-surface-text flex items-center gap-1 cursor-pointer disabled:opacity-40"
                title="Download rasterized high-DPI PNG"
              >
                <Download className="w-3 h-3" />
                <span>PNG</span>
              </button>
            </div>
          </div>

          <div
            data-testid="mermaid-preview-box"
            className="rounded-lg border border-surface-border bg-white p-2.5 min-h-[190px] max-h-[270px] overflow-auto flex items-center justify-center shadow-inner"
          >
            {rendered.ok && rendered.svg ? (
              <div
                className="w-full flex items-center justify-center [&>svg]:max-w-full [&>svg]:max-h-[246px] [&>svg]:w-auto [&>svg]:h-auto"
                dangerouslySetInnerHTML={{ __html: rendered.svg }}
              />
            ) : (
              <div className="text-center text-rose-600 p-3 space-y-1">
                <AlertTriangle className="w-5 h-5 mx-auto" />
                <p className="text-[11px] font-semibold">
                  {rendered.errors?.[0] || 'Unable to parse diagram'}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="px-3.5 py-2.5 border-t border-surface-border bg-surface-secondary/60 flex items-center gap-2">
        <button
          type="button"
          data-testid="mermaid-insert-btn"
          disabled={!rendered.ok || isBusy}
          onClick={() => void handleInsertOrUpdate(false)}
          className="flex-1 py-2 px-3 rounded-lg bg-cyan-600 hover:bg-cyan-700 disabled:opacity-50 text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer shadow-xs transition"
        >
          {editingIllustrationId ? <RefreshCw className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
          <span>{editingIllustrationId ? 'Update Diagram' : 'Insert Diagram'}</span>
        </button>

        {editingIllustrationId && (
          <button
            type="button"
            data-testid="mermaid-insert-new-btn"
            disabled={!rendered.ok || isBusy}
            onClick={() => void handleInsertOrUpdate(true)}
            className="py-2 px-2.5 rounded-lg border border-surface-border bg-surface-primary hover:bg-surface-hover text-surface-text text-xs font-semibold cursor-pointer transition"
            title="Insert as a second separate diagram"
          >
            + New
          </button>
        )}
      </div>
    </aside>
  );
};
