'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, Search, Zap } from 'lucide-react';
import { CATEGORIES, type Calculator } from '@/lib/content';
import CalcCard from './CalcCard';

export default function HomeExplorer({ calculators }: { calculators: Calculator[] }) {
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
              <Zap size={14} aria-hidden="true" /> Free · No sign-up · Instant results
            </span>
            <h1>
              Find your fastest <span className="hl">way out of debt</span>
            </h1>
            <p className="lead">
              Twelve precise calculators for loans, credit cards, mortgages and refinancing.
              See your debt-free date, the interest you will pay, and exactly how extra payments
              change both.
            </p>
            <div className="search-box">
              <Search size={20} aria-hidden="true" />
              <input
                type="search"
                placeholder="Search calculators — try “snowball” or “mortgage”"
                aria-label="Search calculators"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <a className="btn btn-sm" href="#calculators">Browse</a>
            </div>
            <div className="hero-note">
              <span><Check size={15} aria-hidden="true" /> Math shown openly</span>
              <span><Check size={15} aria-hidden="true" /> Runs in your browser</span>
              <span><Check size={15} aria-hidden="true" /> Downloadable schedules</span>
            </div>
          </div>
          <div className="hero-card">
            <h3>What extra principal can do</h3>
            <p className="small" style={{ color: '#93a8c2' }}>
              Example: $340,000 mortgage at 6.75%, 28 years left
            </p>
            <div className="hero-stat"><span>Extra payment</span><b>$300/mo</b></div>
            <div className="hero-stat"><span>Interest saved</span><b>≈ $129,000</b></div>
            <div className="hero-stat"><span>Mortgage-free</span><b>≈ 7 years early</b></div>
            <Link
              className="btn"
              style={{ marginTop: 18 }}
              href="/calculators/mortgage-extra-payment-calculator/"
            >
              Try it with your numbers <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>

      <section id="calculators">
        <div className="wrap">
          <div className="section-head">
            <h2>All calculators</h2>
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
