'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Check, Clock, History, Search, SearchX, X, Zap } from 'lucide-react';
import { CATEGORIES, type Calculator } from '@/lib/content';
import CalcCard from './CalcCard';
import { CalcIcon } from './icons';
import { useI18n } from '@/lib/i18n';
import {
  clearRecentSearches, loadRecentCalculators, loadRecentSearches, recordRecentSearch,
} from '@/lib/local';
import { Fragment } from 'react';
import { AdSlot } from './AdBanner';

export default function HomeExplorer({ calculators }: { calculators: Calculator[] }) {
  const { t, calcName } = useI18n();
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [recentSlugs, setRecentSlugs] = useState<string[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Local-first: recently used calculators + recent searches live on
  // this device only.
  useEffect(() => {
    setRecentSlugs(loadRecentCalculators());
    setRecentSearches(loadRecentSearches());
  }, []);

  const recentCalcs = recentSlugs
    .map((slug) => calculators.find((c) => c.slug === slug))
    .filter((c): c is Calculator => Boolean(c));

  const matches = (c: Calculator, q: string) =>
    `${c.name} ${calcName(c.slug, c.name)} ${c.tagline} ${c.category}`.toLowerCase().includes(q);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return calculators.filter(
      (c) => (category === 'All' || c.category === category) && (!q || matches(c, q)),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [calculators, query, category]);

  /* Live dropdown results: every calculator is searchable here, whatever
     category chip is selected for the grid below. Name matches rank first. */
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const rank = (c: Calculator) => {
      const name = c.name.toLowerCase();
      if (name.startsWith(q)) return 0;
      if (name.includes(q)) return 1;
      if (c.category.toLowerCase().includes(q)) return 2;
      return 3;
    };
    return calculators.filter((c) => matches(c, q)).sort((a, b) => rank(a) - rank(b));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [calculators, query]);

  const showResults = open && query.trim().length > 0;
  const showRecentSearches = open && query.trim().length === 0 && recentSearches.length > 0;

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!showResults) { setOpen(true); return; }
      if (results.length === 0) return;
      const dir = e.key === 'ArrowDown' ? 1 : -1;
      setActive((a) => (a + dir + results.length) % results.length);
    } else if (e.key === 'Enter') {
      if (showResults && results[active]) {
        e.preventDefault();
        recordRecentSearch(query);
        setOpen(false);
        router.push(`/calculators/${results[active].slug}/`);
      }
    } else if (e.key === 'Escape') {
      setOpen(false);
    } else if (e.key === 'Tab') {
      setOpen(false);
    }
  };

  return (
    <>
      <div className="hero">
        <div className="hero-bg" aria-hidden="true" />
        <div className="wrap hero-grid">
          <div>
            <span className="eyebrow">
              <Zap size={14} strokeWidth={2} aria-hidden="true" /> {t('freeInstant')}
            </span>
            <h1>{t('heroTitle')}</h1>
            <p className="lead">{t('heroLead')}</p>
            <div className="search-wrap" ref={searchRef}>
              <div className="search-box">
                <Search size={20} strokeWidth={2} aria-hidden="true" />
                <input
                  ref={inputRef}
                  type="search"
                  maxLength={80}
                  placeholder={t('searchPh')}
                  aria-label="Search calculators"
                  role="combobox"
                  aria-expanded={showResults || showRecentSearches}
                  aria-controls="search-results"
                  aria-activedescendant={showResults && results[active] ? `search-result-${results[active].slug}` : undefined}
                  autoComplete="off"
                  value={query}
                  onChange={(e) => { setQuery(e.target.value); setOpen(true); setActive(0); }}
                  onFocus={() => setOpen(true)}
                  onKeyDown={onKeyDown}
                />
                {query && (
                  <button
                    type="button" className="search-clear" aria-label="Clear search" data-tooltip="Clear search"
                    onClick={() => { setQuery(''); setOpen(false); inputRef.current?.focus(); }}
                  >
                    <X size={15} strokeWidth={2.4} aria-hidden="true" />
                  </button>
                )}
              </div>
              {showRecentSearches && (
                <div className="search-results" id="search-results" aria-label="Recent searches">
                  <div className="search-results-head search-recent-head">
                    <span>Recent searches</span>
                    <button
                      type="button" className="search-recent-clear"
                      onClick={() => { clearRecentSearches(); setRecentSearches([]); setOpen(false); }}
                    >
                      Clear
                    </button>
                  </div>
                  {recentSearches.map((q) => (
                    <button
                      key={q} type="button" className="search-recent-item"
                      onClick={() => { setQuery(q); setActive(0); inputRef.current?.focus(); }}
                    >
                      <History size={16} strokeWidth={2} aria-hidden="true" />
                      <span data-no-translate>{q}</span>
                    </button>
                  ))}
                </div>
              )}
              {showResults && (
                <div className="search-results" id="search-results" role="listbox" aria-label="Calculator results">
                  {results.length > 0 ? (
                    <>
                      <div className="search-results-head">
                        {results.length} calculator{results.length === 1 ? '' : 's'} found
                      </div>
                      {results.map((c, i) => (
                        <Link
                          key={c.slug}
                          id={`search-result-${c.slug}`}
                          role="option"
                          aria-selected={i === active}
                          className={`search-result${i === active ? ' active' : ''}`}
                          href={`/calculators/${c.slug}/`}
                          onMouseEnter={() => setActive(i)}
                          onClick={() => { recordRecentSearch(query); setOpen(false); }}
                        >
                          <span className="search-result-icon"><CalcIcon name={c.icon} size={19} /></span>
                          <span className="search-result-text">
                            <b>{calcName(c.slug, c.name)}</b>
                            <span>{c.tagline}</span>
                          </span>
                          <span className="search-result-cat">{c.category}</span>
                          <ArrowRight size={16} strokeWidth={2} aria-hidden="true" className="search-result-go" />
                        </Link>
                      ))}
                    </>
                  ) : (
                    <div className="search-empty">
                      <SearchX size={26} strokeWidth={1.8} aria-hidden="true" />
                      <b>No calculators match “{query.trim()}”</b>
                      <span>Try “payoff”, “mortgage” or “refinance”.</span>
                    </div>
                  )}
                </div>
              )}
            </div>
            <div className="hero-note">
              <span><Check size={15} strokeWidth={2} aria-hidden="true" /> Math shown openly</span>
              <span><Check size={15} strokeWidth={2} aria-hidden="true" /> Runs in your browser</span>
              <span><Check size={15} strokeWidth={2} aria-hidden="true" /> Printable reports</span>
            </div>
          </div>
          <div className="hero-card">
            <span className="hero-live"><i /> Live example</span>
            <h3 style={{ marginTop: 10 }}>What extra principal can do</h3>
            <p className="small" style={{ color: '#93a8c2' }}>
              Example: $340,000 mortgage at 6.75%, 28 years left
            </p>
            <div className="hero-curve" aria-hidden="true">
              <svg viewBox="0 0 520 150" width="100%">
                <defs>
                  <linearGradient id="hero-fill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2fe0a0" stopOpacity="0.34" />
                    <stop offset="100%" stopColor="#2fe0a0" stopOpacity="0" />
                  </linearGradient>
                  <linearGradient id="hero-stroke" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#19c2b8" />
                    <stop offset="100%" stopColor="#2fe0a0" />
                  </linearGradient>
                </defs>
                {[38, 76, 114].map((y) => (
                  <line key={y} x1="6" y1={y} x2="514" y2={y} stroke="rgba(255,255,255,.09)" strokeDasharray="3 6" />
                ))}
                <path d="M6,26 C110,34 180,52 258,80 C336,108 428,128 514,140 L514,150 L6,150 Z" fill="url(#hero-fill)" />
                <path
                  className="curve-line" pathLength={1}
                  d="M6,26 C110,34 180,52 258,80 C336,108 428,128 514,140"
                  fill="none" stroke="url(#hero-stroke)" strokeWidth="3.2" strokeLinecap="round"
                />
                <circle cx="258" cy="80" r="5" fill="#071222" stroke="#2fe0a0" strokeWidth="2.6" />
                <circle cx="514" cy="140" r="5.5" fill="#2fe0a0" />
                <text x="6" y="16" fill="#93a8c2" fontSize="12.5" fontWeight="600">Balance today</text>
                <text x="514" y="128" fill="#7df0c2" fontSize="12.5" fontWeight="700" textAnchor="end">Debt-free</text>
              </svg>
            </div>
            <div className="hero-stat"><span>Extra payment</span><b>$300/mo</b></div>
            <div className="hero-stat"><span>Interest saved</span><b>≈ $129,000</b></div>
            <div className="hero-stat"><span>Mortgage-free</span><b>≈ 7 years early</b></div>
          </div>
        </div>
      </div>

      <section style={{ paddingTop: 36, paddingBottom: 0 }}>
        <div className="wrap"><AdSlot kind="leaderboard" /></div>
      </section>

      <section id="calculators">
        <div className="wrap">
          <div className="section-head">
            <span className="kicker">12 free tools</span>
            <h2>{t('allCalculators')}</h2>
            <p>
              Pick a tool, move the sliders, and watch the payoff date move. Every calculator
              explains its formula and shows a worked example.
            </p>
          </div>
          {recentCalcs.length > 0 && (
            <div className="recent-calcs">
              <span className="recent-calcs-label">
                <Clock size={15} strokeWidth={2} aria-hidden="true" /> Recently used
              </span>
              {recentCalcs.map((c) => (
                <Link key={c.slug} className="recent-calc" href={`/calculators/${c.slug}/`}>
                  <span className="recent-calc-icon"><CalcIcon name={c.icon} size={16} /></span>
                  {calcName(c.slug, c.name)}
                </Link>
              ))}
            </div>
          )}
          <div className="chips" style={{ marginBottom: 26 }}>
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                className={`chip${category === c ? ' active' : ''}`}
                onClick={() => setCategory(c)}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="calc-grid">
            {visible.map((c, i) => (
              <Fragment key={c.slug}>
                <CalcCard calc={c} />
                {i === 5 && visible.length > 6 && (
                  <div className="calc-grid-ad">
                    <AdSlot kind="box" />
                  </div>
                )}
              </Fragment>
            ))}
          </div>
          {visible.length === 0 && (
            <div className="no-results" style={{ display: 'block' }}>
              <h3>No calculator matches that search</h3>
              <p>Try “payoff”, “mortgage”, “refinance” or clear the category filter.</p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
