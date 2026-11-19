import React, { useState, useEffect } from 'react';
import {
  X,
  History,
  MessageSquare,
  Check,
  Trash2,
  Eye,
  PlusCircle,
  MinusCircle,
  FileEdit,
  ArrowRight,
  ShieldAlert,
  Pause,
  Play,
} from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';
import { TauriDocxService, CommentDisplay } from '../../services/tauriDocxService';
import { reviewService } from '../../services/reviewService';
import { TrackedRevision } from '../../types/document';

export const ReviewingPane: React.FC = () => {
  const {
    isReviewingPaneOpen,
    setReviewingPaneOpen,
    isTrackChangesActive,
    toggleTrackChanges,
    isTrackChangesPaused,
    togglePauseTrackChanges,
    trackedRevisions,
    activeRevisionId,
    setActiveRevisionId,
    acceptRevision,
    rejectRevision,
    acceptAllRevisions,
    rejectAllRevisions,
    activeCommentId,
    setActiveCommentId,
    activeTabId,
  } = useDocumentStore();

  const [activeTab, setActiveTab] = useState<'all' | 'revisions' | 'comments'>('all');
  const [comments, setComments] = useState<CommentDisplay[]>([]);

  // Fetch comments from native engine
  const refreshComments = () => {
    try {
      const all = TauriDocxService.getAllComments(activeTabId);
      setComments(all);
    } catch {
      setComments([]);
    }
  };

  useEffect(() => {
    if (isReviewingPaneOpen) {
      refreshComments();
      const handler = () => refreshComments();
      window.addEventListener('native-docx-undo-redo', handler);
      window.addEventListener('review-comments-updated', handler);
      window.addEventListener('tracked-revisions-updated', handler);
      return () => {
        window.removeEventListener('native-docx-undo-redo', handler);
        window.removeEventListener('review-comments-updated', handler);
        window.removeEventListener('tracked-revisions-updated', handler);
      };
    }
  }, [isReviewingPaneOpen, activeTabId]);

  if (!isReviewingPaneOpen) return null;

  const totalRevisions = trackedRevisions.length;
  const totalComments = comments.length;
  const totalItems = totalRevisions + totalComments;

  const handleJumpToComment = (commentId: string) => {
    setActiveCommentId(commentId);
    window.dispatchEvent(new CustomEvent('focus-comment', { detail: { id: commentId, commentId } }));
  };

  const handleJumpToRevision = (rev: TrackedRevision) => {
    setActiveRevisionId(rev.id);
    window.dispatchEvent(
      new CustomEvent('focus-revision', { detail: { id: rev.id, text: rev.text, revision: rev } })
    );
  };

  const handleDeleteComment = (commentId: string) => {
    TauriDocxService.deleteComment(commentId, activeTabId);
    refreshComments();
    if (activeCommentId === commentId) {
      setActiveCommentId(null);
    }
    window.dispatchEvent(new CustomEvent('native-docx-undo-redo'));
    window.dispatchEvent(new CustomEvent('review-comments-updated'));
  };

  const handleDeleteAllComments = () => {
    TauriDocxService.deleteAllComments(activeTabId);
    refreshComments();
    setActiveCommentId(null);
    window.dispatchEvent(new CustomEvent('native-docx-undo-redo'));
    window.dispatchEvent(new CustomEvent('review-comments-updated'));
  };

  return (
    <div className="w-80 h-full bg-surface-primary border-l border-surface-border flex flex-col z-30 shadow-xl select-none animate-in slide-in-from-right duration-200 text-surface-text">
      {/* Header */}
      <div className="h-10 px-3 border-b border-surface-border bg-surface-secondary flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <Eye className="w-4 h-4 text-brand-primary" />
          <span className="font-semibold text-xs text-surface-text">Reviewing Pane</span>
          <span className="text-[10px] bg-brand-primary/10 text-brand-primary font-bold px-1.5 py-0.2 rounded-full">
            {totalItems}
          </span>
        </div>
        <button
          onClick={() => {
            setReviewingPaneOpen(false);
            reviewService.clearActiveHighlight();
          }}
          className="p-1 rounded hover:bg-surface-hover text-surface-text-muted hover:text-surface-text transition cursor-pointer"
          title="Close Reviewing Pane"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Track Changes Status Banner */}
      <div className={`px-3 py-2 border-b border-surface-border text-xs flex items-center justify-between ${
        isTrackChangesActive
          ? isTrackChangesPaused
            ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 border-amber-200 dark:border-amber-800'
            : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 border-emerald-200 dark:border-emerald-800'
          : 'bg-surface-primary text-surface-text-muted'
      }`}>
        <div className="flex items-center gap-2 text-[11px]">
          <History className={`w-3.5 h-3.5 ${
            isTrackChangesActive
              ? isTrackChangesPaused
                ? 'text-amber-600'
                : 'text-emerald-600 animate-spin-slow'
              : 'text-surface-text-muted'
          }`} />
          <div>
            <div className="font-semibold leading-tight">
              Track Changes: {isTrackChangesActive ? (isTrackChangesPaused ? 'PAUSED' : 'RECORDING') : 'OFF'}
            </div>
            <div className="text-[10px] opacity-75">
              {isTrackChangesActive
                ? isTrackChangesPaused
                  ? 'Edits currently not logged'
                  : 'Logging all insertions & deletions'
                : 'Turn on to start logging edits'}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1">
          {isTrackChangesActive && (
            <button
              onClick={togglePauseTrackChanges}
              className={`px-1.5 py-0.5 rounded text-[10px] font-semibold flex items-center gap-1 border transition cursor-pointer ${
                isTrackChangesPaused
                  ? 'bg-amber-200/70 border-amber-400 text-amber-950'
                  : 'bg-surface-primary border-surface-border hover:bg-surface-hover'
              }`}
              title={isTrackChangesPaused ? 'Resume tracking changes' : 'Pause tracking changes'}
            >
              {isTrackChangesPaused ? <Play className="w-2.5 h-2.5 fill-current" /> : <Pause className="w-2.5 h-2.5" />}
              <span>{isTrackChangesPaused ? 'Resume' : 'Pause'}</span>
            </button>
          )}
          <button
            onClick={toggleTrackChanges}
            className="px-2 py-0.5 rounded text-[10px] font-medium bg-brand-primary text-white hover:bg-brand-hover transition cursor-pointer"
          >
            {isTrackChangesActive ? 'Turn Off' : 'Turn On'}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center border-b border-surface-border bg-surface-secondary/50 text-xs px-2 pt-1 gap-1 shrink-0">
        <button
          onClick={() => setActiveTab('all')}
          className={`px-2.5 py-1.5 border-b-2 font-medium text-[11px] transition cursor-pointer ${
            activeTab === 'all'
              ? 'border-brand-primary text-brand-primary'
              : 'border-transparent text-surface-text-muted hover:text-surface-text'
          }`}
        >
          All ({totalItems})
        </button>
        <button
          onClick={() => setActiveTab('revisions')}
          className={`px-2.5 py-1.5 border-b-2 font-medium text-[11px] transition cursor-pointer ${
            activeTab === 'revisions'
              ? 'border-brand-primary text-brand-primary'
              : 'border-transparent text-surface-text-muted hover:text-surface-text'
          }`}
        >
          Revisions ({totalRevisions})
        </button>
        <button
          onClick={() => setActiveTab('comments')}
          className={`px-2.5 py-1.5 border-b-2 font-medium text-[11px] transition cursor-pointer ${
            activeTab === 'comments'
              ? 'border-brand-primary text-brand-primary'
              : 'border-transparent text-surface-text-muted hover:text-surface-text'
          }`}
        >
          Comments ({totalComments})
        </button>
      </div>

      {/* Items Scroll Area */}
      <div className="flex-1 overflow-y-auto p-2.5 space-y-2">
        {totalItems === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-4 text-surface-text-muted">
            <Eye className="w-8 h-8 opacity-30 mb-2" />
            <p className="text-xs font-medium text-surface-text">No Revisions or Comments</p>
            <p className="text-[11px] text-surface-text-muted mt-1 leading-relaxed max-w-[200px]">
              Turn on Track Changes or click "New Comment" in the Review tab to view changes here.
            </p>
          </div>
        ) : (
          <>
            {/* Revisions Section */}
            {(activeTab === 'all' || activeTab === 'revisions') && trackedRevisions.map((rev) => {
              const isSelected = activeRevisionId === rev.id;
              const wordCount = rev.text ? rev.text.trim().split(/\s+/).filter(Boolean).length : 0;
              const pageNum = (rev.rect?.pageIndex ?? rev.pageIndex ?? 0) + 1;
              return (
                <div
                  key={rev.id}
                  onClick={() => handleJumpToRevision(rev)}
                  className={`p-2.5 rounded-lg border text-xs shadow-2xs transition cursor-pointer ${
                    isSelected
                      ? 'border-brand-primary ring-2 ring-brand-primary/20 bg-blue-50/40 dark:bg-blue-950/20'
                      : 'border-surface-border bg-surface-secondary/40 hover:border-brand-primary/50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {rev.type === 'insert' && <PlusCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
                      {rev.type === 'delete' && <MinusCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />}
                      {rev.type === 'format' && <FileEdit className="w-3.5 h-3.5 text-blue-600 shrink-0" />}
                      <span className="font-semibold text-[11px] capitalize text-surface-text">
                        {rev.type === 'insert' ? 'Inserted' : rev.type === 'delete' ? 'Deleted' : 'Formatted'}
                      </span>
                      {wordCount > 1 && (
                        <span className="text-[10px] text-surface-text-muted">({wordCount} words)</span>
                      )}
                      <span className="text-[10px] px-1 py-0.2 rounded bg-surface-primary border border-surface-border text-surface-text-muted">
                        Page {pageNum}
                      </span>
                    </div>
                    <span className="text-[10px] text-surface-text-muted font-mono shrink-0">{rev.date}</span>
                  </div>

                  <div
                    className="bg-surface-primary p-2 rounded border border-surface-border/60 text-xs my-1 font-mono text-surface-text break-words max-h-24 overflow-y-auto"
                    title={rev.text}
                  >
                    {(rev.affectedWord || rev.fullWord) && (
                      <div className="text-[10px] text-surface-text-muted flex items-center gap-1 mb-1 font-sans">
                        <span className="font-semibold text-surface-text">Word Changed:</span>
                        <span className="font-medium bg-surface-secondary px-1.5 py-0.5 rounded border border-surface-border text-surface-text font-mono whitespace-pre">
                          "{rev.affectedWord || rev.fullWord}"
                        </span>
                      </div>
                    )}
                    {rev.type === 'insert' && (
                      <span className="text-emerald-700 dark:text-emerald-400 font-mono whitespace-pre">
                        + "{rev.text}"
                      </span>
                    )}
                    {rev.type === 'delete' && (
                      <span className="text-rose-700 dark:text-rose-400 line-through font-mono whitespace-pre">
                        - "{rev.originalText || rev.text}"
                      </span>
                    )}
                    {rev.type === 'format' && (
                      <span className="text-blue-700 dark:text-blue-400 font-sans flex items-center gap-1">
                        <span className="font-semibold">Format:</span>
                        <span>{rev.formatDetails?.summary || rev.text}</span>
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between mt-2 pt-1.5 border-t border-surface-border/40 text-[11px]">
                    <div className="flex items-center gap-2">
                      <span className="text-surface-text-muted text-[10px]">{rev.author}</span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleJumpToRevision(rev);
                        }}
                        className="text-[10px] text-brand-primary hover:underline flex items-center gap-0.5 cursor-pointer"
                        title="Locate revision in document"
                      >
                        <span>View</span>
                        <ArrowRight className="w-2.5 h-2.5" />
                      </button>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          acceptRevision(rev.id);
                        }}
                        className="px-2 py-0.5 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 font-medium flex items-center gap-1 transition cursor-pointer"
                        title="Accept revision"
                      >
                        <Check className="w-3 h-3" />
                        <span>Accept</span>
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          rejectRevision(rev.id);
                        }}
                        className="px-2 py-0.5 rounded bg-rose-50 hover:bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 font-medium flex items-center gap-1 transition cursor-pointer"
                        title="Reject revision"
                      >
                        <X className="w-3 h-3" />
                        <span>Reject</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Comments Section */}
            {(activeTab === 'all' || activeTab === 'comments') && comments.map((c) => {
              const isSelected = activeCommentId === c.id;
              return (
                <div
                  key={c.id}
                  className={`p-2.5 rounded-lg border text-xs shadow-2xs transition ${
                    isSelected
                      ? 'border-amber-500 ring-2 ring-amber-300/40 bg-amber-100/60 dark:bg-amber-950/40'
                      : 'border-amber-200 dark:border-amber-900/60 bg-amber-50/50 dark:bg-amber-950/20 hover:border-amber-400'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-1.5">
                      <MessageSquare className="w-3.5 h-3.5 text-amber-600" />
                      <span className="font-semibold text-[11px] text-surface-text">{c.author || 'Reviewer'}</span>
                    </div>
                    <span className="text-[10px] text-surface-text-muted">{c.date}</span>
                  </div>

                  {c.selectedText && (
                    <div className="text-[10px] text-surface-text-muted italic bg-surface-primary/70 px-1.5 py-0.5 rounded border border-surface-border my-1 truncate">
                      "{c.selectedText}"
                    </div>
                  )}

                  <p className="text-xs text-surface-text my-1 leading-snug">{c.text}</p>

                  <div className="flex items-center justify-between mt-2 pt-1.5 border-t border-amber-200/40 text-[11px]">
                    <button
                      onClick={() => handleJumpToComment(c.id)}
                      className="text-[10px] text-brand-primary hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <span>View on Page</span>
                      <ArrowRight className="w-2.5 h-2.5" />
                    </button>
                    <button
                      onClick={() => handleDeleteComment(c.id)}
                      className="p-1 hover:bg-rose-100 text-rose-600 rounded transition cursor-pointer"
                      title="Delete Comment"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </>
        )}
      </div>

      {/* Bottom Batch Actions */}
      {totalItems > 0 && (
        <div className="p-2.5 border-t border-surface-border bg-surface-secondary flex items-center justify-between text-xs gap-1.5 shrink-0">
          {totalRevisions > 0 && (
            <div className="flex items-center gap-1">
              <button
                onClick={acceptAllRevisions}
                className="px-2 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-[10px] font-medium transition cursor-pointer"
                title="Accept All Revisions"
              >
                Accept All
              </button>
              <button
                onClick={rejectAllRevisions}
                className="px-2 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded text-[10px] font-medium transition cursor-pointer"
                title="Reject All Revisions"
              >
                Reject All
              </button>
            </div>
          )}

          {totalComments > 0 && (
            <button
              onClick={handleDeleteAllComments}
              className="px-2 py-1 border border-surface-border hover:bg-rose-50 hover:text-rose-600 text-surface-text rounded text-[10px] font-medium transition cursor-pointer ml-auto"
              title="Delete All Comments in Document"
            >
              Delete All Comments
            </button>
          )}
        </div>
      )}
    </div>
  );
};
