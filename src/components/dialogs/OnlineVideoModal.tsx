import React, { useState } from 'react';
import { X, Video, Globe, Play, Check, AlertCircle } from 'lucide-react';

interface OnlineVideoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInsert: (videoHtml: string) => void;
}

export const OnlineVideoModal: React.FC<OnlineVideoModalProps> = ({ isOpen, onClose, onInsert }) => {
  const [videoUrl, setVideoUrl] = useState('');
  const [title, setTitle] = useState('');
  const [alignment, setAlignment] = useState<'center' | 'left' | 'right'>('center');
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '4:3'>('16:9');

  if (!isOpen) return null;

  // Extract embeddable iframe src or video tag
  const parseVideoUrl = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return null;

    // YouTube
    const ytMatch = trimmed.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/);
    if (ytMatch) {
      return {
        type: 'youtube',
        embedUrl: `https://www.youtube-nocookie.com/embed/${ytMatch[1]}`,
        previewUrl: `https://img.youtube.com/vi/${ytMatch[1]}/hqdefault.jpg`,
      };
    }

    // Vimeo
    const vimeoMatch = trimmed.match(/vimeo\.com\/(?:channels\/(?:\w+\/)?|groups\/[^\/]*\/videos\/|album\/(?:\d+\/)?video\/|video\/|)(\d+)/);
    if (vimeoMatch) {
      return {
        type: 'vimeo',
        embedUrl: `https://player.vimeo.com/video/${vimeoMatch[1]}`,
        previewUrl: null,
      };
    }

    // Direct MP4
    if (trimmed.endsWith('.mp4') || trimmed.endsWith('.webm')) {
      return {
        type: 'direct',
        embedUrl: trimmed,
        previewUrl: null,
      };
    }

    // General fallback iframe
    if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
      return {
        type: 'generic',
        embedUrl: trimmed,
        previewUrl: null,
      };
    }

    return null;
  };

  const parsed = parseVideoUrl(videoUrl);

  const handleInsert = () => {
    if (!parsed) return;

    let contentHtml = '';
    const alignStyle = alignment === 'center' ? 'margin: 16px auto; text-align: center;' : alignment === 'right' ? 'margin: 16px 0 16px auto; text-align: right;' : 'margin: 16px 0; text-align: left;';

    if (parsed.type === 'direct') {
      contentHtml = `
        <div class="doc-media-video" style="${alignStyle} max-width: 600px;">
          <video controls src="${parsed.embedUrl}" style="width: 100%; border-radius: 6px; box-shadow: 0 4px 14px rgba(0,0,0,0.15);"></video>
          ${title ? `<p style="font-size: 11px; color: #64748B; margin-top: 6px; font-style: italic;">${title}</p>` : ''}
        </div>
        <p></p>
      `;
    } else {
      contentHtml = `
        <div class="doc-media-video" style="${alignStyle} max-width: 640px;">
          <div style="position: relative; padding-bottom: ${aspectRatio === '16:9' ? '56.25%' : '75%'}; height: 0; overflow: hidden; border-radius: 6px; box-shadow: 0 4px 14px rgba(0,0,0,0.15); background: #000;">
            <iframe src="${parsed.embedUrl}" style="position: absolute; top:0; left: 0; width: 100%; height: 100%; border: 0;" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
          </div>
          ${title ? `<p style="font-size: 11px; color: #64748B; margin-top: 6px; font-style: italic;">${title}</p>` : ''}
        </div>
        <p></p>
      `;
    }

    onInsert(contentHtml);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs select-none">
      <div className="bg-white dark:bg-[#1E1E1E] text-slate-800 dark:text-slate-100 rounded-lg shadow-2xl border border-slate-300 dark:border-[#383838] w-full max-w-xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="bg-dialog-header-bg text-dialog-header-text border-b border-dialog-border px-4 py-2.5 flex items-center justify-between select-none">
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-brand-primary shrink-0" />
            <span className="font-semibold text-xs tracking-wide">Insert Online Video</span>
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
        <div className="p-4 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Enter the URL for the online video:
            </label>
            <div className="relative">
              <input
                type="text"
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder="e.g. https://www.youtube.com/watch?v=dQw4w9WgXcQ or Vimeo URL"
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded focus:border-[#185ABD] focus:ring-1 focus:ring-[#185ABD] outline-none"
              />
            </div>
            <p className="text-[11px] text-slate-500 mt-1">
              Supports YouTube, Vimeo, Microsoft Stream, and direct video links (.mp4).
            </p>
          </div>

          {/* Quick Examples */}
          <div className="flex items-center gap-2 text-[11px] text-slate-600">
            <span className="text-slate-400">Sample:</span>
            <button
              onClick={() => {
                setVideoUrl('https://www.youtube.com/watch?v=LXb3EKWsInQ');
                setTitle('4K Nature Timelapse Video');
              }}
              className="text-[#185ABD] hover:underline"
            >
              Nature Documentary (YouTube)
            </button>
          </div>

          {/* Preview Player */}
          {parsed && (
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-md dark:bg-[#252526] dark:border-slate-700">
              <span className="text-[11px] font-semibold text-slate-600 block mb-2 flex items-center gap-1.5">
                <Play className="w-3 h-3 text-[#185ABD]" />
                <span>Live Video Preview</span>
              </span>
              <div className="aspect-video w-full rounded overflow-hidden bg-black shadow-inner">
                <iframe
                  src={parsed.embedUrl}
                  title="Preview"
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                />
              </div>
            </div>
          )}

          {videoUrl && !parsed && (
            <div className="p-2.5 bg-amber-50 border border-amber-200 rounded text-amber-800 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-amber-600" />
              <span>Please enter a valid video link (YouTube, Vimeo, or direct MP4 URL).</span>
            </div>
          )}

          {/* Video Title / Caption */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Caption / Title (Optional):
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Figure 1: Product Demonstration Video"
              className="w-full text-xs px-3 py-1.5 border border-slate-300 rounded focus:border-[#185ABD] outline-none"
            />
          </div>

          {/* Settings: Alignment and Aspect Ratio */}
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-slate-600 font-medium mb-1">Alignment:</label>
              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded">
                {(['left', 'center', 'right'] as const).map((a) => (
                  <button
                    key={a}
                    onClick={() => setAlignment(a)}
                    className={`flex-1 py-1 rounded capitalize text-center text-xs transition flex items-center justify-center gap-1 ${
                      alignment === a ? 'bg-white text-[#185ABD] font-semibold shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {alignment === a && <Check className="w-3 h-3 text-[#185ABD]" />}
                    <span>{a}</span>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-slate-600 font-medium mb-1">Aspect Ratio:</label>
              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded">
                {(['16:9', '4:3'] as const).map((r) => (
                  <button
                    key={r}
                    onClick={() => setAspectRatio(r)}
                    className={`flex-1 py-1 rounded text-center text-xs transition flex items-center justify-center gap-1 ${
                      aspectRatio === r ? 'bg-white text-[#185ABD] font-semibold shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {aspectRatio === r && <Check className="w-3 h-3 text-[#185ABD]" />}
                    <span>{r}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-50 border-t border-slate-200 px-4 py-2.5 flex items-center justify-end gap-2 dark:bg-[#252526] dark:border-slate-700">
          <button
            onClick={onClose}
            className="px-3.5 py-1.5 text-xs text-slate-600 hover:bg-slate-200 rounded transition"
          >
            Cancel
          </button>
          <button
            onClick={handleInsert}
            disabled={!parsed}
            className="px-4 py-1.5 text-xs font-semibold bg-[#185ABD] dark:bg-[#2B2B2B] text-white dark:border-b dark:border-[#383838] hover:bg-[#104A9B] disabled:opacity-40 disabled:hover:bg-[#185ABD] text-white rounded shadow-sm flex items-center gap-1.5 transition"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Insert Video</span>
          </button>
        </div>
      </div>
    </div>
  );
};
