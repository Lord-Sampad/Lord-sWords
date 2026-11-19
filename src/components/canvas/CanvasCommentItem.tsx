import React from 'react';
import { MessageSquare, X, Trash2 } from 'lucide-react';
import { TauriDocxService, CommentDisplay } from '../../services/tauriDocxService';

interface CanvasCommentItemProps {
  comment: CommentDisplay;
  pageWidth: number;
  isOpen: boolean;
  onToggleOpen: (id: string | null) => void;
  onCommentDeleted: () => void;
}

export const CanvasCommentItem: React.FC<CanvasCommentItemProps> = ({
  comment,
  pageWidth,
  isOpen,
  onToggleOpen,
  onCommentDeleted,
}) => {
  const isNearRightEdge = comment.x + 260 > pageWidth;
  const cardLeft = isNearRightEdge ? Math.max(12, comment.x - 260) : Math.min(pageWidth - 260, comment.x + 20);
  const cardTop = Math.max(8, comment.y - 12);

  return (
    <div
      id={`comment-anchor-${comment.id}`}
      className="absolute pointer-events-auto z-30"
      style={{ left: `${comment.x}px`, top: `${comment.y}px` }}
    >
      {/* Single Yellow Speech Icon Button */}
      <button
        type="button"
        title={`Comment by ${comment.author}: ${comment.text}`}
        onClick={(e) => {
          e.stopPropagation();
          onToggleOpen(isOpen ? null : comment.id);
        }}
        onMouseDown={(e) => e.stopPropagation()}
        className={`w-6 h-6 -translate-x-1/2 -translate-y-1/2 rounded-full shadow-md flex items-center justify-center cursor-pointer transition-transform hover:scale-110 active:scale-95 ${
          isOpen
            ? 'bg-amber-400 text-amber-950 ring-2 ring-amber-300 ring-offset-1 border border-amber-500'
            : 'bg-[#FACC15] hover:bg-[#EAB308] text-amber-950 border border-amber-400'
        }`}
      >
        <MessageSquare className="w-3.5 h-3.5 fill-current" />
      </button>

      {/* Floating Yellow Sticky Note with Top-Left Kink and Close X */}
      {isOpen && (
        <div
          onClick={(e) => e.stopPropagation()}
          onMouseDown={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
          className="absolute w-60 bg-[#FEF9C3] dark:bg-[#713F12] border border-amber-300 dark:border-amber-600 shadow-2xl rounded-tr-md rounded-br-md rounded-bl-md p-3 z-40 text-slate-900 dark:text-amber-100 select-text cursor-default backdrop-blur-sm"
          style={{
            left: `${cardLeft - comment.x}px`,
            top: `${cardTop - comment.y}px`,
          }}
        >
          {/* Top-Left Kink / Folded Corner */}
          <div className="absolute -top-[1px] -left-[1px] w-4 h-4 pointer-events-none overflow-hidden">
            <svg className="w-4 h-4 drop-shadow-[1px_1px_1px_rgba(0,0,0,0.12)]" viewBox="0 0 16 16" fill="none">
              <polygon points="0,0 16,0 0,16" className="fill-white dark:fill-slate-900" />
              <polygon points="0,16 16,0 16,16" className="fill-amber-300 dark:fill-amber-500 stroke-amber-400 dark:stroke-amber-600" strokeWidth="0.8" />
            </svg>
          </div>

          {/* Header: Author, Date, Close Button */}
          <div className="flex items-center justify-between gap-1 pb-1.5 border-b border-amber-200/70 dark:border-amber-700/70 pl-3">
            <span className="font-semibold text-xs text-amber-950 dark:text-amber-100 truncate">
              {comment.author}
            </span>
            <div className="flex items-center gap-1.5 ml-auto">
              <span className="text-[10px] text-amber-800/80 dark:text-amber-300/80">
                {comment.date}
              </span>
              <button
                type="button"
                title="Close comment"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleOpen(null);
                }}
                className="w-4 h-4 rounded hover:bg-amber-200/80 dark:hover:bg-amber-800/80 flex items-center justify-center text-amber-900 dark:text-amber-200 transition-colors cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          </div>

          {/* Quoted selected text if available */}
          {comment.selectedText && (
            <div className="mt-1.5 px-2 py-1 rounded bg-amber-200/60 dark:bg-amber-900/60 text-[11px] text-amber-950 dark:text-amber-200 italic border-l-2 border-amber-500 truncate">
              "{comment.selectedText}"
            </div>
          )}

          {/* Comment text body */}
          <div className="mt-2 text-xs text-slate-800 dark:text-amber-100 leading-relaxed whitespace-pre-wrap">
            {comment.text}
          </div>

          {/* Bottom actions: Delete button */}
          <div className="mt-2.5 pt-1.5 border-t border-amber-200/60 dark:border-amber-700/60 flex justify-end">
            <button
              type="button"
              onClick={async (e) => {
                e.stopPropagation();
                onToggleOpen(null);
                await TauriDocxService.deleteComment(comment.id);
                onCommentDeleted();
              }}
              className="text-[10px] text-red-600 hover:text-red-700 dark:text-red-400 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <Trash2 className="w-2.5 h-2.5" /> Delete
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
