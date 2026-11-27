import React, { useState } from 'react';
import { X, Lock, Unlock, ShieldCheck, KeyRound, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';

async function hashPassword(password: string, prefix = 'signet-word'): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const data = new TextEncoder().encode(`${prefix}::${password}`);
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  let h = 2166136261;
  for (let i = 0; i < password.length; i++) {
    h ^= password.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `fnv-${(h >>> 0).toString(16)}`;
}

export const EncryptDocumentDialog: React.FC = () => {
  const {
    isEncryptDialogOpen,
    setEncryptDialogOpen,
    isDocumentEncrypted,
    documentEncryptionHash,
    setDocumentEncryption,
    setDocumentProtected,
    showMessageBox,
  } = useDocumentStore();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [unlockPassword, setUnlockPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [lockEditingToo, setLockEditingToo] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  if (!isEncryptDialogOpen) return null;

  const strengthScore =
    password.length === 0
      ? 0
      : (password.length >= 8 ? 1 : 0) +
        (/[A-Z]/.test(password) ? 1 : 0) +
        (/[0-9]/.test(password) ? 1 : 0) +
        (/[^A-Za-z0-9]/.test(password) ? 1 : 0);

  const handleEncrypt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) {
      setErrorMessage('Please enter a password to encrypt this document.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match. Please re-enter.');
      return;
    }
    const digest = await hashPassword(password);
    setDocumentEncryption(true, digest);
    if (lockEditingToo) {
      setDocumentProtected(true, password);
    }
    setPassword('');
    setConfirmPassword('');
    setErrorMessage('');
    setEncryptDialogOpen(false);
    showMessageBox({
      title: 'Document Encrypted',
      message:
        'Password encryption is now active. Exporting to .docx embeds OpenXML document protection metadata.',
      type: 'info',
    });
  };

  const handleDecrypt = async (e: React.FormEvent) => {
    e.preventDefault();
    const digest = await hashPassword(unlockPassword);
    const legacyDigest = await hashPassword(unlockPassword, 'lord-swords');
    if (documentEncryptionHash && digest !== documentEncryptionHash && legacyDigest !== documentEncryptionHash) {
      setErrorMessage('Incorrect encryption password. Unable to decrypt document.');
      return;
    }
    setDocumentEncryption(false, '');
    setDocumentProtected(false, '');
    setUnlockPassword('');
    setErrorMessage('');
    setEncryptDialogOpen(false);
    showMessageBox({
      title: 'Encryption Removed',
      message: 'Password protection and encryption have been removed from this document.',
      type: 'info',
    });
  };

  return (
    <div
      className="fixed inset-0 bg-black/45 backdrop-blur-2xs flex items-center justify-center z-50 p-4 animate-in fade-in duration-100 select-none"
      onClick={() => setEncryptDialogOpen(false)}
    >
      <div
        className="bg-surface-primary rounded-xl shadow-2xl border border-surface-border w-full max-w-md overflow-hidden text-surface-text animate-in zoom-in-95 duration-150 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-surface-border bg-surface-secondary flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div
              className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                isDocumentEncrypted
                  ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                  : 'bg-blue-100 dark:bg-blue-950/60 text-brand-primary'
              }`}
            >
              {isDocumentEncrypted ? <ShieldCheck className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
            </div>
            <div>
              <h2 className="text-sm font-semibold text-surface-text">Encrypt Document</h2>
              <p className="text-[11px] text-surface-text-muted">
                Protect document access &amp; export with a password
              </p>
            </div>
          </div>
          <button
            onClick={() => setEncryptDialogOpen(false)}
            className="p-1.5 rounded-md hover:bg-surface-hover text-surface-text-muted hover:text-surface-text transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 text-xs space-y-4">
          {errorMessage && (
            <div className="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {isDocumentEncrypted ? (
            <form onSubmit={handleDecrypt} className="space-y-4">
              <div className="p-3.5 rounded-lg border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/60 dark:bg-emerald-950/20 flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-emerald-900 dark:text-emerald-200 block">
                    A password is required to modify or unprotect this document
                  </span>
                  <p className="text-[11px] text-surface-text-muted mt-0.5 leading-relaxed">
                    Enter your encryption password below to remove encryption and restore full access.
                  </p>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-medium text-surface-text block">
                  Enter current password:
                </label>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={unlockPassword}
                    onChange={(e) => setUnlockPassword(e.target.value)}
                    placeholder="Password..."
                    autoFocus
                    className="w-full bg-surface-primary border border-surface-border rounded-md px-3 py-1.5 pr-9 text-xs outline-none focus:border-brand-primary font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-2.5 top-2 text-surface-text-muted hover:text-surface-text cursor-pointer"
                  >
                    {showPass ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEncryptDialogOpen(false)}
                  className="px-3.5 py-1.5 border border-surface-border hover:bg-surface-hover rounded-md text-xs cursor-pointer transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md text-xs font-semibold cursor-pointer transition flex items-center gap-1.5 shadow-xs"
                >
                  <Unlock className="w-3.5 h-3.5" />
                  <span>Remove Encryption</span>
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleEncrypt} className="space-y-3.5">
              <div className="p-3 rounded-lg bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 text-[11px] text-amber-900 dark:text-amber-200 leading-relaxed">
                <strong>Caution:</strong> If you lose or forget the password, it cannot be recovered. Store your
                password in a safe place.
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-medium text-surface-text block">Password:</label>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter encryption password..."
                    autoFocus
                    className="w-full bg-surface-primary border border-surface-border rounded-md px-3 py-1.5 pr-9 text-xs outline-none focus:border-brand-primary font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-2.5 top-2 text-surface-text-muted hover:text-surface-text cursor-pointer"
                  >
                    {showPass ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
                {password.length > 0 && (
                  <div className="flex items-center gap-1 pt-1">
                    {[1, 2, 3, 4].map((idx) => (
                      <div
                        key={idx}
                        className={`h-1 flex-1 rounded-full transition ${
                          idx <= strengthScore
                            ? strengthScore >= 3
                              ? 'bg-emerald-500'
                              : strengthScore === 2
                              ? 'bg-amber-500'
                              : 'bg-rose-500'
                            : 'bg-slate-200 dark:bg-slate-700'
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-medium text-surface-text block">Confirm password:</label>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password..."
                    className="w-full bg-surface-primary border border-surface-border rounded-md px-3 py-1.5 pr-9 text-xs outline-none focus:border-brand-primary font-mono"
                  />
                  <KeyRound className="w-3.5 h-3.5 text-surface-text-muted absolute right-2.5 top-2" />
                </div>
              </div>

              <label className="flex items-center gap-2 pt-1 cursor-pointer text-[11px]">
                <input
                  type="checkbox"
                  checked={lockEditingToo}
                  onChange={(e) => setLockEditingToo(e.target.checked)}
                  className="accent-[#185ABD] rounded"
                />
                <span>Also lock document editing until unlocked</span>
              </label>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-surface-border">
                <button
                  type="button"
                  onClick={() => setEncryptDialogOpen(false)}
                  className="px-3.5 py-1.5 border border-surface-border hover:bg-surface-hover rounded-md text-xs cursor-pointer transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-[#185ABD] hover:bg-[#104A9E] text-white rounded-md text-xs font-semibold cursor-pointer transition flex items-center gap-1.5 shadow-xs"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Encrypt Document</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
