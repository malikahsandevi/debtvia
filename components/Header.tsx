'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronDown, Menu, X } from 'lucide-react';
import { CALCULATORS } from '@/lib/content';
import { BRAND, TAGLINE } from '@/lib/site';
import { CalcIcon, LogoMark } from './icons';
import { useAuth } from './AuthProvider';

// All 12 calculators grouped by category for the nav mega-menu.
const GROUPS = [...new Set(CALCULATORS.map((c) => c.category))].map((category) => ({
  category,
  items: CALCULATORS.filter((c) => c.category === category),
}));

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
  const { user, openAuth } = useAuth();
  const pathname = usePathname() ?? '/';
  const navClass = (href: string) => (pathname === href ? 'active' : undefined);
  const calcActive = pathname.startsWith('/calculators');
  const label = user
    ? user.displayName?.split(' ')[0] || user.email?.split('@')[0] || 'Account'
    : 'Log in';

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
  };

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
          className="menu-btn"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((v) => !v)}
        >
          {menuOpen ? <X size={20} strokeWidth={2} aria-hidden="true" /> : <Menu size={20} strokeWidth={2} aria-hidden="true" />}
        </button>
        <nav className={`main-nav${menuOpen ? ' open' : ''}`} aria-label="Main">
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
              Calculators
              <ChevronDown size={15} strokeWidth={2} aria-hidden="true" className="nav-drop-chev" />
            </button>
            <div className="nav-drop-panel" role="menu" aria-label="All calculators">
              {GROUPS.map((g) => (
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
                      {c.name.replace(/ Calculator$/, '')}
                    </Link>
                  ))}
                </div>
              ))}
            </div>
          </div>
          <Link href="/methodology/" className={navClass('/methodology/')} aria-current={pathname === '/methodology/' ? 'page' : undefined} onClick={closeAll}>Methodology</Link>
          <Link href="/about/" className={navClass('/about/')} aria-current={pathname === '/about/' ? 'page' : undefined} onClick={closeAll}>About</Link>
          <Link href="/saved/" className={navClass('/saved/')} aria-current={pathname === '/saved/' ? 'page' : undefined} onClick={closeAll}>Saved</Link>
        </nav>
        <button
          type="button"
          className="auth-btn"
          title={user?.email || ''}
          onClick={openAuth}
        >
          {label}
        </button>
      </div>
    </header>
  );
}
