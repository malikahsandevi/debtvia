'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Bookmark, ChevronDown, LogOut, Menu, UserRound, X } from 'lucide-react';
import { CALCULATORS } from '@/lib/content';
import { BRAND, TAGLINE } from '@/lib/site';
import { CalcIcon, LogoMark } from './icons';
import { useAuth } from './AuthProvider';
import { useI18n } from '@/lib/i18n';
import { LanguageSelector, ThemeSwitch } from './ChromeControls';

// All 12 calculators in 3 balanced mega-menu columns, so no column
// leaves an empty row underneath: Debt Payoff (5) | Refinance (1) +
// Mortgage (2) | Auto (2) + Loans (2).
const MENU_COLUMNS: string[][] = [
  ['Debt Payoff'],
  ['Refinance', 'Mortgage'],
  ['Auto', 'Loans'],
];
const GROUPS = MENU_COLUMNS.map((categories) =>
  categories.map((category) => ({
    category,
    items: CALCULATORS.filter((c) => c.category === category),
  })),
);

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Header background stays fixed to the header; scrolling only deepens its
  // colour and shadow, it never moves with the page.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  const [dropOpen, setDropOpen] = useState(false);
  const dropRef = useRef<HTMLDivElement>(null);
  const dropBtnRef = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { user, authHint, openAuth, signOutUser, toast } = useAuth();
  // Instant signed-in header from the local auth hint; the real user
  // object replaces it once the auth SDK loads.
  const identity = user
    ? { name: user.displayName || '', email: user.email || '', photo: user.photoURL || '' }
    : authHint;
  const signedIn = Boolean(identity);
  const { t, calcName } = useI18n();
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const [acctOpen, setAcctOpen] = useState(false);
  const acctRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname() ?? '/';
  const navClass = (href: string) => (pathname === href ? 'active' : undefined);
  const calcActive = pathname.startsWith('/calculators');
  const label = identity
    ? identity.name.split(' ')[0] || identity.email.split('@')[0] || 'Account'
    : t('login');

  const cancelClose = () => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };

  // Hover intent: open at once, close only after the pointer has been away
  // from both button and panel for a beat, so travelling between them (or a
  // brief slip off the edge) never slams the menu shut. The panel also has
  // an invisible bridge over the visual gap (see .nav-drop-panel::before).
  const hoverCapable = () =>
    window.matchMedia('(hover: hover) and (min-width: 861px)').matches;
  const onDropEnter = () => {
    if (!hoverCapable()) return;
    cancelClose();
    setDropOpen(true);
  };
  const onDropLeave = () => {
    if (!hoverCapable()) return;
    cancelClose();
    closeTimer.current = setTimeout(() => setDropOpen(false), 300);
  };

  useEffect(() => cancelClose, []);

  // Close the dropdown on outside click or Escape (returning focus).
  useEffect(() => {
    if (!dropOpen) return;
    const onPointer = (e: PointerEvent) => {
      if (!dropRef.current?.contains(e.target as Node)) {
        cancelClose();
        setDropOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        cancelClose();
        setDropOpen(false);
        dropBtnRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [dropOpen]);

  const closeAll = () => {
    cancelClose();
    setDropOpen(false);
    setMenuOpen(false);
    setAcctOpen(false);
  };

  // Account menu: outside click / Escape closes it, like the calculators menu.
  useEffect(() => {
    if (!acctOpen) return;
    const onPointer = (e: PointerEvent) => {
      if (!acctRef.current?.contains(e.target as Node)) setAcctOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAcctOpen(false);
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [acctOpen]);

  // Mobile menu: pointerdown outside the menu (and its button)
  // closes it, Escape closes it too; clicks inside stay open.
  useEffect(() => {
    if (!menuOpen) return;
    const onPointer = (e: PointerEvent) => {
      const target = e.target as Node;
      if (!navRef.current?.contains(target) && !menuBtnRef.current?.contains(target)) {
        setMenuOpen(false);
        setDropOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        setDropOpen(false);
        menuBtnRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const initials = (identity?.name || identity?.email || '?')
    .split(/[\s@.]+/).filter(Boolean).slice(0, 2)
    .map((w) => w[0].toUpperCase()).join('') || '?';

  return (
    <header className={`site-header${scrolled ? ' scrolled' : ''}`}>
      <div className="wrap header-in">
        <Link className="logo" href="/" onClick={closeAll}>
          <LogoMark />
          <span>
            {BRAND}
            <small>{TAGLINE}</small>
          </span>
        </Link>
        <button
          type="button"
          ref={menuBtnRef}
          className="menu-btn"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((v) => !v)}
        >
          {menuOpen ? <X size={20} strokeWidth={2} aria-hidden="true" /> : <Menu size={20} strokeWidth={2} aria-hidden="true" />}
        </button>
        <nav ref={navRef} className={`main-nav${menuOpen ? ' open' : ''}`} aria-label="Main">
          <div
            className={`nav-drop${dropOpen ? ' open' : ''}`}
            ref={dropRef}
            onMouseEnter={onDropEnter}
            onMouseLeave={onDropLeave}
          >
            <button
              type="button"
              ref={dropBtnRef}
              className={`nav-drop-btn${calcActive ? ' active' : ''}`}
              aria-haspopup="true"
              aria-expanded={dropOpen}
              onClick={() => {
                cancelClose();
                setDropOpen((v) => !v);
              }}
            >
              {t('calculators')}
              <ChevronDown size={15} strokeWidth={2} aria-hidden="true" className="nav-drop-chev" />
            </button>
            <div className="nav-drop-panel" role="menu" aria-label="All calculators">
              {GROUPS.map((column, i) => (
                <div className="nav-drop-col" key={i}>
                {column.map((g) => (
                <div className="nav-drop-group" key={g.category}>
                  <span className="nav-drop-cat">{g.category}</span>
                  {g.items.map((c) => (
                    <Link
                      key={c.slug}
                      href={`/calculators/${c.slug}/`}
                      role="menuitem"
                      tabIndex={dropOpen ? 0 : -1}
                      onClick={closeAll}
                    >
                      <span className="nav-drop-icon">
                        <CalcIcon name={c.icon} size={16} />
                      </span>
                      {calcName(c.slug, c.name).replace(/ Calculator$/, '')}
                    </Link>
                  ))}
                </div>
                ))}
                </div>
              ))}
            </div>
          </div>
          <Link href="/about/" className={navClass('/about/')} aria-current={pathname === '/about/' ? 'page' : undefined} onClick={closeAll}>{t('about')}</Link>
          <Link href="/saved/" className={navClass('/saved/')} aria-current={pathname === '/saved/' ? 'page' : undefined} onClick={closeAll}>{t('saved')}</Link>
          {signedIn && (
            <Link href="/profile/" className={`nav-mobile-only${pathname === '/profile/' ? ' active' : ''}`} aria-current={pathname === '/profile/' ? 'page' : undefined} onClick={closeAll}>{t('profile')}</Link>
          )}
        </nav>
        <LanguageSelector />
        <ThemeSwitch />
        {signedIn && identity ? (
          <div className={`acct-menu${acctOpen ? ' open' : ''}`} ref={acctRef}>
            <button
              type="button"
              className="auth-btn acct-btn"
              data-tooltip={identity.email || undefined}
              aria-haspopup="true"
              aria-expanded={acctOpen}
              aria-label={`Account menu for ${label}`}
              onClick={() => setAcctOpen((v) => !v)}
            >
              {identity.photo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img className="acct-avatar" src={identity.photo} alt="" width={26} height={26} referrerPolicy="no-referrer" />
              ) : (
                <span className="acct-avatar acct-initials" aria-hidden="true">{initials}</span>
              )}
              <span className="acct-name" data-no-translate>{label}</span>
              <ChevronDown size={15} strokeWidth={2} aria-hidden="true" className="nav-drop-chev" />
            </button>
            <div className="acct-panel" role="menu" aria-label="Account">
              <span className="acct-panel-head">
                <strong data-no-translate>{identity.name || label}</strong>
                <small data-no-translate>{identity.email || ''}</small>
              </span>
              <Link href="/profile/" role="menuitem" tabIndex={acctOpen ? 0 : -1} onClick={closeAll}>
                <UserRound size={16} strokeWidth={2} aria-hidden="true" /> {t('profile')}
              </Link>
              <Link href="/saved/" role="menuitem" tabIndex={acctOpen ? 0 : -1} onClick={closeAll}>
                <Bookmark size={16} strokeWidth={2} aria-hidden="true" /> {t('saved')}
              </Link>
              <button
                type="button"
                role="menuitem"
                tabIndex={acctOpen ? 0 : -1}
                onClick={async () => {
                  closeAll();
                  await signOutUser();
                  toast('Signed out.');
                }}
              >
                <LogOut size={16} strokeWidth={2} aria-hidden="true" /> {t('logout')}
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            className="auth-btn"
            onClick={openAuth}
          >
            {label}
          </button>
        )}
      </div>
    </header>
  );
}
