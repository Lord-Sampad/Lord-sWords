import React from 'react';
import { MessageSquare, X, Trash2, CheckCircle2, RotateCcw, CornerDownRight } from 'lucide-react';
import { CommentDisplay } from '../../services/tauriDocxService';
import { useDocumentStore } from '../../store/documentStore';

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
  const { toggleResolveComment, deleteComment, setCommentsPanelOpen, setActiveCommentId } =
    useDocumentStore();
  const isNearRightEdge = comment.x + 260 > pageWidth;
  const cardLeft = isNearRightEdge ? Math.max(12, comment.x - 260) : Math.min(pageWidth - 260, comment.x + 20);
  const cardTop = Math.max(8, comment.y - 12);
  const replyCount = comment.replies?.length || 0;
  const isResolved = Boolean(comment.resolved);

  return (
    <div
      id={`comment-anchor-${comment.id}`}
      className="absolute pointer-events-auto z-30"
      style={{ left: `${comment.x}px`, top: `${comment.y}px` }}
    >
      {/* Single Yellow Speech Icon Button */}
      <button
        type="button"
        title={`${isResolved ? '[Resolved] ' : ''}Comment by ${comment.author}: ${comment.text}`}
        onClick={(e) => {
          e.stopPropagation();
          onToggleOpen(isOpen ? null : comment.id);
        }}
        onMouseDown={(e) => e.stopPropagation()}
        className={`relative w-6 h-6 -translate-x-1/2 -translate-y-1/2 rounded-full shadow-md flex items-center justify-center cursor-pointer transition-transform hover:scale-110 active:scale-95 ${
          isResolved
            ? 'bg-emerald-200 hover:bg-emerald-300 text-emerald-950 border border-emerald-500 opacity-85'
            : isOpen
            ? 'bg-amber-400 text-amber-950 ring-2 ring-amber-300 ring-offset-1 border border-amber-500'
            : 'bg-[#FACC15] hover:bg-[#EAB308] text-amber-950 border border-amber-400'
        }`}
      >
        <MessageSquare className="w-3.5 h-3.5 fill-current" />
        {replyCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 min-w-[14px] h-[14px] px-0.5 rounded-full bg-[#185ABD] text-white text-[9px] font-bold flex items-center justify-center leading-none">
            {replyCount}
          </span>
        )}
      </button>

      {/* Floating Yellow Sticky Note with Top-Left Kink and Close X */}
      {isOpen && (
        <div
          onClick={(e) => e.stopPropagation()}
          onMouseDown={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
          className="absolute w-64 bg-[#FEF9C3] dark:bg-[#713F12] border border-amber-300 dark:border-amber-600 shadow-2xl rounded-tr-md rounded-br-md rounded-bl-md p-3 z-40 text-slate-900 dark:text-amber-100 select-text cursor-default backdrop-blur-sm"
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

          {/* Header: Author, Date, Resolved Status, Close Button */}
          <div className="flex items-center justify-between gap-1 pb-1.5 border-b border-amber-200/70 dark:border-amber-700/70 pl-3">
            <span className="font-semibold text-xs text-amber-950 dark:text-amber-100 truncate">
              {comment.author}
            </span>
            <div className="flex items-center gap-1 ml-auto">
              {isResolved && (
                <span className="px-1.5 py-0.2 rounded bg-emerald-600 text-white text-[9px] font-semibold">
                  Resolved
                </span>
              )}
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

          {replyCount > 0 && (
            <div className="mt-2 pl-2 border-l-2 border-amber-400/70 space-y-1 max-h-24 overflow-y-auto">
              {comment.replies!.map((rep) => (
                <div key={rep.id} className="text-[11px] leading-snug">
                  <span className="font-semibold text-amber-950 dark:text-amber-200">{rep.author}: </span>
                  <span className="text-slate-800 dark:text-amber-100">{rep.text}</span>
                </div>
              ))}
            </div>
          )}

          {/* Bottom actions: Reply in Panel, Resolve, Delete */}
          <div className="mt-2.5 pt-1.5 border-t border-amber-200/60 dark:border-amber-700/60 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveCommentId(comment.id);
                setCommentsPanelOpen(true);
              }}
              className="text-[10px] text-[#185ABD] dark:text-amber-200 hover:underline flex items-center gap-0.5 cursor-pointer font-medium"
            >
              <CornerDownRight className="w-2.5 h-2.5" /> Reply{replyCount > 0 ? ` (${replyCount})` : ''}
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleResolveComment(comment.id);
                }}
                className="text-[10px] text-emerald-700 dark:text-emerald-300 hover:underline flex items-center gap-0.5 cursor-pointer font-medium"
              >
                {isResolved ? <RotateCcw className="w-2.5 h-2.5" /> : <CheckCircle2 className="w-2.5 h-2.5" />}
                <span>{isResolved ? 'Reopen' : 'Resolve'}</span>
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleOpen(null);
                  deleteComment(comment.id);
                  onCommentDeleted();
                }}
                className="text-[10px] text-red-600 hover:text-red-700 dark:text-red-400 hover:underline flex items-center gap-0.5 cursor-pointer"
              >
                <Trash2 className="w-2.5 h-2.5" /> Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
