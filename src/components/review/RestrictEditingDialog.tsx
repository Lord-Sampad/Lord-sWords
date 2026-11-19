import React, { useState } from 'react';
import {
  Lock,
  Unlock,
  X,
  Shield,
  ShieldCheck,
  ShieldAlert,
  AlertCircle,
  KeyRound,
  Check,
} from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';

export const RestrictEditingDialog: React.FC = () => {
  const {
    isRestrictEditingDialogOpen,
    setRestrictEditingDialogOpen,
    isDocumentProtected,
    documentProtectionPassword,
    setDocumentProtected,
    showMessageBox,
  } = useDocumentStore();

  const [isReadOnlyChecked, setIsReadOnlyChecked] = useState(true);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [unlockPassword, setUnlockPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  if (!isRestrictEditingDialogOpen) return null;

  const handleStartProtection = (e: React.FormEvent) => {
    e.preventDefault();
    if (password && password !== confirmPassword) {
      setErrorMessage('Passwords do not match. Please re-enter.');
      return;
    }
    setDocumentProtected(true, password);
    setErrorMessage('');
    setPassword('');
    setConfirmPassword('');
    setRestrictEditingDialogOpen(false);
    showMessageBox({
      title: 'Protection Enforced',
      message: 'Document protection is now active. The document cannot be modified until protection is stopped.',
      type: 'info',
    });
  };

  const handleStopProtection = (e: React.FormEvent) => {
    e.preventDefault();
    if (documentProtectionPassword && unlockPassword !== documentProtectionPassword) {
      setErrorMessage('Incorrect password. Cannot unlock document.');
      return;
    }
    setDocumentProtected(false, '');
    setErrorMessage('');
    setUnlockPassword('');
    setRestrictEditingDialogOpen(false);
    showMessageBox({
      title: 'Protection Removed',
      message: 'Document protection has been removed. Full editing permissions restored.',
      type: 'info',
    });
  };

  return (
    <div
      className="fixed inset-0 bg-black/45 backdrop-blur-2xs flex items-center justify-center z-50 p-4 animate-in fade-in duration-100 select-none"
      onClick={() => setRestrictEditingDialogOpen(false)}
    >
      <div
        className="bg-surface-primary rounded-xl shadow-2xl border border-surface-border w-full max-w-md overflow-hidden text-surface-text animate-in zoom-in-95 duration-150 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-surface-border bg-surface-secondary flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
              isDocumentProtected
                ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
                : 'bg-blue-100 dark:bg-blue-950/60 text-brand-primary'
            }`}>
              {isDocumentProtected ? <Lock className="w-5 h-5" /> : <Shield className="w-5 h-5" />}
            </div>
            <div>
              <h2 className="text-sm font-semibold text-surface-text">Restrict Editing</h2>
              <p className="text-[11px] text-surface-text-muted">
                Control the types of changes that can be made to this document
              </p>
            </div>
          </div>
          <button
            onClick={() => setRestrictEditingDialogOpen(false)}
            className="p-1.5 rounded-md hover:bg-surface-hover text-surface-text-muted hover:text-surface-text transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 text-xs space-y-4">
          {errorMessage && (
            <div className="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {isDocumentProtected ? (
            /* Currently Protected State */
            <form onSubmit={handleStopProtection} className="space-y-4">
              <div className="p-3.5 rounded-lg border border-amber-200 dark:border-amber-800/60 bg-amber-50/60 dark:bg-amber-950/20 text-xs flex items-start gap-3">
                <Lock className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-amber-900 dark:text-amber-200 block">
                    Document is Protected (Read-Only)
                  </span>
                  <p className="text-[11px] text-surface-text-muted mt-0.5 leading-relaxed">
                    Editing, typing, and formatting modifications are currently restricted on this document.
                  </p>
                </div>
              </div>

              {documentProtectionPassword && (
                <div className="space-y-1.5">
                  <label className="text-[11px] font-medium text-surface-text block">
                    Enter Password to Stop Protection:
                  </label>
                  <div className="relative">
                    <input
                      type="password"
                      value={unlockPassword}
                      onChange={(e) => setUnlockPassword(e.target.value)}
                      placeholder="Password..."
                      autoFocus
                      className="w-full bg-surface-primary border border-surface-border rounded-md px-3 py-1.5 text-xs outline-none focus:border-brand-primary font-mono"
                    />
                    <KeyRound className="w-3.5 h-3.5 text-surface-text-muted absolute right-2.5 top-2.5" />
                  </div>
                </div>
              )}

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRestrictEditingDialogOpen(false)}
                  className="px-3.5 py-1.5 border border-surface-border hover:bg-surface-hover rounded-md text-xs cursor-pointer transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-md text-xs font-semibold cursor-pointer transition flex items-center gap-1.5 shadow-xs"
                >
                  <Unlock className="w-3.5 h-3.5" />
                  <span>Stop Protection (Unlock)</span>
                </button>
              </div>
            </form>
          ) : (
            /* Unprotected State: Configure Protection */
            <form onSubmit={handleStartProtection} className="space-y-4">
              <div className="space-y-3">
                <div className="p-3 rounded-lg border border-surface-border bg-surface-secondary/40 space-y-2">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="ro-check"
                      checked={isReadOnlyChecked}
                      onChange={(e) => setIsReadOnlyChecked(e.target.checked)}
                      className="w-3.5 h-3.5 text-brand-primary rounded accent-brand-primary cursor-pointer"
                    />
                    <label htmlFor="ro-check" className="font-semibold text-xs cursor-pointer">
                      1. Formatting & Editing Restrictions
                    </label>
                  </div>
                  <p className="text-[11px] text-surface-text-muted pl-5.5 leading-relaxed">
                    Allow only this type of editing in the document: <strong>No changes (Read-Only)</strong>. Prevents typing, deletion, and formatting alterations.
                  </p>
                </div>

                <div className="space-y-2.5 pt-1">
                  <span className="font-semibold text-[11px] uppercase tracking-wider text-surface-text-muted block">
                    2. Start Enforcement (Optional Password)
                  </span>

                  <div className="space-y-1.5">
                    <label className="text-[11px] font-medium text-surface-text block">
                      Enter new password (optional):
                    </label>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Leave blank for no password"
                      className="w-full bg-surface-primary border border-surface-border rounded-md px-3 py-1.5 text-xs outline-none focus:border-brand-primary font-mono"
                    />
                  </div>

                  {password && (
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-medium text-surface-text block">
                        Confirm password:
                      </label>
                      <input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter password"
                        className="w-full bg-surface-primary border border-surface-border rounded-md px-3 py-1.5 text-xs outline-none focus:border-brand-primary font-mono"
                      />
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-surface-border">
                <button
                  type="button"
                  onClick={() => setRestrictEditingDialogOpen(false)}
                  className="px-3.5 py-1.5 border border-surface-border hover:bg-surface-hover rounded-md text-xs cursor-pointer transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!isReadOnlyChecked}
                  className="px-4 py-1.5 bg-brand-primary hover:bg-brand-hover disabled:opacity-50 text-white rounded-md text-xs font-semibold cursor-pointer transition flex items-center gap-1.5 shadow-xs"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Start Enforcing Protection</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
