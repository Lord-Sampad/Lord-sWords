import React, { useEffect, useMemo, useRef, useState } from 'react';
import { X, PenTool, FileSignature, Eraser, Check, RotateCcw } from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';
import { TauriDocxService } from '../../services/tauriDocxService';
import { renderSignatureLineSvg, SignatureLineConfig } from '../../lib/signatureLine';

interface SignatureLineDialogProps {
  onInsertSignatureLine: (config: SignatureLineConfig) => void;
  onUpdateSignatureLine: (id: string, config: SignatureLineConfig) => void;
}

const INK_COLORS = [
  { id: 'navy', label: 'Navy Blue', color: '#1E3A8A' },
  { id: 'black', label: 'Ink Black', color: '#0F172A' },
  { id: 'emerald', label: 'Forest Ink', color: '#047857' },
  { id: 'crimson', label: 'Burgundy', color: '#881337' },
];

export const SignatureLineDialog: React.FC<SignatureLineDialogProps> = ({
  onInsertSignatureLine,
  onUpdateSignatureLine,
}) => {
  const isOpen = useDocumentStore((s) => s.isSignatureLineDialogOpen);
  const mode = useDocumentStore((s) => s.signatureLineMode);
  const targetId = useDocumentStore((s) => s.signatureLineTargetId);
  const setOpen = useDocumentStore((s) => s.setSignatureLineDialogOpen);

  const [activeTab, setActiveTab] = useState<'setup' | 'sign'>('setup');
  const [signMethod, setSignMethod] = useState<'type' | 'draw'>('type');

  // Setup Fields
  const [suggestedSigner, setSuggestedSigner] = useState('John Doe');
  const [suggestedSignerTitle, setSuggestedSignerTitle] = useState('Authorized Signatory');
  const [suggestedSignerEmail, setSuggestedSignerEmail] = useState('');
  const [instructions, setInstructions] = useState(
    'Before signing this document, verify that the content you are signing is correct.'
  );
  const [allowComments, setAllowComments] = useState(true);
  const [showSignDate, setShowSignDate] = useState(true);

  // Sign Fields
  const [typedSignature, setTypedSignature] = useState('John Doe');
  const [signerComment, setSignerComment] = useState('');
  const [inkColor, setInkColor] = useState('#1E3A8A');
  const [drawnPaths, setDrawnPaths] = useState<string[]>([]);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const currentPointsRef = useRef<{ x: number; y: number }[]>([]);

  // Load existing target illustration data when opening
  useEffect(() => {
    if (!isOpen) return;
    setActiveTab(mode === 'sign' ? 'sign' : 'setup');

    if (targetId) {
      const ill = TauriDocxService.getEngine().getIllustration(targetId);
      const data = ill?.data as SignatureLineConfig | undefined;
      if (data && data.kind === 'signature_line') {
        setSuggestedSigner(data.suggestedSigner || 'Signer Name');
        setSuggestedSignerTitle(data.suggestedSignerTitle || '');
        setSuggestedSignerEmail(data.suggestedSignerEmail || '');
        setInstructions(data.instructions || '');
        setAllowComments(data.allowComments ?? true);
        setShowSignDate(data.showSignDate ?? true);
        setTypedSignature(data.signedBy || data.suggestedSigner || '');
        setSignerComment(data.signerComment || '');
        setInkColor(data.signatureInkColor || '#1E3A8A');
        setDrawnPaths(Array.isArray(data.signaturePaths) ? data.signaturePaths : []);
        setSignMethod(data.signaturePaths && data.signaturePaths.length > 0 ? 'draw' : 'type');
        return;
      }
    }

    // Fresh defaults
    setSuggestedSigner('John Doe');
    setSuggestedSignerTitle('Authorized Signatory');
    setSuggestedSignerEmail('');
    setInstructions('Before signing this document, verify that the content you are signing is correct.');
    setAllowComments(true);
    setShowSignDate(true);
    setTypedSignature('John Doe');
    setSignerComment('');
    setInkColor('#1E3A8A');
    setDrawnPaths([]);
    setSignMethod('type');
  }, [isOpen, mode, targetId]);

  // Redraw ink canvas whenever paths or inkColor changes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = inkColor;
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (const d of drawnPaths) {
      const p2d = new Path2D(d);
      ctx.stroke(p2d);
    }
  }, [drawnPaths, inkColor, signMethod, activeTab, isOpen]);

  const previewConfig: SignatureLineConfig = useMemo(() => {
    const isSignedPreview =
      activeTab === 'sign' &&
      ((signMethod === 'type' && typedSignature.trim().length > 0) ||
        (signMethod === 'draw' && drawnPaths.length > 0));

    return {
      kind: 'signature_line',
      suggestedSigner: suggestedSigner || 'Signer Name',
      suggestedSignerTitle,
      suggestedSignerEmail,
      instructions,
      allowComments,
      showSignDate,
      isSigned: isSignedPreview,
      signedBy: signMethod === 'type' ? typedSignature : suggestedSigner,
      signedAt: new Date().toLocaleDateString(),
      signerComment: allowComments ? signerComment : '',
      signaturePaths: signMethod === 'draw' ? drawnPaths : [],
      signatureInkColor: inkColor,
    };
  }, [
    activeTab,
    signMethod,
    typedSignature,
    drawnPaths,
    suggestedSigner,
    suggestedSignerTitle,
    suggestedSignerEmail,
    instructions,
    allowComments,
    showSignDate,
    signerComment,
    inkColor,
  ]);

  const previewSvg = useMemo(() => renderSignatureLineSvg(previewConfig, 340, 136), [previewConfig]);

  if (!isOpen) return null;

  const getPoint = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const scaleX = e.currentTarget.width / rect.width;
    const scaleY = e.currentTarget.height / rect.height;
    return {
      x: Math.round((e.clientX - rect.left) * scaleX * 10) / 10,
      y: Math.round((e.clientY - rect.top) * scaleY * 10) / 10,
    };
  };

  const handlePointerDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    drawingRef.current = true;
    const pt = getPoint(e);
    currentPointsRef.current = [pt];
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) {
      ctx.strokeStyle = inkColor;
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(pt.x, pt.y);
    }
  };

  const handlePointerMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const pt = getPoint(e);
    currentPointsRef.current.push(pt);
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) {
      ctx.lineTo(pt.x, pt.y);
      ctx.stroke();
    }
  };

  const handlePointerUp = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    const pts = currentPointsRef.current;
    if (pts.length > 0) {
      const d =
        pts.length === 1
          ? `M ${pts[0].x} ${pts[0].y} L ${pts[0].x + 0.5} ${pts[0].y + 0.5}`
          : pts.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
      setDrawnPaths((prev) => [...prev, d]);
    }
    currentPointsRef.current = [];
  };

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    const payload: SignatureLineConfig = {
      ...previewConfig,
      isSigned:
        activeTab === 'sign' &&
        ((signMethod === 'type' && typedSignature.trim().length > 0) ||
          (signMethod === 'draw' && drawnPaths.length > 0)),
    };

    if (targetId) {
      onUpdateSignatureLine(targetId, payload);
    } else {
      onInsertSignatureLine(payload);
    }
    setOpen(false);
  };

  const handleClearSignature = () => {
    setDrawnPaths([]);
    setTypedSignature('');
    if (targetId) {
      onUpdateSignatureLine(targetId, {
        ...previewConfig,
        isSigned: false,
        signedBy: '',
        signaturePaths: [],
        signerComment: '',
      });
      setOpen(false);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black/45 backdrop-blur-2xs flex items-center justify-center z-50 p-4 animate-in fade-in duration-100 select-none"
      onClick={() => setOpen(false)}
    >
      <div
        className="bg-surface-primary rounded-xl shadow-2xl border border-surface-border w-full max-w-lg overflow-hidden text-surface-text animate-in zoom-in-95 duration-150 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-surface-border bg-surface-secondary flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-950/60 text-brand-primary flex items-center justify-center">
              <FileSignature className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-surface-text">
                {targetId ? 'Signature Line & Signing' : 'Signature Setup'}
              </h2>
              <p className="text-[11px] text-surface-text-muted">
                Configure an OpenXML signature line or apply your digital signature
              </p>
            </div>
          </div>
          <button
            onClick={() => setOpen(false)}
            className="p-1.5 rounded-md hover:bg-surface-hover text-surface-text-muted hover:text-surface-text transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Switcher Tabs */}
        <div className="px-5 pt-3 border-b border-surface-border bg-surface-secondary/40 flex gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('setup')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-t-md border-b-2 transition cursor-pointer ${
              activeTab === 'setup'
                ? 'border-[#185ABD] text-[#185ABD] dark:text-blue-400 bg-surface-primary'
                : 'border-transparent text-surface-text-muted hover:text-surface-text'
            }`}
          >
            1. Signature Setup
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('sign')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-t-md border-b-2 transition cursor-pointer ${
              activeTab === 'sign'
                ? 'border-[#185ABD] text-[#185ABD] dark:text-blue-400 bg-surface-primary'
                : 'border-transparent text-surface-text-muted hover:text-surface-text'
            }`}
          >
            2. Sign Document
          </button>
        </div>

        <form onSubmit={handleConfirm} className="p-5 text-xs space-y-4 max-h-[75vh] overflow-y-auto">
          {activeTab === 'setup' ? (
            <div className="space-y-3">
              <div>
                <label className="text-[11px] font-medium text-surface-text block mb-1">
                  Suggested signer (for example, John Doe):
                </label>
                <input
                  type="text"
                  required
                  value={suggestedSigner}
                  onChange={(e) => setSuggestedSigner(e.target.value)}
                  className="w-full bg-surface-primary border border-surface-border rounded-md px-3 py-1.5 text-xs outline-none focus:border-brand-primary"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-medium text-surface-text block mb-1">
                    Suggested signer&apos;s title:
                  </label>
                  <input
                    type="text"
                    value={suggestedSignerTitle}
                    onChange={(e) => setSuggestedSignerTitle(e.target.value)}
                    placeholder="e.g., Manager"
                    className="w-full bg-surface-primary border border-surface-border rounded-md px-3 py-1.5 text-xs outline-none focus:border-brand-primary"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-medium text-surface-text block mb-1">
                    Suggested signer&apos;s e-mail:
                  </label>
                  <input
                    type="email"
                    value={suggestedSignerEmail}
                    onChange={(e) => setSuggestedSignerEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full bg-surface-primary border border-surface-border rounded-md px-3 py-1.5 text-xs outline-none focus:border-brand-primary"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-medium text-surface-text block mb-1">
                  Instructions to the signer:
                </label>
                <textarea
                  rows={2}
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  className="w-full bg-surface-primary border border-surface-border rounded-md px-3 py-1.5 text-xs outline-none focus:border-brand-primary resize-none"
                />
              </div>

              <div className="space-y-1.5 pt-1">
                <label className="flex items-center gap-2 cursor-pointer text-[11px]">
                  <input
                    type="checkbox"
                    checked={allowComments}
                    onChange={(e) => setAllowComments(e.target.checked)}
                    className="accent-[#185ABD] rounded"
                  />
                  <span>Allow the signer to add comments in the Sign dialog</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-[11px]">
                  <input
                    type="checkbox"
                    checked={showSignDate}
                    onChange={(e) => setShowSignDate(e.target.checked)}
                    className="accent-[#185ABD] rounded"
                  />
                  <span>Show sign date in signature line</span>
                </label>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {instructions && (
                <div className="p-2.5 rounded-md bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800/60 text-[11px] text-surface-text">
                  <span className="font-semibold block mb-0.5 text-[#185ABD] dark:text-blue-400">
                    Instructions:
                  </span>
                  {instructions}
                </div>
              )}

              {/* Choose Typed vs Hand-drawn Ink Signature */}
              <div className="flex items-center justify-between">
                <div className="inline-flex rounded-md border border-surface-border overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setSignMethod('type')}
                    className={`px-3 py-1 text-[11px] font-medium cursor-pointer transition ${
                      signMethod === 'type'
                        ? 'bg-[#185ABD] text-white'
                        : 'bg-surface-secondary text-surface-text hover:bg-surface-hover'
                    }`}
                  >
                    Type Signature
                  </button>
                  <button
                    type="button"
                    onClick={() => setSignMethod('draw')}
                    className={`px-3 py-1 text-[11px] font-medium cursor-pointer transition flex items-center gap-1 ${
                      signMethod === 'draw'
                        ? 'bg-[#185ABD] text-white'
                        : 'bg-surface-secondary text-surface-text hover:bg-surface-hover'
                    }`}
                  >
                    <PenTool className="w-3 h-3" />
                    Draw Ink
                  </button>
                </div>

                {/* Ink color dots */}
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-surface-text-muted">Ink:</span>
                  {INK_COLORS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setInkColor(c.color)}
                      title={c.label}
                      className={`w-4 h-4 rounded-full border cursor-pointer transition ${
                        inkColor === c.color ? 'ring-2 ring-offset-1 ring-[#185ABD] scale-110' : 'border-slate-300'
                      }`}
                      style={{ backgroundColor: c.color }}
                    />
                  ))}
                </div>
              </div>

              {signMethod === 'type' ? (
                <div>
                  <label className="text-[11px] font-medium text-surface-text block mb-1">
                    Type your signature:
                  </label>
                  <input
                    type="text"
                    value={typedSignature}
                    onChange={(e) => setTypedSignature(e.target.value)}
                    placeholder="Type full name..."
                    style={{ fontFamily: "Georgia, 'Brush Script MT', cursive", color: inkColor }}
                    className="w-full bg-white dark:bg-slate-900 border border-surface-border rounded-md px-3 py-2 text-lg italic outline-none focus:border-brand-primary"
                  />
                </div>
              ) : (
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[11px] font-medium text-surface-text">
                      Draw your signature inside the pad:
                    </label>
                    <button
                      type="button"
                      onClick={() => setDrawnPaths([])}
                      className="text-[11px] text-surface-text-muted hover:text-rose-600 flex items-center gap-1 cursor-pointer"
                    >
                      <Eraser className="w-3 h-3" />
                      Clear Ink
                    </button>
                  </div>
                  <div className="rounded-md border border-dashed border-slate-400 dark:border-slate-600 bg-white overflow-hidden">
                    <canvas
                      ref={canvasRef}
                      width={300}
                      height={70}
                      onMouseDown={handlePointerDown}
                      onMouseMove={handlePointerMove}
                      onMouseUp={handlePointerUp}
                      onMouseLeave={handlePointerUp}
                      className="w-full h-[88px] cursor-crosshair block"
                    />
                  </div>
                </div>
              )}

              {allowComments && (
                <div>
                  <label className="text-[11px] font-medium text-surface-text block mb-1">
                    Purpose for signing / comments (optional):
                  </label>
                  <input
                    type="text"
                    value={signerComment}
                    onChange={(e) => setSignerComment(e.target.value)}
                    placeholder="e.g., Approved for release"
                    className="w-full bg-surface-primary border border-surface-border rounded-md px-3 py-1.5 text-xs outline-none focus:border-brand-primary"
                  />
                </div>
              )}
            </div>
          )}

          {/* Live Vector Preview */}
          <div>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-surface-text-muted block mb-1.5">
              Preview
            </span>
            <div
              className="flex items-center justify-center p-2.5 rounded-lg bg-slate-100 dark:bg-slate-900/60 border border-surface-border"
              dangerouslySetInnerHTML={{ __html: previewSvg }}
            />
          </div>

          {/* Actions */}
          <div className="pt-2 flex items-center justify-between gap-2 border-t border-surface-border">
            <div>
              {targetId && (
                <button
                  type="button"
                  onClick={handleClearSignature}
                  className="px-2.5 py-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-md text-xs font-medium flex items-center gap-1 cursor-pointer transition"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Clear Signature</span>
                </button>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="px-3.5 py-1.5 border border-surface-border hover:bg-surface-hover rounded-md text-xs cursor-pointer transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 bg-[#185ABD] hover:bg-[#104A9E] text-white rounded-md text-xs font-semibold cursor-pointer transition flex items-center gap-1.5 shadow-xs"
              >
                <Check className="w-3.5 h-3.5" />
                <span>
                  {activeTab === 'sign'
                    ? targetId
                      ? 'Apply Signature'
                      : 'Insert Signed Line'
                    : targetId
                    ? 'Save Changes'
                    : 'OK'}
                </span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
