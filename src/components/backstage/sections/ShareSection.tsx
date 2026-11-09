import React from 'react';
import { Share2, Copy, Mail, ExternalLink, Send } from 'lucide-react';
import { useDocumentStore } from '../../../store/documentStore';

interface ShareSectionProps {
  onShowToast: (msg: string) => void;
}

export const ShareSection: React.FC<ShareSectionProps> = ({ onShowToast }) => {
  const { metadata, content } = useDocumentStore();

  return (
    <div className="max-w-4xl space-y-6">
      <h1 className="text-2xl font-bold text-surface-text border-b border-surface-border pb-3">Share</h1>
      <p className="text-xs text-surface-text-muted">Share your document with colleagues or export for collaboration:</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Copy Document Link */}
        <div className="p-5 bg-backstage-card-bg border border-backstage-border rounded-xl space-y-3">
          <div className="w-8 h-8 rounded-lg bg-brand-primary/10 text-brand-primary flex items-center justify-center">
            <Share2 className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-surface-text">Share with Anyone</h3>
            <p className="text-xs text-surface-text-muted mt-0.5">
              Copy a direct access link to this document editor with all formatting preserved.
            </p>
          </div>
          <button
            onClick={() => {
              navigator.clipboard.writeText(window.location.href);
              onShowToast('Direct document link copied to clipboard!');
            }}
            className="bg-brand-primary hover:bg-brand-primary-hover text-white px-4 py-2 rounded text-xs font-semibold transition cursor-pointer flex items-center gap-1.5"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>Copy Web Link</span>
          </button>
        </div>

        {/* Copy Rich Text HTML */}
        <div className="p-5 bg-backstage-card-bg border border-backstage-border rounded-xl space-y-3">
          <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center">
            <Copy className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-surface-text">Copy Formatted Text</h3>
            <p className="text-xs text-surface-text-muted mt-0.5">
              Copy rich HTML text to paste directly into Outlook, Gmail, Word, or Slack.
            </p>
          </div>
          <button
            onClick={() => {
              navigator.clipboard.writeText(content);
              onShowToast('Formatted document HTML copied to clipboard!');
            }}
            className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded text-xs font-semibold transition cursor-pointer flex items-center gap-1.5"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>Copy Formatted HTML</span>
          </button>
        </div>

        {/* Email as Attachment */}
        <div className="p-5 bg-backstage-card-bg border border-backstage-border rounded-xl space-y-3">
          <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
            <Mail className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-surface-text">Email Document</h3>
            <p className="text-xs text-surface-text-muted mt-0.5">
              Open your email client with document title and preview pre-populated.
            </p>
          </div>
          <button
            onClick={() => {
              const subject = encodeURIComponent(`Document: ${metadata.title}`);
              const body = encodeURIComponent(`Please review the document: ${metadata.title}\n\n${content.replace(/<[^>]*>?/gm, ' ').slice(0, 300)}...`);
              window.location.href = `mailto:?subject=${subject}&body=${body}`;
            }}
            className="bg-dialog-btn-secondary-bg hover:bg-dialog-btn-secondary-hover text-dialog-btn-secondary-text border border-dialog-btn-secondary-border px-4 py-2 rounded text-xs font-semibold transition cursor-pointer flex items-center gap-1.5"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Send via Email</span>
          </button>
        </div>

        {/* Native Web Share */}
        <div className="p-5 bg-backstage-card-bg border border-backstage-border rounded-xl space-y-3">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <ExternalLink className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-surface-text">System Share Menu</h3>
            <p className="text-xs text-surface-text-muted mt-0.5">
              Use Windows or browser native sharing target sheet.
            </p>
          </div>
          <button
            onClick={() => {
              if (navigator.share) {
                navigator.share({
                  title: metadata.title,
                  text: `Review ${metadata.title} on DocuWord Pro`,
                  url: window.location.href,
                }).catch(() => {});
              } else {
                navigator.clipboard.writeText(window.location.href);
                onShowToast('Link copied to clipboard (system share unavailable)');
              }
            }}
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded text-xs font-semibold transition cursor-pointer flex items-center gap-1.5"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Share Sheet...</span>
          </button>
        </div>
      </div>
    </div>
  );
};
