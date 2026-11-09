import React, { useRef, useState, useEffect } from 'react';
import {
  X,
  Plus,
  ArrowLeft,
  ArrowRight,
  Trash2,
  ListTree,
  CornerDownLeft,
  HelpCircle,
} from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';
import { SmartArtItem } from '../../types/document';

interface SmartArtTextPaneProps {
  onItemsChange?: (items: SmartArtItem[]) => void;
}

export const SmartArtTextPane: React.FC<SmartArtTextPaneProps> = ({ onItemsChange }) => {
  const {
    isSmartArtActive,
    isSmartArtTextPaneOpen,
    setSmartArtTextPaneOpen,
    smartArtItems,
    setSmartArtItems,
    smartArtLayout,
  } = useDocumentStore();

  const [focusedId, setFocusedId] = useState<string | null>(null);
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  useEffect(() => {
    if (isSmartArtTextPaneOpen && smartArtItems.length > 0 && !focusedId) {
      setFocusedId(smartArtItems[0].id);
      useDocumentStore.getState().setSelectedSmartArtItemId(smartArtItems[0].id);
    }
  }, [isSmartArtTextPaneOpen, smartArtItems, focusedId]);

  if (!isSmartArtActive || !isSmartArtTextPaneOpen) {
    return null;
  }

  const handleUpdateText = (id: string, text: string) => {
    const updated = smartArtItems.map((item) => (item.id === id ? { ...item, text } : item));
    setSmartArtItems(updated);
    onItemsChange?.(updated);
  };

  const handleAddItem = (afterId?: string) => {
    const newId = `sa-item-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
    const currentIndex = afterId ? smartArtItems.findIndex((it) => it.id === afterId) : smartArtItems.length - 1;
    const currentLevel = currentIndex >= 0 ? smartArtItems[currentIndex].level : 0;

    const newItem: SmartArtItem = {
      id: newId,
      text: '',
      level: currentLevel,
    };

    let updated: SmartArtItem[];
    if (currentIndex >= 0) {
      updated = [
        ...smartArtItems.slice(0, currentIndex + 1),
        newItem,
        ...smartArtItems.slice(currentIndex + 1),
      ];
    } else {
      updated = [...smartArtItems, newItem];
    }

    setSmartArtItems(updated);
    setFocusedId(newId);
    useDocumentStore.getState().setSelectedSmartArtItemId(newId);
    onItemsChange?.(updated);

    setTimeout(() => {
      inputRefs.current[newId]?.focus();
    }, 20);
  };

  const handleRemoveItem = (idToRemove?: string) => {
    const targetId = idToRemove || focusedId;
    if (!targetId || smartArtItems.length <= 1) return;

    const targetIndex = smartArtItems.findIndex((it) => it.id === targetId);
    const updated = smartArtItems.filter((it) => it.id !== targetId);
    setSmartArtItems(updated);
    onItemsChange?.(updated);

    const nextIndex = Math.max(0, targetIndex - 1);
    if (updated[nextIndex]) {
      setFocusedId(updated[nextIndex].id);
      useDocumentStore.getState().setSelectedSmartArtItemId(updated[nextIndex].id);
      setTimeout(() => {
        inputRefs.current[updated[nextIndex].id]?.focus();
      }, 20);
    }
  };

  const handlePromote = (idToPromote?: string) => {
    const targetId = idToPromote || focusedId;
    if (!targetId) return;

    const targetIndex = smartArtItems.findIndex((it) => it.id === targetId);
    if (targetIndex < 0) return;

    const updated = smartArtItems.map((item, idx) => {
      if (idx === targetIndex && item.level > 0) {
        return { ...item, level: item.level - 1 };
      }
      return item;
    });

    setSmartArtItems(updated);
    onItemsChange?.(updated);
  };

  const handleDemote = (idToDemote?: string) => {
    const targetId = idToDemote || focusedId;
    if (!targetId) return;

    const targetIndex = smartArtItems.findIndex((it) => it.id === targetId);
    if (targetIndex <= 0) {
      // First item cannot be demoted (must remain primary root level 0)
      return;
    }

    const updated = smartArtItems.map((item, idx) => {
      if (idx === targetIndex && item.level < 2) {
        return { ...item, level: item.level + 1 };
      }
      return item;
    });

    setSmartArtItems(updated);
    onItemsChange?.(updated);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, id: string, index: number) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddItem(id);
    } else if (e.key === 'Backspace' && (e.target as HTMLInputElement).value === '') {
      if (smartArtItems.length > 1) {
        e.preventDefault();
        handleRemoveItem(id);
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      if (e.shiftKey) {
        handlePromote(id);
      } else {
        handleDemote(id);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (index > 0) {
        const prevId = smartArtItems[index - 1].id;
        setFocusedId(prevId);
        inputRefs.current[prevId]?.focus();
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (index < smartArtItems.length - 1) {
        const nextId = smartArtItems[index + 1].id;
        setFocusedId(nextId);
        inputRefs.current[nextId]?.focus();
      }
    }
  };

  return (
    <>
      {/* Light sheet overlay docking seamlessly on the left of the workspace */}
      <aside
        aria-label="SmartArt Text Pane"
        className="fixed left-0 top-[138px] bottom-6 z-40 w-80 sm:w-88 bg-white border-r border-slate-200/90 shadow-2xl flex flex-col font-sans select-none animate-in fade-in slide-in-from-left duration-200 ease-out"
        style={{
          boxShadow: '8px 0 28px -6px rgba(0, 0, 0, 0.15)',
        }}
      >
        {/* Sheet Header in pristine White Mode */}
        <div className="flex items-center justify-between px-4 py-3 bg-[#F8FAFC] border-b border-slate-200">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-[#185ABD]/10 flex items-center justify-center text-[#185ABD]">
              <ListTree className="w-3.5 h-3.5" />
            </div>
            <div>
              <h3 className="font-bold text-xs text-slate-800 tracking-tight flex items-center gap-1.5">
                <span>SmartArt Text Pane</span>
                <span className="text-[10px] text-slate-400 font-normal">({smartArtItems.length})</span>
              </h3>
              <p className="text-[10.5px] text-slate-500 leading-tight">
                Type text to populate graphic shapes
              </p>
            </div>
          </div>
          <button
            onClick={() => setSmartArtTextPaneOpen(false)}
            className="text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 p-1 rounded-md transition cursor-pointer"
            title="Close Text Pane (Esc)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Quick Keyboard Shortcuts Hint Bar */}
        <div className="px-3.5 py-1.5 bg-blue-50/70 border-b border-blue-100 flex items-center justify-between text-[10.5px] text-[#185ABD]">
          <span className="flex items-center gap-1">
            <CornerDownLeft className="w-3 h-3 text-[#185ABD]" />
            <span>Enter = New shape</span>
          </span>
          <span className="text-slate-400">|</span>
          <span>Tab = Demote</span>
          <span className="text-slate-400">|</span>
          <span>Shift+Tab = Promote</span>
        </div>

        {/* Item List with Indented Bullet Inputs */}
        <div className="px-3.5 py-3 space-y-2 flex-1 overflow-y-auto bg-white">
          {smartArtItems.map((item, idx) => {
            const isFocused = focusedId === item.id;
            const indentPx = item.level * 18;

            return (
              <div
                key={item.id}
                className="flex items-center gap-2 transition-all group"
                style={{ paddingLeft: `${indentPx}px` }}
              >
                {/* Visual Bullet / Level Indicator */}
                <div className="flex items-center justify-center w-4 h-4 shrink-0">
                  {item.level === 0 ? (
                    <span className="w-2 h-2 rounded-full bg-[#185ABD] shadow-2xs" />
                  ) : item.level === 1 ? (
                    <span className="w-1.5 h-1.5 rounded-full border-2 border-[#185ABD] bg-white" />
                  ) : (
                    <span className="w-1.5 h-1.5 bg-slate-400 rotate-45" />
                  )}
                </div>

                {/* Input Text Box */}
                <div className="flex-1 relative">
                  <input
                    ref={(el) => {
                      inputRefs.current[item.id] = el;
                    }}
                    type="text"
                    value={item.text}
                    onChange={(e) => handleUpdateText(item.id, e.target.value)}
                    onFocus={() => {
                      setFocusedId(item.id);
                      useDocumentStore.getState().setSelectedSmartArtItemId(item.id);
                    }}
                    onKeyDown={(e) => handleKeyDown(e, item.id, idx)}
                    placeholder={item.level === 0 ? `Shape ${idx + 1} text...` : `Sub-bullet text...`}
                    className={`w-full bg-[#FAFAFA] hover:bg-white border rounded-md px-2.5 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 transition-all outline-none ${
                      isFocused
                        ? 'bg-white border-[#185ABD] ring-2 ring-[#185ABD]/20 shadow-xs'
                        : 'border-slate-200'
                    }`}
                  />
                </div>

                {/* Item-level delete button on hover */}
                {smartArtItems.length > 1 && (
                  <button
                    onClick={() => handleRemoveItem(item.id)}
                    className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition cursor-pointer shrink-0"
                    title="Delete item"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Action Buttons Toolbar in Crisp White Mode */}
        <div className="p-3 border-t border-slate-200 bg-[#F8FAFC] flex flex-col gap-2 shrink-0">
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => handleAddItem(focusedId || undefined)}
              className="flex-1 py-1.5 px-3 text-xs font-semibold bg-[#185ABD] dark:bg-[#2B2B2B] text-white dark:border-b dark:border-[#383838] hover:bg-[#104A9B] text-white rounded-md transition cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              title="Add a new shape at the current position (Enter)"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Shape</span>
            </button>
            <button
              onClick={() => handlePromote()}
              className="py-1.5 px-2.5 text-xs font-medium bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-md transition cursor-pointer flex items-center gap-1 shadow-2xs hover:border-slate-300"
              title="Promote item level (Shift+Tab)"
            >
              <ArrowLeft className="w-3 h-3 text-slate-500" />
              <span>Promote</span>
            </button>
            <button
              onClick={() => handleDemote()}
              className="py-1.5 px-2.5 text-xs font-medium bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-md transition cursor-pointer flex items-center gap-1 shadow-2xs hover:border-slate-300"
              title="Demote item level (Tab)"
            >
              <span>Demote</span>
              <ArrowRight className="w-3 h-3 text-slate-500" />
            </button>
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-500 pt-0.5">
            <span className="flex items-center gap-1 text-[10px] text-slate-400">
              <HelpCircle className="w-3 h-3 text-slate-400" />
              <span>Changes sync automatically to SmartArt</span>
            </span>
            <button
              onClick={() => handleRemoveItem()}
              disabled={smartArtItems.length <= 1}
              className={`text-[11px] font-medium transition cursor-pointer flex items-center gap-1 ${
                smartArtItems.length <= 1
                  ? 'text-slate-300 cursor-not-allowed'
                  : 'text-rose-600 hover:text-rose-700 hover:underline'
              }`}
              title="Delete currently focused shape"
            >
              <Trash2 className="w-3 h-3" />
              <span>Remove</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
