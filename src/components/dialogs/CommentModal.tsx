import React, { useState } from 'react';
import { X, MessageSquare, Send, Check, User } from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';

interface CommentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInsertComment: (commentText: string, author: string) => void;
  selectedText?: string;
}

export const CommentModal: React.FC<CommentModalProps> = ({
  isOpen,
  onClose,
  onInsertComment,
  selectedText = '',
}) => {
  const { metadata } = useDocumentStore();
  const [commentText, setCommentText] = useState('');
  const [author, setAuthor] = useState(metadata.author || 'Reviewer');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    onInsertComment(commentText.trim(), author.trim() || 'Reviewer');
    setCommentText('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs select-none">
      <div className="bg-white dark:bg-[#1E1E1E] text-slate-800 dark:text-slate-100 rounded-lg shadow-2xl border border-slate-300 dark:border-[#383838] w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="bg-dialog-header-bg text-dialog-header-text border-b border-dialog-border px-4 py-2.5 flex items-center justify-between select-none">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-brand-primary shrink-0" />
            <span className="font-semibold text-xs tracking-wide">New Comment</span>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded text-dialog-text-muted hover:text-dialog-text hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-4 space-y-3.5 text-xs">
          {selectedText && (
            <div className="p-2.5 bg-amber-50 border border-amber-200 rounded text-amber-900">
              <span className="text-[10px] uppercase font-bold text-amber-700 block mb-0.5">
                Commenting on Selection:
              </span>
              <p className="italic line-clamp-2 text-slate-700 font-serif">"{selectedText}"</p>
            </div>
          )}

          <div>
            <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Author Name:</label>
            <div className="flex items-center gap-1.5 border border-slate-300 dark:border-slate-600 rounded px-2.5 py-1.5 bg-slate-50 dark:bg-slate-800">
              <User className="w-3.5 h-3.5 text-slate-400" />
              <input
                type="text"
                data-testid="comment-modal-author-input"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                className="w-full bg-transparent outline-none text-slate-700 dark:text-slate-100"
                placeholder="Your name"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Comment:</label>
            <textarea
              data-testid="comment-modal-text-input"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Type your feedback, note, or review question..."
              rows={4}
              className="w-full p-2.5 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 rounded outline-none focus:border-[#185ABD] focus:ring-1 focus:ring-[#185ABD] resize-none"
              autoFocus
            />
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              data-testid="comment-modal-submit-btn"
              disabled={!commentText.trim()}
              className="px-4 py-1.5 font-semibold bg-[#185ABD] dark:bg-[#2B2B2B] text-white dark:border-b dark:border-[#383838] hover:bg-[#104A9B] disabled:opacity-40 text-white rounded shadow-sm flex items-center gap-1.5 transition"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Post Comment</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
