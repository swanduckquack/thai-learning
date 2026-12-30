import React, { useEffect, useRef, useState } from 'react';
import { Cloud, Download, LogOut, Palette, RefreshCw, Upload, Volume2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { supabase } from '../lib/supabase';
import { getThaiVoices, speakThai } from '../lib/thaiAudio';
import { Button, ListGroup, ListRow, SegmentedControl, Sheet, Switch } from '../ui';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  onOpenDesignSystem: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  onClose,
  onOpenDesignSystem,
}) => {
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
    <Sheet open={open} onClose={onClose} title="Settings">
      <div className="space-y-6">
        <ListGroup title="Display">
          {hintToggles.map((item) => (
            <ListRow
              key={item.key}
              title={item.label}
              trailing={
                <Switch
                  checked={scaffolding[item.key]}
                  onChange={(v) => updateScaffolding({ [item.key]: v })}
                  label={item.label}
                />
              }
            />
          ))}
          <ListRow
            title="Audio speed"
            trailing={
              <SegmentedControl
                size="sm"
                value={String(scaffolding.audioRate) as '0.7' | '1'}
                onChange={(v) => updateScaffolding({ audioRate: v === '0.7' ? 0.7 : 1 })}
                options={[
                  { value: '0.7', label: '0.7×' },
                  { value: '1', label: '1×' },
                ]}
              />
            }
          />
          {thaiVoices.length > 0 && (
            <ListRow
              title="Voice"
              trailing={
                <div className="flex items-center gap-1.5">
                  <select
                    value={scaffolding.voiceName ?? thaiVoices[0]?.name ?? ''}
                    onChange={(e) => {
                      updateScaffolding({ voiceName: e.target.value });
                      speakThai('สวัสดีครับ วันนี้อากาศดีมาก', scaffolding.audioRate, e.target.value);
                    }}
                    className="max-w-[155px] truncate rounded-full bg-[var(--surface-secondary)] px-2.5 py-1 text-[12px] text-[var(--text)] outline-none"
                  >
                    {thaiVoices.map((v) => (
                      <option key={v.name} value={v.name}>
                        {v.name}
                      </option>
                    ))}
                  </select>
                  <Button
                    variant="icon"
                    onClick={() =>
                      speakThai('สวัสดีครับ วันนี้อากาศดีมาก', scaffolding.audioRate, scaffolding.voiceName)
                    }
                    aria-label="Test voice"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              }
            />
          )}
        </ListGroup>

        <ListGroup
          title="Sync"
          trailing={
            <span className="text-[11px] text-[var(--text-secondary)]">
              {user ? (syncStatus === 'syncing' ? 'Syncing…' : 'Supabase') : 'Local'}
            </span>
          }
        >
          {!supabaseConfigured ? (
            <div className="p-4 text-[13px] text-[var(--text-secondary)]">
              Add <code className="text-[var(--text)]">VITE_SUPABASE_URL</code> and{' '}
              <code className="text-[var(--text)]">VITE_SUPABASE_PUBLISHABLE_KEY</code> to{' '}
              <code className="text-[var(--text)]">.env.local</code>.
            </div>
          ) : user ? (
            <>
              <ListRow
                leading={<Cloud className="h-4 w-4 text-[var(--accent)]" />}
                title={<span className="truncate">{user.email}</span>}
              />
              <div className="flex">
                <button
                  type="button"
                  onClick={() => void refreshCloud()}
                  className="ios-row flex flex-1 items-center justify-center gap-1.5 py-3 text-[13px] font-medium text-[var(--accent)] cursor-pointer border-r border-[var(--separator)]"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Sync
                </button>
                <button
                  type="button"
                  onClick={() => void signOut()}
                  className="ios-row flex flex-1 items-center justify-center gap-1.5 py-3 text-[13px] font-medium text-red-500 cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign out
                </button>
              </div>
            </>
          ) : (
            <form onSubmit={handleAuth} className="space-y-3 p-4">
              <SegmentedControl
                fullWidth
                size="sm"
                value={authMode}
                onChange={(m) => {
                  setAuthMode(m);
                  setAuthMsg(null);
                }}
                options={[
                  { value: 'magic', label: 'Magic Link' },
                  { value: 'signin', label: 'Sign In' },
                  { value: 'signup', label: 'Sign Up' },
                ]}
              />
              <input
                type="email"
                required
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-[12px] bg-[var(--surface-secondary)] px-3.5 py-2.5 text-[14px] outline-none focus:ring-2 focus:ring-[var(--accent)]/40"
              />
              {authMode !== 'magic' && (
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-[12px] bg-[var(--surface-secondary)] px-3.5 py-2.5 text-[14px] outline-none focus:ring-2 focus:ring-[var(--accent)]/40"
                />
              )}
              <Button type="submit" disabled={authBusy} className="w-full">
                {authBusy
                  ? 'Sending…'
                  : authMode === 'magic'
                  ? 'Send Link'
                  : authMode === 'signin'
                  ? 'Sign In'
                  : 'Create Account'}
              </Button>
              {authMsg && <p className="text-[12px] text-[var(--text-secondary)]">{authMsg}</p>}
            </form>
          )}
        </ListGroup>

        <ListGroup title="Backup">
          <ListRow
            leading={<Download className="h-4 w-4 text-[var(--accent)]" />}
            title={<span className="text-[var(--accent)]">Export JSON</span>}
            onClick={exportData}
          />
          <ListRow
            leading={<Upload className="h-4 w-4 text-[var(--accent)]" />}
            title={<span className="text-[var(--accent)]">Import JSON</span>}
            onClick={() => fileRef.current?.click()}
          />
        </ListGroup>
        <input
          ref={fileRef}
          type="file"
          accept="application/json"
          className="hidden"
          onChange={handleImportFile}
        />
        {importMsg && <p className="px-3 text-[12px] text-[var(--text-secondary)]">{importMsg}</p>}

        <ListGroup title="Portfolio">
          <ListRow
            leading={<Palette className="h-4 w-4 text-[var(--accent)]" />}
            title="Design System"
            subtitle="Components, tokens & motion"
            chevron
            onClick={onOpenDesignSystem}
          />
        </ListGroup>
      </div>
    </Sheet>
  );
};
