import React, { useEffect, useMemo, useState } from 'react';
import {
  X,
  MessageSquare,
  CheckCircle2,
  RotateCcw,
  Trash2,
  Reply as ReplyIcon,
  Send,
  Plus,
  Filter,
  ArrowUpRight,
} from 'lucide-react';
import { useShallow } from 'zustand/react/shallow';
import { useDocumentStore } from '../../store/documentStore';
import { DocumentComment } from '../../types/document';

function formatCommentTime(ts?: string): string {
  if (!ts) return 'Just now';
  const parsed = Date.parse(ts);
  if (isNaN(parsed)) return ts;
  try {
    return new Date(parsed).toLocaleString([], {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return ts;
  }
}

function getInitials(name: string): string {
  const parts = (name || 'R').trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return (parts[0]?.slice(0, 2) || 'R').toUpperCase();
}

export const CommentsPanel: React.FC = () => {
  const {
    isCommentsPanelOpen,
    setCommentsPanelOpen,
    comments,
    commentAuthorFilter,
    setCommentAuthorFilter,
    activeCommentId,
    setActiveCommentId,
    activeTabId,
    syncCommentsFromEngine,
    replyToComment,
    toggleResolveComment,
    deleteComment,
    deleteAllComments,
    setCommentModalOpen,
    metadata,
  } = useDocumentStore(
    useShallow((s) => ({
      isCommentsPanelOpen: s.isCommentsPanelOpen,
      setCommentsPanelOpen: s.setCommentsPanelOpen,
      comments: s.comments,
      commentAuthorFilter: s.commentAuthorFilter,
      setCommentAuthorFilter: s.setCommentAuthorFilter,
      activeCommentId: s.activeCommentId,
      setActiveCommentId: s.setActiveCommentId,
      activeTabId: s.activeTabId,
      syncCommentsFromEngine: s.syncCommentsFromEngine,
      replyToComment: s.replyToComment,
      toggleResolveComment: s.toggleResolveComment,
      deleteComment: s.deleteComment,
      deleteAllComments: s.deleteAllComments,
      setCommentModalOpen: s.setCommentModalOpen,
      metadata: s.metadata,
    }))
  );

  const [statusFilter, setStatusFilter] = useState<'all' | 'open' | 'resolved'>('all');
  const [replyOpenId, setReplyOpenId] = useState<string | null>(null);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!isCommentsPanelOpen) return;
    syncCommentsFromEngine(activeTabId);
    const handleSync = () => syncCommentsFromEngine(activeTabId);
    window.addEventListener('review-comments-updated', handleSync);
    window.addEventListener('native-docx-undo-redo', handleSync);
    return () => {
      window.removeEventListener('review-comments-updated', handleSync);
      window.removeEventListener('native-docx-undo-redo', handleSync);
    };
  }, [isCommentsPanelOpen, activeTabId, syncCommentsFromEngine]);

  const authors = useMemo(() => {
    const set = new Set<string>();
    for (const c of comments) {
      if (c.author) set.add(c.author);
      for (const r of c.replies || []) {
        if (r.author) set.add(r.author);
      }
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [comments]);

  const filteredComments = useMemo(() => {
    return comments.filter((c: DocumentComment) => {
      if (statusFilter === 'open' && c.resolved) return false;
      if (statusFilter === 'resolved' && !c.resolved) return false;
      if (commentAuthorFilter && commentAuthorFilter !== 'all') {
        const hasAuthor =
          c.author === commentAuthorFilter ||
          (c.replies || []).some((r) => r.author === commentAuthorFilter);
        if (!hasAuthor) return false;
      }
      return true;
    });
  }, [comments, statusFilter, commentAuthorFilter]);

  if (!isCommentsPanelOpen) return null;

  const openCount = comments.filter((c) => !c.resolved).length;
  const resolvedCount = comments.length - openCount;

  const handleFocusComment = (commentId: string) => {
    setActiveCommentId(commentId);
    window.dispatchEvent(
      new CustomEvent('focus-comment', { detail: { id: commentId, commentId } })
    );
  };

  const handleSubmitReply = (commentId: string) => {
    const draft = (replyDrafts[commentId] || '').trim();
    if (!draft) return;
    const author = metadata.author || 'Reviewer';
    replyToComment(commentId, draft, author);
    setReplyDrafts((prev) => ({ ...prev, [commentId]: '' }));
    setReplyOpenId(null);
  };

  return (
    <aside
      data-testid="comments-panel"
      className="w-80 bg-surface-primary border-l border-surface-border flex flex-col h-full shrink-0 select-none z-20"
    >
      {/* Header */}
      <div className="px-3 py-2.5 border-b border-surface-border bg-surface-secondary flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <MessageSquare className="w-4 h-4 text-amber-500 shrink-0" />
          <span className="font-semibold text-xs text-surface-text tracking-wide truncate">
            Comments ({comments.length})
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            data-testid="comments-panel-new-btn"
            onClick={() => setCommentModalOpen(true)}
            className="inline-flex items-center gap-1 px-2 py-1 rounded bg-brand-primary text-white hover:opacity-90 text-[11px] font-medium cursor-pointer transition"
            title="New Comment (Ctrl+Alt+M)"
          >
            <Plus className="w-3 h-3" />
            <span>New</span>
          </button>
          <button
            type="button"
            data-testid="comments-panel-close-btn"
            onClick={() => setCommentsPanelOpen(false)}
            className="p-1 hover:bg-surface-hover rounded text-surface-text-muted hover:text-surface-text transition cursor-pointer"
            title="Close Comments Panel"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Filters: Author & Resolution Status */}
      <div className="p-2.5 border-b border-surface-border bg-surface-secondary/40 space-y-2 shrink-0">
        <div className="flex items-center gap-1.5">
          <Filter className="w-3.5 h-3.5 text-surface-text-muted shrink-0" />
          <select
            data-testid="comments-author-filter"
            aria-label="Filter comments by author"
            value={commentAuthorFilter}
            onChange={(e) => setCommentAuthorFilter(e.target.value)}
            className="flex-1 text-xs px-2 py-1 rounded border border-surface-border bg-surface-primary text-surface-text outline-none focus:border-brand-primary cursor-pointer"
          >
            <option value="all">All Authors ({authors.length})</option>
            {authors.map((author) => (
              <option key={author} value={author}>
                {author}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1 text-[11px]">
          {(
            [
              { id: 'all', label: `All (${comments.length})` },
              { id: 'open', label: `Open (${openCount})` },
              { id: 'resolved', label: `Resolved (${resolvedCount})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              data-testid={`comments-status-filter-${tab.id}`}
              onClick={() => setStatusFilter(tab.id)}
              className={`flex-1 py-1 rounded font-medium transition cursor-pointer ${
                statusFilter === tab.id
                  ? 'bg-brand-primary text-white shadow-2xs'
                  : 'bg-surface-secondary hover:bg-surface-hover text-surface-text-muted'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Threaded Comments List */}
      <div
        data-testid="comments-panel-list"
        className="flex-1 overflow-y-auto p-2.5 space-y-2.5 select-text"
      >
        {filteredComments.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center py-12 px-4 text-surface-text-muted">
            <MessageSquare className="w-8 h-8 opacity-25 mb-2" />
            <p className="text-xs font-medium text-surface-text">
              {comments.length === 0
                ? 'No comments in this document yet'
                : 'No comments match the active filter'}
            </p>
            <p className="text-[11px] mt-1 opacity-80">
              {comments.length === 0
                ? 'Select text on the page and click New Comment to start a thread.'
                : 'Try switching author or status filters above.'}
            </p>
          </div>
        ) : (
          filteredComments.map((c) => {
            const isActive = activeCommentId === c.id;
            const isReplying = replyOpenId === c.id;
            const replies = c.replies || [];

            return (
              <div
                key={c.id}
                data-testid={`comment-card-${c.id}`}
                data-resolved={c.resolved ? 'true' : 'false'}
                data-author={c.author}
                onClick={() => handleFocusComment(c.id)}
                className={`rounded-lg border p-2.5 text-xs transition cursor-pointer ${
                  isActive
                    ? 'border-amber-500 ring-2 ring-amber-400/40 bg-amber-50/70 dark:bg-amber-950/35'
                    : c.resolved
                    ? 'border-surface-border bg-surface-secondary/50 opacity-85 hover:opacity-100'
                    : 'border-amber-200/80 dark:border-amber-800/60 bg-surface-primary hover:border-amber-400'
                }`}
              >
                {/* Thread Root Header */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`w-6 h-6 rounded-full text-[10px] font-bold flex items-center justify-center shrink-0 ${
                        c.resolved
                          ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                          : 'bg-amber-400/25 text-amber-800 dark:text-amber-200'
                      }`}
                    >
                      {getInitials(c.author)}
                    </span>
                    <div className="min-w-0">
                      <div className="font-semibold text-surface-text truncate">
                        {c.author || 'Reviewer'}
                      </div>
                      <div className="text-[10px] text-surface-text-muted">
                        {formatCommentTime(c.timestamp || c.date)}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {c.resolved && (
                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[10px] font-semibold">
                        <CheckCircle2 className="w-2.5 h-2.5" />
                        Resolved
                      </span>
                    )}
                    <ArrowUpRight className="w-3.5 h-3.5 text-surface-text-muted" />
                  </div>
                </div>

                {/* Highlighted Anchor Text */}
                {c.anchor && (
                  <div
                    className="mt-2 px-2 py-1 rounded text-[11px] italic border-l-2 border-amber-500 bg-yellow-200/70 dark:bg-amber-900/50 text-amber-950 dark:text-amber-100 truncate"
                    title={c.anchor}
                  >
                    "{c.anchor}"
                  </div>
                )}

                {/* Root Comment Body */}
                <p
                  className={`mt-2 leading-relaxed whitespace-pre-wrap text-surface-text ${
                    c.resolved ? 'line-through opacity-75' : ''
                  }`}
                >
                  {c.text}
                </p>

                {/* Threaded Replies */}
                {replies.length > 0 && (
                  <div
                    data-testid={`comment-replies-${c.id}`}
                    className="mt-2.5 ml-1.5 pl-2.5 border-l-2 border-amber-300 dark:border-amber-700 space-y-2"
                  >
                    {replies.map((rep) => (
                      <div
                        key={rep.id}
                        data-testid={`comment-reply-item-${rep.id}`}
                        className="rounded bg-surface-secondary/70 p-2 space-y-0.5"
                      >
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="font-semibold text-[11px] text-surface-text truncate">
                            {rep.author}
                          </span>
                          <span className="text-[9px] text-surface-text-muted shrink-0">
                            {formatCommentTime(rep.timestamp)}
                          </span>
                        </div>
                        <p className="text-[11px] text-surface-text whitespace-pre-wrap leading-snug">
                          {rep.text}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Reply Composer */}
                {isReplying && (
                  <div
                    className="mt-2.5 pt-2 border-t border-surface-border space-y-1.5"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <textarea
                      data-testid={`comment-reply-input-${c.id}`}
                      rows={2}
                      value={replyDrafts[c.id] || ''}
                      onChange={(e) =>
                        setReplyDrafts((prev) => ({ ...prev, [c.id]: e.target.value }))
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleSubmitReply(c.id);
                        }
                      }}
                      placeholder="Write a reply..."
                      autoFocus
                      className="w-full p-2 text-xs rounded border border-surface-border bg-surface-secondary text-surface-text outline-none focus:border-brand-primary resize-none"
                    />
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setReplyOpenId(null)}
                        className="px-2 py-1 rounded text-[11px] text-surface-text-muted hover:bg-surface-hover cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        data-testid={`comment-reply-submit-${c.id}`}
                        disabled={!(replyDrafts[c.id] || '').trim()}
                        onClick={() => handleSubmitReply(c.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-brand-primary text-white text-[11px] font-medium disabled:opacity-40 cursor-pointer"
                      >
                        <Send className="w-3 h-3" />
                        <span>Reply</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Action Bar: Reply / Resolve / Delete */}
                <div
                  className="mt-2.5 pt-1.5 border-t border-surface-border/70 flex items-center justify-between gap-1 text-[11px]"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    data-testid={`comment-reply-btn-${c.id}`}
                    onClick={() => setReplyOpenId(isReplying ? null : c.id)}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded hover:bg-surface-hover text-brand-primary font-medium cursor-pointer transition"
                  >
                    <ReplyIcon className="w-3 h-3" />
                    <span>Reply</span>
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      data-testid={`comment-resolve-btn-${c.id}`}
                      onClick={() => toggleResolveComment(c.id)}
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded font-medium cursor-pointer transition ${
                        c.resolved
                          ? 'hover:bg-amber-500/15 text-amber-700 dark:text-amber-300'
                          : 'hover:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                      }`}
                      title={c.resolved ? 'Reopen thread' : 'Mark thread as resolved'}
                    >
                      {c.resolved ? (
                        <>
                          <RotateCcw className="w-3 h-3" />
                          <span>Reopen</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Resolve</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      data-testid={`comment-delete-btn-${c.id}`}
                      onClick={() => deleteComment(c.id)}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded hover:bg-rose-500/15 text-rose-600 dark:text-rose-400 font-medium cursor-pointer transition"
                      title="Delete comment"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Footer */}
      {comments.length > 0 && (
        <div className="px-3 py-2 border-t border-surface-border bg-surface-secondary flex items-center justify-between text-[11px] shrink-0">
          <span className="text-surface-text-muted">
            {openCount} open · {resolvedCount} resolved
          </span>
          <button
            type="button"
            data-testid="comments-panel-delete-all-btn"
            onClick={() => deleteAllComments()}
            className="text-rose-600 dark:text-rose-400 hover:underline font-medium cursor-pointer"
          >
            Delete All
          </button>
        </div>
      )}
    </aside>
  );
};
