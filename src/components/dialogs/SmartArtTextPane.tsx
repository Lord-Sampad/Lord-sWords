import React, { useRef, useState, useEffect } from 'react';
import { X, Plus, ChevronLeft, ChevronRight, Trash2 } from 'lucide-react';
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
  } = useDocumentStore();

  const [focusedId, setFocusedId] = useState<string | null>(null);
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  useEffect(() => {
    if (isSmartArtTextPaneOpen && smartArtItems.length > 0 && !focusedId) {
      setFocusedId(smartArtItems[0].id);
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
      setTimeout(() => {
        inputRefs.current[updated[nextIndex].id]?.focus();
      }, 20);
    }
  };

  const handlePromote = (idToPromote?: string) => {
    const targetId = idToPromote || focusedId;
    if (!targetId) return;

    const updated = smartArtItems.map((item) => {
      if (item.id === targetId && item.level > 0) {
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

    const updated = smartArtItems.map((item) => {
      if (item.id === targetId && item.level < 2) {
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
    <div
      className="fixed left-6 top-36 z-50 w-72 bg-[#202020] text-zinc-100 rounded-lg shadow-2xl border border-[#333333] flex flex-col font-sans select-none animate-in fade-in slide-in-from-left-2 duration-150"
      style={{ boxShadow: '0 12px 36px rgba(0,0,0,0.45)' }}
    >
      {/* Title Bar */}
      <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-[#303030]">
        <span className="font-bold text-sm text-zinc-100 tracking-tight">Text Pane</span>
        <button
          onClick={() => setSmartArtTextPaneOpen(false)}
          className="text-zinc-400 hover:text-white p-1 rounded hover:bg-zinc-700/60 transition cursor-pointer"
          title="Close Text Pane"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Subtitle / Instructions */}
      <div className="px-3.5 pt-2.5 pb-1 text-[11px] text-zinc-400">
        One line per item. Enter adds an item.
      </div>

      {/* Item List with Indented Inputs */}
      <div className="px-3 py-1 space-y-1.5 max-h-[320px] overflow-y-auto">
        {smartArtItems.map((item, idx) => {
          const isFocused = focusedId === item.id;
          const indentPx = item.level * 20;

          return (
            <div
              key={item.id}
              className="flex items-center gap-1.5 transition-all"
              style={{ paddingLeft: `${indentPx}px` }}
            >
              <span className="text-zinc-400 text-xs select-none leading-none shrink-0">•</span>
              <input
                ref={(el) => {
                  inputRefs.current[item.id] = el;
                }}
                type="text"
                value={item.text}
                onChange={(e) => handleUpdateText(item.id, e.target.value)}
                onFocus={() => setFocusedId(item.id)}
                onKeyDown={(e) => handleKeyDown(e, item.id, idx)}
                placeholder="Type item text..."
                className={`flex-1 bg-[#181818] border rounded px-2 py-1 text-xs text-zinc-100 placeholder:text-zinc-600 transition outline-none ${
                  isFocused
                    ? 'border-blue-500 ring-1 ring-blue-500/30'
                    : 'border-[#383838] hover:border-[#4A4A4A]'
                }`}
              />
            </div>
          );
        })}
      </div>

      {/* Action Buttons (Add, Promote, Demote, Remove) */}
      <div className="px-3.5 py-3 border-t border-[#303030] flex flex-col gap-2 mt-1">
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => handleAddItem(focusedId || undefined)}
            className="flex-1 py-1 px-2.5 text-xs font-medium bg-[#2B2B2B] hover:bg-[#383838] active:bg-[#404040] border border-[#404040] rounded text-zinc-200 transition cursor-pointer text-center"
            title="Add new bullet item"
          >
            Add
          </button>
          <button
            onClick={() => handlePromote()}
            className="flex-1 py-1 px-2.5 text-xs font-medium bg-[#2B2B2B] hover:bg-[#383838] active:bg-[#404040] border border-[#404040] rounded text-zinc-200 transition cursor-pointer text-center"
            title="Promote item (Shift+Tab)"
          >
            Promote
          </button>
          <button
            onClick={() => handleDemote()}
            className="flex-1 py-1 px-2.5 text-xs font-medium bg-[#2B2B2B] hover:bg-[#383838] active:bg-[#404040] border border-[#404040] rounded text-zinc-200 transition cursor-pointer text-center"
            title="Demote item (Tab)"
          >
            Demote
          </button>
        </div>
        <div>
          <button
            onClick={() => handleRemoveItem()}
            className="w-24 py-1 px-2.5 text-xs font-medium bg-[#2B2B2B] hover:bg-[#383838] active:bg-[#404040] border border-[#404040] rounded text-zinc-200 transition cursor-pointer text-center"
            title="Remove selected item"
          >
            Remove
          </button>
        </div>
      </div>
    </div>
  );
};
