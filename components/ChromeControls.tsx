'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, Globe, Moon, Palette, Search, Sun } from 'lucide-react';
import { LANGS, useI18n } from '@/lib/i18n';

const ACCENTS = [
  { id: 'debtvia', name: 'Debtvia', color: '#00a86b' },
  { id: 'emerald', name: 'Emerald', color: '#059669' },
  { id: 'violet', name: 'Violet', color: '#7c3aed' },
  { id: 'ocean', name: 'Ocean blue', color: '#0284c7' },
  { id: 'sunset', name: 'Sunset orange', color: '#ea580c' },
  { id: 'rose', name: 'Rose', color: '#e11d48' },
];

function useOutsideClose(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) close();
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, close]);
  return ref;
}

export function LanguageSelector() {
  const { lang, setLang, t } = useI18n();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const ref = useOutsideClose(open, () => setOpen(false));
  const current = LANGS.find((l) => l.code === lang) || LANGS[0];
  const q = query.trim().toLowerCase();
  const visible = LANGS.filter(
    (l) => !q || l.name.toLowerCase().includes(q) || l.native.toLowerCase().includes(q) || l.code.includes(q),
  );
  return (
    <div className="chrome-ctl" ref={ref}>
      <button type="button" className="chrome-btn" aria-haspopup="listbox" aria-expanded={open}
        aria-label={t('language')} onClick={() => setOpen((v) => !v)}>
        <Globe size={17} strokeWidth={2} aria-hidden="true" />
        <span className="chrome-btn-label">{current.native}</span>
      </button>
      {open && (
        <div className="chrome-panel chrome-panel-lang" role="listbox" aria-label={t('language')}>
          <div className="chrome-search">
            <Search size={15} strokeWidth={2} aria-hidden="true" />
            <input value={query} maxLength={40} onChange={(e) => setQuery(e.target.value)}
              placeholder={t('language')} aria-label={t('language')} autoFocus />
          </div>
          <div className="chrome-list">
            {visible.map((l) => (
              <button key={l.code} type="button" role="option" aria-selected={l.code === lang}
                className={`chrome-item${l.code === lang ? ' active' : ''}`}
                onClick={() => { setLang(l.code); setOpen(false); setQuery(''); }}>
                <span>{l.native}</span>
                <small>{l.name}</small>
                {l.code === lang && <Check size={15} strokeWidth={2.4} aria-hidden="true" />}
              </button>
            ))}
            {visible.length === 0 && <div className="chrome-empty">—</div>}
          </div>
        </div>
      )}
    </div>
  );
}

export function ThemeSelector() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState('system');
  const [accent, setAccent] = useState('debtvia');
  const ref = useOutsideClose(open, () => setOpen(false));

  useEffect(() => {
    setMode(localStorage.getItem('debtvia-theme') || 'system');
    setAccent(localStorage.getItem('debtvia-accent') || 'debtvia');
  }, []);

  const applyMode = (m: string) => {
    setMode(m);
    try { localStorage.setItem('debtvia-theme', m); } catch { /* ignore */ }
    const dark = m === 'dark' || (m === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  };
  const applyAccent = (a: string) => {
    setAccent(a);
    try { localStorage.setItem('debtvia-accent', a); } catch { /* ignore */ }
    document.documentElement.dataset.accent = a;
  };

  return (
    <div className="chrome-ctl" ref={ref}>
      <button type="button" className="chrome-btn" aria-haspopup="menu" aria-expanded={open}
        aria-label={t('theme')} onClick={() => setOpen((v) => !v)}>
        <Palette size={17} strokeWidth={2} aria-hidden="true" />
        <span className="chrome-btn-label">{t('theme')}</span>
      </button>
      {open && (
        <div className="chrome-panel" role="menu" aria-label={t('theme')}>
          <div className="chrome-modes">
            {([
              ['light', t('light'), Sun],
              ['dark', t('dark'), Moon],
              ['system', t('system'), Palette],
            ] as const).map(([id, label, Icon]) => (
              <button key={id} type="button" className={`chrome-mode${mode === id ? ' active' : ''}`}
                onClick={() => applyMode(id)}>
                <Icon size={16} strokeWidth={2} aria-hidden="true" /> {label}
              </button>
            ))}
          </div>
          <div className="chrome-accents">
            {ACCENTS.map((a) => (
              <button key={a.id} type="button" className={`chrome-accent${accent === a.id ? ' active' : ''}`}
                aria-label={a.name} data-tooltip={a.name} onClick={() => applyAccent(a.id)}>
                <span style={{ background: a.color }} />
                {a.name}
                {accent === a.id && <Check size={14} strokeWidth={2.4} aria-hidden="true" />}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
