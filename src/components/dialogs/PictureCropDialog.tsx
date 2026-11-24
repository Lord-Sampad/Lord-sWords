import React, { useState } from 'react';
import { Crop, X, Check, RotateCcw, Maximize2 } from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';
import { TauriDocxService } from '../../services/tauriDocxService';

export interface PictureCropDialogProps {
  onApplyCrop: (type: string, value?: any) => void;
}

export const PictureCropDialog: React.FC<PictureCropDialogProps> = React.memo(({ onApplyCrop }) => {
  const isCropDialogOpen = useDocumentStore((state) => state.isCropDialogOpen);
  const setCropDialogOpen = useDocumentStore((state) => state.setCropDialogOpen);
  const activePictureSrc = useDocumentStore((state) => state.activePictureSrc);
  const engineImgSrc = TauriDocxService.getEngine().getImage()?.src;
  const resolvedPictureSrc = activePictureSrc || engineImgSrc || null;

  const [topInset, setTopInset] = useState(0);
  const [bottomInset, setBottomInset] = useState(0);
  const [leftInset, setLeftInset] = useState(0);
  const [rightInset, setRightInset] = useState(0);
  const [selectedRatio, setSelectedRatio] = useState<string | null>(null);
  const [selectedShape, setSelectedShape] = useState<string | null>(null);

  React.useEffect(() => {
    if (isCropDialogOpen) {
      setTopInset(0);
      setBottomInset(0);
      setLeftInset(0);
      setRightInset(0);
      setSelectedRatio(null);
      setSelectedShape(null);
    }
  }, [isCropDialogOpen]);

  if (!isCropDialogOpen) return null;

  const handleClose = () => {
    setCropDialogOpen(false);
  };

  const handleApply = () => {
    if (selectedShape) {
      onApplyCrop(selectedShape);
    } else if (selectedRatio) {
      onApplyCrop(selectedRatio);
    } else if (topInset > 0 || bottomInset > 0 || leftInset > 0 || rightInset > 0) {
      onApplyCrop('inset', {
        top: topInset,
        bottom: bottomInset,
        left: leftInset,
        right: rightInset,
      });
    }
    setCropDialogOpen(false);
  };

  const handleReset = () => {
    setTopInset(0);
    setBottomInset(0);
    setLeftInset(0);
    setRightInset(0);
    setSelectedRatio(null);
    setSelectedShape(null);
    onApplyCrop('reset');
  };

  const getPreviewClipStyle = (): React.CSSProperties => {
    if (selectedShape === 'shape_circle') {
      return { borderRadius: '50%', aspectRatio: '1/1', objectFit: 'cover' };
    }
    if (selectedShape === 'shape_rounded') {
      return { borderRadius: '24px', clipPath: 'inset(0 round 24px)' };
    }
    if (selectedShape === 'shape_diamond') {
      return { clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)' };
    }
    if (selectedShape === 'shape_hexagon') {
      return { clipPath: 'polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)' };
    }
    if (selectedRatio === 'ratio_1_1') {
      return { aspectRatio: '1/1', objectFit: 'cover' };
    }
    if (selectedRatio === 'ratio_4_3') {
      return { aspectRatio: '4/3', objectFit: 'cover' };
    }
    if (selectedRatio === 'ratio_16_9') {
      return { aspectRatio: '16/9', objectFit: 'cover' };
    }
    if (selectedRatio === 'ratio_3_2') {
      return { aspectRatio: '3/2', objectFit: 'cover' };
    }
    if (selectedRatio === 'ratio_2_3') {
      return { aspectRatio: '2/3', objectFit: 'cover' };
    }
    return {
      clipPath: `inset(${topInset}% ${rightInset}% ${bottomInset}% ${leftInset}%)`,
    };
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in duration-150"
      onClick={handleClose}
    >
      <div
        className="bg-white dark:bg-[#1E1E1E] text-slate-800 dark:text-slate-100 rounded-xl shadow-2xl border border-slate-300 dark:border-[#383838] w-full max-w-lg overflow-hidden flex flex-col text-slate-800 text-xs"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-dialog-border bg-dialog-header-bg text-dialog-header-text select-none">
          <div className="flex items-center gap-2">
            <Crop className="w-4 h-4 text-brand-primary shrink-0" />
            <div>
              <h3 className="font-semibold text-xs tracking-wide text-dialog-header-text">Crop Picture</h3>
              <p className="text-[10.5px] text-dialog-text-muted">Fine-tune insets or pick standard aspect ratios</p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="w-7 h-7 flex items-center justify-center rounded text-dialog-text-muted hover:text-dialog-text hover:bg-black/5 dark:hover:bg-white/10 transition cursor-pointer"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 space-y-4">
          {/* Live Preview Box with Real Selected Image */}
          <div className="flex flex-col items-center justify-center bg-slate-100/80 rounded-lg p-3 border border-slate-200 min-h-[180px] max-h-[260px] relative overflow-hidden">
            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-2 block self-start">
              Live Preview
            </span>
            <div className="flex items-center justify-center w-full h-full max-h-[200px] overflow-hidden">
              {resolvedPictureSrc ? (
                <img
                  src={resolvedPictureSrc}
                  alt="Picture Preview"
                  className="max-h-[190px] max-w-[280px] object-contain shadow-md transition-all duration-150"
                  style={getPreviewClipStyle()}
                />
              ) : (
                <div
                  className="w-48 h-32 bg-gradient-to-tr from-sky-400 via-indigo-500 to-rose-400 rounded shadow-md transition-all duration-150 flex items-center justify-center text-white text-[11px] font-semibold"
                  style={getPreviewClipStyle()}
                >
                  Picture Frame
                </div>
              )}
            </div>
          </div>

          {/* Preset Aspect Ratios */}
          <div>
            <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block mb-1.5">
              Aspect Ratio Presets
            </span>
            <div className="grid grid-cols-5 gap-1.5">
              {[
                { id: 'ratio_1_1', label: '1:1 Square' },
                { id: 'ratio_4_3', label: '4:3' },
                { id: 'ratio_16_9', label: '16:9' },
                { id: 'ratio_3_2', label: '3:2' },
                { id: 'ratio_2_3', label: '2:3' },
              ].map((r) => (
                <button
                  key={r.id}
                  onClick={() => {
                    setSelectedRatio(selectedRatio === r.id ? null : r.id);
                    setSelectedShape(null);
                  }}
                  className={`py-1.5 px-2 rounded-md text-[11px] font-medium border text-center transition cursor-pointer flex items-center justify-center gap-1 ${
                    selectedRatio === r.id
                      ? 'bg-[#185ABD] text-white border-[#185ABD] shadow-2xs font-semibold'
                      : 'border-slate-200 hover:border-blue-300 hover:bg-blue-50 text-slate-700'
                  }`}
                >
                  {selectedRatio === r.id && <Check className="w-3 h-3 text-white" />}
                  <span>{r.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Crop to Shape */}
          <div>
            <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block mb-1.5">
              Crop to Shape
            </span>
            <div className="grid grid-cols-4 gap-1.5">
              {[
                { id: 'shape_circle', label: 'Circle' },
                { id: 'shape_rounded', label: 'Rounded' },
                { id: 'shape_diamond', label: 'Diamond' },
                { id: 'shape_hexagon', label: 'Hexagon' },
              ].map((s) => (
                <button
                  key={s.id}
                  onClick={() => {
                    setSelectedShape(selectedShape === s.id ? null : s.id);
                    setSelectedRatio(null);
                  }}
                  className={`py-1.5 px-2 rounded-md text-[11px] font-medium border text-center transition cursor-pointer flex items-center justify-center gap-1 ${
                    selectedShape === s.id
                      ? 'bg-[#185ABD] text-white border-[#185ABD] shadow-2xs font-semibold'
                      : 'border-slate-200 hover:border-blue-300 hover:bg-blue-50 text-slate-700'
                  }`}
                >
                  {selectedShape === s.id && <Check className="w-3 h-3 text-white" />}
                  <span>{s.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Inset Sliders (Only if not using shape or aspect ratio) */}
          {!selectedRatio && !selectedShape && (
            <div className="space-y-2.5 pt-1 border-t border-slate-100">
              <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block">
                Custom Inset Margins (% trimmed)
              </span>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="flex justify-between text-[11px] text-slate-600 mb-0.5">
                    <span>Top:</span>
                    <span className="font-mono">{topInset}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="45"
                    value={topInset}
                    onChange={(e) => setTopInset(parseInt(e.target.value, 10))}
                    className="w-full accent-[#185ABD]"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-[11px] text-slate-600 mb-0.5">
                    <span>Bottom:</span>
                    <span className="font-mono">{bottomInset}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="45"
                    value={bottomInset}
                    onChange={(e) => setBottomInset(parseInt(e.target.value, 10))}
                    className="w-full accent-[#185ABD]"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-[11px] text-slate-600 mb-0.5">
                    <span>Left:</span>
                    <span className="font-mono">{leftInset}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="45"
                    value={leftInset}
                    onChange={(e) => setLeftInset(parseInt(e.target.value, 10))}
                    className="w-full accent-[#185ABD]"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-[11px] text-slate-600 mb-0.5">
                    <span>Right:</span>
                    <span className="font-mono">{rightInset}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="45"
                    value={rightInset}
                    onChange={(e) => setRightInset(parseInt(e.target.value, 10))}
                    className="w-full accent-[#185ABD]"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-4 py-3 bg-slate-50 border-t border-slate-200 dark:bg-[#252526] dark:border-slate-700">
          <button
            onClick={handleReset}
            className="flex items-center gap-1.5 px-3 py-1.5 text-slate-600 hover:text-slate-800 hover:bg-slate-200 rounded transition font-medium cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Crop</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={handleClose}
              className="px-3 py-1.5 text-slate-600 hover:bg-slate-200 rounded transition font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={handleApply}
              className="flex items-center gap-1.5 px-4 py-1.5 bg-[#185ABD] dark:bg-[#2B2B2B] text-white dark:border-b dark:border-[#383838] hover:bg-blue-700 text-white rounded font-semibold transition shadow-xs cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Apply Crop</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
});

PictureCropDialog.displayName = 'PictureCropDialog';
