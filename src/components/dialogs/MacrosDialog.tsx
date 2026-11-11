import React, { useState, useEffect } from 'react';
import { X, Play, Code, Trash2, PlusCircle, CheckCircle2, Check } from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';
import { TauriDocxService } from '../../services/tauriDocxService';

interface MacroDefinition {
  id: string;
  name: string;
  description: string;
  code: string;
  isBuiltIn: boolean;
  execute: () => Promise<string>;
}

export const MacrosDialog: React.FC = () => {
  const { isMacrosDialogOpen, setMacrosDialogOpen, macrosDialogMode } = useDocumentStore();

  const [macros, setMacros] = useState<MacroDefinition[]>([
    {
      id: 'macro-1',
      name: 'WordCountReport',
      description: 'Generates and inserts a clean document statistics report (words, characters, paragraphs, reading time) at the end of the document.',
      isBuiltIn: true,
      code: `Sub WordCountReport()
  Dim doc As Document
  Set doc = ActiveDocument
  Dim stats As String
  stats = vbCrLf & "--- Document Statistics ---" & vbCrLf & _
          "Words: " & doc.Words.Count & vbCrLf & _
          "Reading Time: ~" & Round(doc.Words.Count / 200, 1) & " mins"
  doc.Content.InsertAfter stats
End Sub`,
      execute: async () => {
        const eng = TauriDocxService.getEngine();
        let totalWords = 0;
        let totalParas = 0;
        for (const blk of eng.document.body) {
          if (blk.type === 'paragraph') {
            totalParas++;
            for (const r of blk.data.runs) {
              if (r.text) totalWords += r.text.trim().split(/\s+/).filter(Boolean).length;
            }
          }
        }
        const readingTime = Math.max(1, Math.ceil(totalWords / 200));
        const report = `\n\n[Document Summary]\nTotal Words: ${totalWords} | Paragraphs: ${totalParas} | Est. Reading Time: ~${readingTime} min\nGenerated on: ${new Date().toLocaleString()}`;
        await TauriDocxService.insertText(report);
        useDocumentStore.getState().refreshHistory();
        window.dispatchEvent(new CustomEvent('native-docx-undo-redo'));
        return 'Word Count Report inserted successfully!';
      },
    },
    {
      id: 'macro-2',
      name: 'CleanAllFormatting',
      description: 'Clears bold, italic, underline, strikethrough, and custom text highlighting across all runs in the document.',
      isBuiltIn: true,
      code: `Sub CleanAllFormatting()
  Dim r As Range
  Set r = ActiveDocument.Content
  r.Font.Bold = False
  r.Font.Italic = False
  r.Font.Underline = wdUnderlineNone
  r.HighlightColorIndex = wdNoHighlight
End Sub`,
      execute: async () => {
        const eng = TauriDocxService.getEngine();
        eng.pushUndoSnapshot('Clean All Formatting');
        for (const blk of eng.document.body) {
          if (blk.type === 'paragraph') {
            for (const r of blk.data.runs) {
              r.bold = false;
              r.italic = false;
              r.underline = false;
              r.strikethrough = false;
              r.highlight = null;
            }
          }
        }
        eng.refreshLayout();
        useDocumentStore.getState().refreshHistory();
        window.dispatchEvent(new CustomEvent('native-docx-undo-redo'));
        return 'All text formatting cleared back to standard style!';
      },
    },
    {
      id: 'macro-3',
      name: 'FormatHeadingsModern',
      description: 'Standardizes all Heading 1, 2, and 3 titles with modern Microsoft Aptos/Calibri typography, bold weight, and theme color.',
      isBuiltIn: true,
      code: `Sub FormatHeadingsModern()
  Dim p As Paragraph
  For Each p In ActiveDocument.Paragraphs
    If p.OutlineLevel = wdOutlineLevel1 Then
      p.Range.Font.Name = "Segoe UI"
      p.Range.Font.Size = 20
      p.Range.Font.Bold = True
      p.Range.Font.Color = RGB(24, 90, 189)
    End If
  Next p
End Sub`,
      execute: async () => {
        const eng = TauriDocxService.getEngine();
        eng.pushUndoSnapshot('Format Headings Modern');
        let count = 0;
        for (const blk of eng.document.body) {
          if (blk.type === 'paragraph' && blk.data.heading_level) {
            count++;
            const color = blk.data.heading_level === 1 ? '#185ABD' : blk.data.heading_level === 2 ? '#2563EB' : '#3B82F6';
            const size = blk.data.heading_level === 1 ? 22 : blk.data.heading_level === 2 ? 16 : 13;
            for (const r of blk.data.runs) {
              r.font_family = 'Segoe UI, Aptos, sans-serif';
              r.font_size_pt = size;
              r.bold = true;
              r.color = color;
            }
          }
        }
        eng.refreshLayout();
        useDocumentStore.getState().refreshHistory();
        window.dispatchEvent(new CustomEvent('native-docx-undo-redo'));
        return `Formatted ${count} document headings with modern corporate style!`;
      },
    },
    {
      id: 'macro-4',
      name: 'InsertTimestampSignature',
      description: 'Appends a dated approval signature block with current ISO timestamp and reviewer details.',
      isBuiltIn: true,
      code: `Sub InsertTimestampSignature()
  Dim s As String
  s = vbCrLf & "________________________" & vbCrLf & _
      "Reviewed & Approved" & vbCrLf & _
      "Date: " & Format(Now, "yyyy-mm-dd hh:nn")
  ActiveDocument.Content.InsertAfter s
End Sub`,
      execute: async () => {
        const dateStr = new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
        const sig = `\n\n___________________________________\nAuthorized Signature\nApproved on: ${dateStr}\nDocuWord Pro Verified Document`;
        await TauriDocxService.insertText(sig);
        useDocumentStore.getState().refreshHistory();
        window.dispatchEvent(new CustomEvent('native-docx-undo-redo'));
        return 'Signature block appended!';
      },
    },
    {
      id: 'macro-5',
      name: 'ConvertHeadersUppercase',
      description: 'Converts all document heading text to UPPERCASE for formal corporate compliance.',
      isBuiltIn: true,
      code: `Sub ConvertHeadersUppercase()
  Dim p As Paragraph
  For Each p In ActiveDocument.Paragraphs
    If p.OutlineLevel <= wdOutlineLevel3 Then
      p.Range.Text = UCase(p.Range.Text)
    End If
  Next p
End Sub`,
      execute: async () => {
        const eng = TauriDocxService.getEngine();
        eng.pushUndoSnapshot('Convert Headers Uppercase');
        let count = 0;
        for (const blk of eng.document.body) {
          if (blk.type === 'paragraph' && blk.data.heading_level) {
            count++;
            for (const r of blk.data.runs) {
              if (r.text) r.text = r.text.toUpperCase();
            }
          }
        }
        eng.refreshLayout();
        useDocumentStore.getState().refreshHistory();
        window.dispatchEvent(new CustomEvent('native-docx-undo-redo'));
        return `Converted ${count} headings to uppercase!`;
      },
    },
  ]);

  const [selectedMacroId, setSelectedMacroId] = useState<string>('macro-1');
  const [macroNameInput, setMacroNameInput] = useState<string>('WordCountReport');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [showCodePreview, setShowCodePreview] = useState<boolean>(false);

  useEffect(() => {
    if (isMacrosDialogOpen) {
      if (macrosDialogMode === 'record') {
        const defaultName = `RecordMacro${macros.length + 1}`;
        setMacroNameInput(defaultName);
        setStatusMessage('Type macro name and click "Create" to record document automation actions.');
      } else {
        setStatusMessage(null);
      }
    }
  }, [isMacrosDialogOpen, macrosDialogMode, macros.length]);

  if (!isMacrosDialogOpen) return null;

  const currentMacro = macros.find((m) => m.id === selectedMacroId) || macros[0];

  const handleSelectMacro = (macro: MacroDefinition) => {
    setSelectedMacroId(macro.id);
    setMacroNameInput(macro.name);
    setStatusMessage(null);
  };

  const handleRunMacro = async () => {
    if (!currentMacro) return;
    try {
      const msg = await currentMacro.execute();
      setStatusMessage(msg);
      setTimeout(() => {
        setMacrosDialogOpen(false);
      }, 1200);
    } catch (err: any) {
      setStatusMessage(`Error executing macro: ${err?.message || 'Unknown error'}`);
    }
  };

  const handleCreateMacro = () => {
    const trimmed = macroNameInput.trim().replace(/\s+/g, '_');
    if (!trimmed) return;
    const newM: MacroDefinition = {
      id: `macro-${Date.now()}`,
      name: trimmed,
      description: `Custom user macro: ${trimmed}. Double click Edit to inspect source.`,
      isBuiltIn: false,
      code: `Sub ${trimmed}()\n  ' Auto-generated user macro\n  MsgBox "Executing ${trimmed}"\nEnd Sub`,
      execute: async () => {
        await TauriDocxService.insertText(`\n[Macro executed: ${trimmed}]\n`);
        useDocumentStore.getState().refreshHistory();
        window.dispatchEvent(new CustomEvent('native-docx-undo-redo'));
        return `Custom macro '${trimmed}' executed!`;
      },
    };
    setMacros((prev) => [...prev, newM]);
    setSelectedMacroId(newM.id);
    setStatusMessage(`Created macro '${trimmed}'`);
  };

  const handleDeleteMacro = () => {
    if (!currentMacro) return;
    if (currentMacro.isBuiltIn) {
      setStatusMessage('Cannot delete built-in Microsoft Word system macros.');
      return;
    }
    setMacros((prev) => prev.filter((m) => m.id !== currentMacro.id));
    if (macros.length > 1) {
      setSelectedMacroId(macros[0].id);
      setMacroNameInput(macros[0].name);
    }
    setStatusMessage(`Deleted macro '${currentMacro.name}'`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-[#F3F3F3] dark:bg-[#202020] text-slate-800 dark:text-slate-100 rounded-lg shadow-2xl border border-slate-300 dark:border-slate-700 w-[560px] max-w-[95vw] overflow-hidden flex flex-col font-sans text-xs">
        {/* Title bar */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-white dark:bg-[#2B2B2B] border-b border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-sm text-slate-800 dark:text-slate-100">Macros</span>
          </div>
          <button
            onClick={() => setMacrosDialogOpen(false)}
            className="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded transition text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content body */}
        <div className="p-4 space-y-3">
          {/* Macro name input */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Macro name:
            </label>
            <input
              type="text"
              value={macroNameInput}
              onChange={(e) => setMacroNameInput(e.target.value)}
              className="w-full px-2 py-1.5 border border-slate-300 dark:border-slate-600 rounded bg-white dark:bg-[#1E1E1E] text-slate-800 dark:text-slate-100 font-medium"
              placeholder="Type macro name..."
            />
          </div>

          <div className="grid grid-cols-[1fr_130px] gap-3">
            {/* Macro List Box */}
            <div className="border border-slate-300 dark:border-slate-700 rounded bg-white dark:bg-[#1E1E1E] h-48 overflow-y-auto p-1 divide-y divide-slate-100 dark:divide-slate-800">
              {macros.map((m) => {
                const isSelected = m.id === selectedMacroId;
                return (
                  <div
                    key={m.id}
                    onClick={() => handleSelectMacro(m)}
                    className={`px-2.5 py-1.5 rounded cursor-pointer flex items-center justify-between transition-colors ${
                      isSelected
                        ? 'bg-[#185ABD] text-white font-semibold'
                        : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      {isSelected && <Check className="w-3.5 h-3.5 text-white shrink-0" />}
                      <span>{m.name}</span>
                    </div>
                    <span className={`text-[10px] px-1.5 py-0.2 rounded ${isSelected ? 'bg-white/20 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-500'}`}>
                      {m.isBuiltIn ? 'Built-in' : 'User'}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Side Action Buttons */}
            <div className="flex flex-col gap-1.5">
              <button
                onClick={handleRunMacro}
                className="w-full py-1.5 px-3 bg-[#185ABD] hover:bg-[#114999] text-white font-semibold rounded shadow-xs cursor-pointer flex items-center justify-center gap-1.5 transition"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Run</span>
              </button>

              <button
                onClick={() => setShowCodePreview(!showCodePreview)}
                className="w-full py-1.5 px-3 bg-white dark:bg-[#2A2A2A] hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 font-medium rounded shadow-2xs cursor-pointer flex items-center justify-center gap-1.5 transition"
              >
                <Code className="w-3.5 h-3.5" />
                <span>{showCodePreview ? 'Hide Code' : 'Edit Code'}</span>
              </button>

              <button
                onClick={handleCreateMacro}
                className="w-full py-1.5 px-3 bg-white dark:bg-[#2A2A2A] hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 font-medium rounded shadow-2xs cursor-pointer flex items-center justify-center gap-1.5 transition"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Create</span>
              </button>

              <button
                onClick={handleDeleteMacro}
                className="w-full py-1.5 px-3 bg-white dark:bg-[#2A2A2A] hover:bg-red-50 dark:hover:bg-red-950/30 border border-slate-300 dark:border-slate-600 text-red-600 font-medium rounded shadow-2xs cursor-pointer flex items-center justify-center gap-1.5 transition"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>

              <div className="flex-1" />

              <button
                onClick={() => setMacrosDialogOpen(false)}
                className="w-full py-1.5 px-3 bg-white dark:bg-[#2A2A2A] hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 font-medium rounded shadow-2xs cursor-pointer transition"
              >
                Cancel
              </button>
            </div>
          </div>

          {/* Macros in dropdown */}
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">Macros in:</span>
            <select className="flex-1 px-2 py-1 border border-slate-300 dark:border-slate-600 rounded bg-white dark:bg-[#1E1E1E] text-slate-700 dark:text-slate-200 text-xs">
              <option value="all">All active templates and documents</option>
              <option value="doc1">Document 1 (Document)</option>
              <option value="normal">Normal.dotm (Global Template)</option>
            </select>
          </div>

          {/* Description area */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Description:
            </label>
            <div className="p-2 border border-slate-300 dark:border-slate-700 rounded bg-white dark:bg-[#1E1E1E] text-slate-600 dark:text-slate-300 text-xs min-h-[48px]">
              {currentMacro?.description || 'No description provided.'}
            </div>
          </div>

          {/* VBA / Code Editor View */}
          {showCodePreview && (
            <div className="border border-slate-300 dark:border-slate-700 rounded bg-[#1E1E1E] text-slate-200 p-2 font-mono text-[11px] overflow-x-auto max-h-36">
              <div className="text-[10px] text-slate-400 border-b border-slate-700 pb-1 mb-1 font-sans flex justify-between items-center">
                <span>VBA Module Preview: {currentMacro.name}</span>
                <span className="text-emerald-400 font-mono">Ready</span>
              </div>
              <pre className="whitespace-pre">{currentMacro.code}</pre>
            </div>
          )}

          {/* Status Message */}
          {statusMessage && (
            <div className="flex items-center gap-2 p-2 rounded bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-xs border border-emerald-200 dark:border-emerald-800">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
              <span>{statusMessage}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
