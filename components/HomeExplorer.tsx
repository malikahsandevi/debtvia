'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, Search, X, Zap } from 'lucide-react';
import { CATEGORIES, type Calculator } from '@/lib/content';
import CalcCard from './CalcCard';
import { AdSlot } from './AdBanner';
import { useI18n } from '@/lib/i18n';

export default function HomeExplorer({ calculators }: { calculators: Calculator[] }) {
  const { t } = useI18n();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return calculators.filter(
      (c) =>
        (category === 'All' || c.category === category) &&
        (!q ||
          `${c.name} ${c.tagline}`.toLowerCase().includes(q) ||
          c.category.toLowerCase().includes(q)),
    );
  }, [calculators, query, category]);

  return (
    <>
      <div className="hero">
        <div className="wrap hero-grid">
          <div>
            <span className="eyebrow">
              <Zap size={14} strokeWidth={2} aria-hidden="true" /> {t('freeInstant')}
            </span>
            <h1>{t('heroTitle')}</h1>
            <p className="lead">{t('heroLead')}</p>
            <div className="search-box">
              <Search size={20} strokeWidth={2} aria-hidden="true" />
              <input
                type="search"
                maxLength={80}
                placeholder={t('searchPh')}
                aria-label="Search calculators"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              {query && (
                <button type="button" className="search-clear" aria-label="Clear search" data-tooltip="Clear search" onClick={() => setQuery('')}>
                  <X size={15} strokeWidth={2.4} aria-hidden="true" />
                </button>
              )}
              <a className="btn btn-sm" href="#calculators">{t('browse')}</a>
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
            <Link
              className="btn"
              style={{ marginTop: 18 }}
              href="/calculators/mortgage-extra-payment-calculator/"
            >
              Try it with your numbers <ArrowRight size={17} strokeWidth={2} aria-hidden="true" />
            </Link>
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
            {visible.map((c) => (
              <CalcCard key={c.slug} calc={c} />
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
