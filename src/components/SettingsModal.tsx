import React, { useEffect, useRef, useState } from 'react';
import {
  Cloud,
  Download,
  LogOut,
  RefreshCw,
  Upload,
  Volume2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { supabase } from '../lib/supabase';
import { getThaiVoices, speakThai } from '../lib/thaiAudio';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ open, onClose }) => {
  const {
    state,
    user,
    syncStatus,
    supabaseConfigured,
    updateScaffolding,
    exportData,
    importData,
    signOut,
    refreshCloud,
  } = useApp();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authMode, setAuthMode] = useState<'magic' | 'signin' | 'signup'>('magic');
  const [authMsg, setAuthMsg] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [importMsg, setImportMsg] = useState<string | null>(null);
  const [thaiVoices, setThaiVoices] = useState<SpeechSynthesisVoice[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const load = () => setThaiVoices(getThaiVoices());
    load();
    window.speechSynthesis.addEventListener('voiceschanged', load);
    return () => window.speechSynthesis.removeEventListener('voiceschanged', load);
  }, [open]);

  if (!open) return null;

  const { scaffolding } = state;

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setAuthBusy(true);
    setAuthMsg(null);
    try {
      if (authMode === 'magic') {
        const { error } = await supabase.auth.signInWithOtp({
          email,
          options: { emailRedirectTo: window.location.origin },
        });
        setAuthMsg(error ? error.message : 'Magic link sent.');
      } else if (authMode === 'signup') {
        const { error } = await supabase.auth.signUp({ email, password });
        setAuthMsg(error ? error.message : 'Account created.');
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        setAuthMsg(error ? error.message : 'Signed in.');
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = importData(String(reader.result ?? ''));
      setImportMsg(ok ? 'Imported.' : 'Invalid file.');
    };
    reader.readAsText(file);
  };

  const hintToggles = [
    { key: 'showToneColors', label: 'Tone colors' },
    { key: 'showToneMarkers', label: 'Tone labels' },
    { key: 'showPhonetics', label: 'Phonetics' },
    { key: 'showIpa', label: 'IPA' },
    { key: 'showGloss', label: 'English' },
  ] as const;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/35 sm:p-4"
      style={{ backdropFilter: 'blur(6px)', WebkitBackdropFilter: 'blur(6px)' }}
      onClick={onClose}
    >
      <div
        className="ios-enter w-full max-w-md max-h-[88vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl bg-[var(--bg)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b ios-divider bg-[var(--bg)]/90 px-5 py-3.5 backdrop-blur-md">
          <h2 className="text-[16px] font-semibold tracking-tight">Settings</h2>
          <button
            type="button"
            onClick={onClose}
            className="btn-icon p-1.5"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-6 p-5">
          {/* Display Hints */}
          <section className="space-y-2">
            <h3 className="px-3 text-[12px] font-medium uppercase tracking-wide text-[var(--text-secondary)]">
              Display
            </h3>
            <div className="ios-group divide-y ios-divider">
              {hintToggles.map((item) => {
                const on = scaffolding[item.key];
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => updateScaffolding({ [item.key]: !on })}
                    className="ios-row flex w-full items-center justify-between px-4 py-3 text-[15px]"
                  >
                    <span>{item.label}</span>
                    <span
                      className={`relative inline-flex h-[26px] w-[44px] items-center rounded-full transition-colors duration-200 ${
                        on ? 'bg-[var(--accent)]' : 'bg-[var(--surface-secondary)]'
                      }`}
                    >
                      <span
                        className={`inline-block h-[22px] w-[22px] transform rounded-full bg-white shadow transition-transform duration-200 ${
                          on ? 'translate-x-[20px]' : 'translate-x-[2px]'
                        }`}
                      />
                    </span>
                  </button>
                );
              })}
              <div className="flex items-center justify-between px-4 py-2.5 text-[15px]">
                <span>Audio speed</span>
                <div className="ios-segment">
                  {([0.7, 1] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      data-active={scaffolding.audioRate === r}
                      onClick={() => updateScaffolding({ audioRate: r })}
                      className="ios-segment-btn px-3 py-1 text-[12px]"
                    >
                      {r === 0.7 ? '0.7×' : '1×'}
                    </button>
                  ))}
                </div>
              </div>
              {thaiVoices.length > 0 && (
                <div className="flex items-center justify-between gap-3 px-4 py-2.5 text-[15px]">
                  <span>Voice</span>
                  <div className="flex items-center gap-1.5 min-w-0">
                    <select
                      value={scaffolding.voiceName ?? thaiVoices[0]?.name ?? ''}
                      onChange={(e) => {
                        updateScaffolding({ voiceName: e.target.value });
                        speakThai('สวัสดีครับ วันนี้อากาศดีมาก', scaffolding.audioRate, e.target.value);
                      }}
                      className="max-w-[170px] truncate rounded-lg bg-[var(--surface-secondary)] px-2.5 py-1 text-[12px] text-[var(--text)] outline-none"
                    >
                      {thaiVoices.map((v) => (
                        <option key={v.name} value={v.name}>
                          {v.name}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => speakThai('สวัสดีครับ วันนี้อากาศดีมาก', scaffolding.audioRate, scaffolding.voiceName)}
                      className="btn-icon p-1.5"
                      aria-label="Test voice"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Cloud Sync */}
          <section className="space-y-2">
            <div className="flex items-center justify-between px-3">
              <h3 className="text-[12px] font-medium uppercase tracking-wide text-[var(--text-secondary)]">
                Sync
              </h3>
              <span className="text-[11px] text-[var(--text-secondary)]">
                {user ? (syncStatus === 'syncing' ? 'Syncing…' : 'Supabase') : 'Local'}
              </span>
            </div>

            {!supabaseConfigured ? (
              <div className="ios-card p-4 text-[13px] text-[var(--text-secondary)]">
                Add <code className="text-[var(--text)]">VITE_SUPABASE_URL</code> and{' '}
                <code className="text-[var(--text)]">VITE_SUPABASE_PUBLISHABLE_KEY</code> to{' '}
                <code className="text-[var(--text)]">.env.local</code> and run{' '}
                <code className="text-[var(--text)]">supabase/schema.sql</code>.
              </div>
            ) : user ? (
              <div className="ios-group divide-y ios-divider">
                <div className="flex items-center justify-between px-4 py-3 text-[14px]">
                  <span className="flex items-center gap-2 truncate">
                    <Cloud className="h-4 w-4 text-[var(--accent)]" />
                    {user.email}
                  </span>
                </div>
                <div className="flex divide-x ios-divider">
                  <button
                    type="button"
                    onClick={() => void refreshCloud()}
                    className="ios-row flex flex-1 items-center justify-center gap-1.5 py-2.5 text-[13px] font-medium text-[var(--accent)]"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Sync
                  </button>
                  <button
                    type="button"
                    onClick={() => void signOut()}
                    className="ios-row flex flex-1 items-center justify-center gap-1.5 py-2.5 text-[13px] font-medium text-red-500"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Sign out
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleAuth} className="ios-card space-y-3 p-4">
                <div className="ios-segment w-full">
                  {(['magic', 'signin', 'signup'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      data-active={authMode === m}
                      onClick={() => {
                        setAuthMode(m);
                        setAuthMsg(null);
                      }}
                      className="ios-segment-btn flex-1 py-1 text-[12px]"
                    >
                      {m === 'magic' ? 'Magic Link' : m === 'signin' ? 'Sign In' : 'Sign Up'}
                    </button>
                  ))}
                </div>
                <input
                  type="email"
                  required
                  placeholder="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl bg-[var(--bg)] px-3.5 py-2.5 text-[14px] outline-none ring-1 ring-transparent focus:ring-[var(--accent)]"
                />
                {authMode !== 'magic' && (
                  <input
                    type="password"
                    required
                    minLength={6}
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-xl bg-[var(--bg)] px-3.5 py-2.5 text-[14px] outline-none ring-1 ring-transparent focus:ring-[var(--accent)]"
                  />
                )}
                <button
                  type="submit"
                  disabled={authBusy}
                  className="btn-primary w-full py-2.5 text-[14px] disabled:opacity-50"
                >
                  {authBusy ? 'Sending…' : authMode === 'magic' ? 'Send Link' : authMode === 'signin' ? 'Sign In' : 'Create Account'}
                </button>
                {authMsg && <p className="text-[12px] text-[var(--text-secondary)]">{authMsg}</p>}
              </form>
            )}
          </section>

          {/* Backup */}
          <section className="space-y-2">
            <h3 className="px-3 text-[12px] font-medium uppercase tracking-wide text-[var(--text-secondary)]">
              Backup
            </h3>
            <div className="ios-group divide-y ios-divider">
              <button
                type="button"
                onClick={exportData}
                className="ios-row flex w-full items-center gap-2.5 px-4 py-3 text-[14px] text-[var(--accent)]"
              >
                <Download className="h-4 w-4" />
                Export JSON
              </button>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="ios-row flex w-full items-center gap-2.5 px-4 py-3 text-[14px] text-[var(--accent)]"
              >
                <Upload className="h-4 w-4" />
                Import JSON
              </button>
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={handleImportFile}
            />
            {importMsg && <p className="px-3 text-[12px] text-[var(--text-secondary)]">{importMsg}</p>}
          </section>
        </div>
      </div>
    </div>
  );
};
