'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Menu } from 'lucide-react';
import { BRAND, TAGLINE } from '@/lib/site';
import { LogoMark } from './icons';
import { useAuth } from './AuthProvider';

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, openAuth } = useAuth();
  const label = user
    ? user.displayName?.split(' ')[0] || user.email?.split('@')[0] || 'Account'
    : 'Log in';

  return (
    <header className="site-header">
      <div className="wrap header-in">
        <Link className="logo" href="/">
          <LogoMark />
          <span>
            {BRAND}
            <small>{TAGLINE}</small>
          </span>
        </Link>
        <button
          type="button"
          className="menu-btn"
          aria-label="Open menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((v) => !v)}
        >
          <Menu size={20} aria-hidden="true" />
        </button>
        <nav className={`main-nav${menuOpen ? ' open' : ''}`} aria-label="Main">
          <Link href="/#calculators" onClick={() => setMenuOpen(false)}>Calculators</Link>
          <Link href="/calculators/debt-snowball-calculator/" onClick={() => setMenuOpen(false)}>Snowball</Link>
          <Link href="/calculators/mortgage-extra-payment-calculator/" onClick={() => setMenuOpen(false)}>Mortgage</Link>
          <Link href="/methodology/" onClick={() => setMenuOpen(false)}>Methodology</Link>
          <Link href="/about/" onClick={() => setMenuOpen(false)}>About</Link>
          <Link href="/saved/" onClick={() => setMenuOpen(false)}>Saved</Link>
          <Link className="nav-cta" href="/#calculators" onClick={() => setMenuOpen(false)}>
            Start calculating
          </Link>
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
