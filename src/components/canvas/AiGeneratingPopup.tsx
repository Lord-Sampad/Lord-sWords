import React, { useState, useEffect } from 'react';
import { Loader2, Sparkles, X, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { useCopilotStore } from '../../store/copilotStore';

export interface AiGeneratingPopupProps {
  onCancel?: () => void;
}

export const AiGeneratingPopup: React.FC<AiGeneratingPopupProps> = ({ onCancel }) => {
  const { isLoading, generatingMessage, stopGenerating } = useCopilotStore();
  const [popupState, setPopupState] = useState<'idle' | 'generating' | 'done'>('idle');
  const [displayMessage, setDisplayMessage] = useState('Generating...');

  // Track loading state changes
  useEffect(() => {
    if (isLoading) {
      setDisplayMessage(generatingMessage || 'Generating...');
      setPopupState('generating');
    } else {
      // Transition from generating to done
      setPopupState((prev) => (prev === 'generating' ? 'done' : prev));
    }
  }, [isLoading, generatingMessage]);

  // When in 'done' state, automatically slide up and hide after 1200ms
  useEffect(() => {
    if (popupState === 'done') {
      const timer = setTimeout(() => {
        setPopupState('idle');
      }, 1200);
      return () => clearTimeout(timer);
    }
  }, [popupState]);

  const handleDismiss = () => {
    setPopupState('idle');
  };

  const handleStop = () => {
    setPopupState('idle');
    if (onCancel) {
      onCancel();
    } else {
      stopGenerating();
    }
  };

  const isVisible = popupState !== 'idle';
  const isDone = popupState === 'done';

  return (
    <div
      role="status"
      aria-live="polite"
      className={`absolute top-2 left-1/2 -translate-x-1/2 z-50 select-none no-print transition-all duration-300 ease-out transform ${
        isVisible
          ? 'translate-y-0 opacity-100 scale-100 shadow-2xl pointer-events-auto'
          : '-translate-y-16 opacity-0 scale-95 pointer-events-none'
      }`}
    >
      <div
        className={`bg-white/95 dark:bg-[#1e1e1e]/95 backdrop-blur-md rounded-2xl px-4 py-2.5 flex items-center gap-3.5 border transition-colors duration-300 shadow-xl ring-1 ${
          isDone
            ? 'border-emerald-300 dark:border-emerald-700/80 ring-emerald-500/10'
            : 'border-slate-200/90 dark:border-slate-700/80 ring-black/5 dark:ring-white/10'
        } text-slate-800 dark:text-slate-100`}
      >
        {/* Animated Icon Indicator */}
        <div className="relative flex items-center justify-center shrink-0">
          {isDone ? (
            <div className="w-7 h-7 rounded-xl bg-emerald-100 dark:bg-emerald-950/40 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shadow-2xs animate-in zoom-in-75 duration-200">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            </div>
          ) : (
            <div className="w-7 h-7 rounded-xl bg-brand-primary/10 dark:bg-brand-primary/20 flex items-center justify-center text-brand-primary shadow-2xs">
              <Loader2 className="w-4 h-4 animate-spin text-brand-primary" />
            </div>
          )}
        </div>

        {/* Text Message Content */}
        <div className="flex flex-col min-w-0 pr-1">
          <div className="flex items-center gap-1.5 leading-tight">
            {isDone ? (
              <span className="font-semibold text-xs tracking-wide text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
                <span>Done!</span>
              </span>
            ) : (
              <>
                <span className="font-semibold text-xs tracking-wide text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
                  <span>{displayMessage}</span>
                </span>
                <span className="inline-flex text-brand-primary text-xs font-bold font-mono">
                  <span className="animate-bounce" style={{ animationDelay: '0ms' }}>.</span>
                  <span className="animate-bounce" style={{ animationDelay: '150ms' }}>.</span>
                  <span className="animate-bounce" style={{ animationDelay: '300ms' }}>.</span>
                </span>
              </>
            )}
          </div>
          <div className="flex items-center gap-1 mt-0.5 text-[10.5px] text-slate-500 dark:text-slate-400">
            {isDone ? (
              <span className="text-emerald-600/80 dark:text-emerald-400/80">Completed successfully</span>
            ) : (
              <>
                <ShieldAlert className="w-3 h-3 text-amber-500 shrink-0" />
                <span>Editing is temporarily disabled</span>
              </>
            )}
          </div>
        </div>

        {/* Quick Stop / Dismiss Action */}
        <button
          type="button"
          onClick={isDone ? handleDismiss : handleStop}
          className="ml-1 p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition cursor-pointer shrink-0"
          title={isDone ? 'Dismiss' : 'Stop generation and unlock editing'}
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
