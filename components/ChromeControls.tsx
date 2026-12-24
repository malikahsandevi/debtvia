'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, Globe, Moon, Search, Sun } from 'lucide-react';
import { LANGS, useI18n } from '@/lib/i18n';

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

/* Light/Dark: a single icon button in the header, same shell as the
   other header buttons. Clicking swaps sun/moon with a diagonal
   slide-and-rotate; language and theme both stay in the mobile
   header bar. Initial state follows
   the saved choice, else the system preference (set before paint by
   the inline script in layout.tsx); print always stays light. */
function useTheme() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const sync = () => setDark(document.documentElement.dataset.theme === 'dark');
    sync();
    // Accent themes are gone; drop any stored choice so the default
    // Debtvia colours always apply.
    try { localStorage.removeItem('debtvia-accent'); } catch { /* ignore */ }
    delete document.documentElement.dataset.accent;
    // Header button and mobile-menu row stay in sync.
    window.addEventListener('debtvia-theme-change', sync);
    return () => window.removeEventListener('debtvia-theme-change', sync);
  }, []);

  const toggle = () => {
    const next = document.documentElement.dataset.theme !== 'dark';
    document.documentElement.dataset.theme = next ? 'dark' : 'light';
    try { localStorage.setItem('debtvia-theme', next ? 'dark' : 'light'); } catch { /* ignore */ }
    window.dispatchEvent(new Event('debtvia-theme-change'));
  };

  return { dark, toggle };
}

function ThemeIcons({ dark }: { dark: boolean }) {
  return (
    <span className={`theme-icons${dark ? ' is-dark' : ''}`} aria-hidden="true">
      <span className="theme-icon theme-icon-sun"><Sun size={18} strokeWidth={2} /></span>
      <span className="theme-icon theme-icon-moon"><Moon size={18} strokeWidth={2} /></span>
    </span>
  );
}

export function ThemeSwitch() {
  const { t } = useI18n();
  const { dark, toggle } = useTheme();
  const label = `${t('theme')}: ${dark ? t('dark') : t('light')}`;

  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={dark}
      data-tooltip={dark ? t('light') : t('dark')}
      className="theme-btn"
      onClick={toggle}
    >
      <ThemeIcons dark={dark} />
    </button>
  );
}
