'use client';

// Dedicated print-only calculation report. Hidden on screen; @media print
// hides the whole site UI and shows only this document, so Print produces
// a clean report instead of a printout of the calculator page.
import { useEffect, useState } from 'react';
import type { Calculator as CalculatorDef, CalcField } from '@/lib/content';
import type { CalcResult, ChartSeries } from '@/lib/compute';
import { money, type Debt } from '@/lib/finance';
import { BRAND, TAGLINE } from '@/lib/site';
import { LogoMark } from './icons';

function formatInput(f: CalcField, v: number): string {
  if (!Number.isFinite(v)) return '—';
  if (f.format === 'money') return money(v, !Number.isInteger(v));
  if (f.format === 'percent') return `${v}%`;
  return `${v.toLocaleString('en-US')}${f.suffix ? ` ${f.suffix}` : ''}`;
}

// Screen chart colors are tuned for the dark panel; darken for paper.
const printColor = (c: string) =>
  c.toLowerCase() === '#2fe0a0' ? '#00915f' : c.toLowerCase() === '#f5a623' ? '#c77400' : c;

export default function PrintReport({
  calc,
  numeric,
  debts,
  result,
}: {
  calc: CalculatorDef;
  numeric: Record<string, number>;
  debts: Debt[] | null;
  result: CalcResult;
}) {
  const [generated, setGenerated] = useState('');
  useEffect(() => {
    setGenerated(
      new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
    );
  }, []);

  const totalBalance = debts?.reduce((s, d) => s + (d.balance || 0), 0) ?? 0;
  const totalMinimum = debts?.reduce((s, d) => s + (d.balance > 0 ? d.minPayment || 0 : 0), 0) ?? 0;

  return (
    <div className="print-report" aria-hidden="true">
      {/* Header/footer are position:fixed in print CSS, so Chrome pins
          them to the top/bottom of EVERY page (a table tfoot instead
          follows the end of the content and floats mid-page on a short
          last page). The frame table's thead/tfoot hold empty spacers of
          exactly the header/footer height, reserving that space on every
          page so content never slides underneath them. */}
      <header className="pr-head">
        <div className="pr-brand">
          <LogoMark />
          <span className="pr-brand-name">
            {BRAND}
            <small>{TAGLINE}</small>
          </span>
        </div>
        <div className="pr-head-meta">
          <span className="pr-head-kicker">Calculation report</span>
          {generated && <span>Generated {generated}</span>}
        </div>
      </header>
      <footer className="pr-foot">
        <p>
          <strong>{BRAND}</strong> · debtvia.vercel.app — free loan &amp; debt payoff calculators.
          Run this calculation again anytime with your own numbers.
        </p>
        <p>
          Educational estimate only, based on the inputs above and standard amortization formulas.
          It is not financial advice; actual lender figures may differ due to fees, taxes,
          variable rates and payment timing.
        </p>
      </footer>
      <table className="pr-frame">
        <thead>
          <tr>
            <td><div className="pr-head-space" /></td>
          </tr>
        </thead>
        <tfoot>
          <tr>
            <td><div className="pr-foot-space" /></td>
          </tr>
        </tfoot>
        <tbody>
          <tr>
            <td>
      <h1 className="pr-title">{calc.name} Report</h1>
      <p className="pr-lead">{calc.tagline}</p>

      <section className="pr-section">
        <h2>Your inputs</h2>
        {calc.fields.length > 0 && (
          <dl className="pr-inputs">
            {calc.fields.map((f) => (
              <div className="pr-input" key={f.id}>
                <dt>{f.label}</dt>
                <dd>{formatInput(f, numeric[f.id])}</dd>
              </div>
            ))}
          </dl>
        )}
        {debts && debts.length > 0 && (
          <table className="pr-table pr-debts">
            <thead>
              <tr>
                <th>Debt</th>
                <th>Balance</th>
                <th>APR</th>
                <th>Minimum / month</th>
              </tr>
            </thead>
            <tbody>
              {debts.map((d, i) => (
                <tr key={i}>
                  <td>{d.name || `Debt ${i + 1}`}</td>
                  <td>{money(d.balance || 0, !Number.isInteger(d.balance))}</td>
                  <td>{d.apr}%</td>
                  <td>{money(d.minPayment || 0, !Number.isInteger(d.minPayment))}</td>
                </tr>
              ))}
              <tr className="pr-total-row">
                <td>Total ({debts.length} debts)</td>
                <td>{money(totalBalance)}</td>
                <td>—</td>
                <td>{money(totalMinimum)}</td>
              </tr>
            </tbody>
          </table>
        )}
      </section>

      {!result.ok ? (
        <section className="pr-section">
          <h2>Your result</h2>
          <div className="pr-error">{result.error}</div>
          <p className="pr-note">
            No result could be calculated from the inputs above. Adjust the numbers on{' '}
            {BRAND} and print the report again.
          </p>
        </section>
      ) : (
        <>
          <section className="pr-section">
            <h2>Your result</h2>
            <div className="pr-headline">
              <span className="pr-headline-label">{result.headlineLabel}</span>
              <span className="pr-headline-num">{result.headline}</span>
              {result.headlineSub && <span className="pr-headline-sub">{result.headlineSub}</span>}
            </div>
            <div className="pr-boxes">
              {result.boxes.map((b) => (
                <div className={`pr-box ${b.cls || ''}`} key={b.k}>
                  <span className="pr-box-k">{b.k}</span>
                  <span className="pr-box-v">{b.v}</span>
                  {b.s && <span className="pr-box-s">{b.s}</span>}
                </div>
              ))}
            </div>
            {result.verdict && (
              <p className={`pr-verdict ${result.verdict.type}`}>{result.verdict.text}</p>
            )}
          </section>

          {result.chart && (
            <section className="pr-section pr-chart-section">
              <h2>{result.chart.title}</h2>
              <PrintChart series={result.chart.series} />
            </section>
          )}

          {result.table && (
            <section className="pr-section">
              <h2>{result.table.title}</h2>
              {result.table.sub && (
                <p className="pr-note">{result.table.sub.replace(/\s*— scroll.*$/, '.').replace(/\s*Print the report.*$/, '')}</p>
              )}
              <table className="pr-table">
                <thead>
                  <tr>
                    {result.table.head.map((h) => (
                      <th key={h}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {result.table.rows.map((r, i) => (
                    <tr key={i}>
                      {r.map((c, j) => (
                        <td key={j}>{c}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}
        </>
      )}

      <section className="pr-section pr-method">
        <h2>How it is calculated</h2>
        <p className="pr-formula">{calc.formula}</p>
      </section>

            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

function PrintChart({ series }: { series: ChartSeries[] }) {
  const W = 720;
  const H = 215;
  const PAD = { l: 10, r: 10, t: 22, b: 30 };
  const all = series.flatMap((s) => s.points);
  const maxX = Math.max(...all.map((p) => p.x), 1);
  const maxY = Math.max(...all.map((p) => p.y), 1);
  const X = (x: number) => PAD.l + (x / maxX) * (W - PAD.l - PAD.r);
  const Y = (y: number) => H - PAD.b - (y / maxY) * (H - PAD.t - PAD.b);
  const years = Math.max(1, Math.round(maxX / 12));

  return (
    <div className="pr-chart">
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="Balance over time chart">
        {[0.25, 0.5, 0.75].map((f) => (
          <line
            key={f}
            x1={PAD.l}
            y1={PAD.t + f * (H - PAD.t - PAD.b)}
            x2={W - PAD.r}
            y2={PAD.t + f * (H - PAD.t - PAD.b)}
            stroke="#dde5dd"
            strokeDasharray="3 6"
          />
        ))}
        <line x1={PAD.l} y1={H - PAD.b} x2={W - PAD.r} y2={H - PAD.b} stroke="#b9c6b9" />
        {series.map((s) => {
          const step = Math.ceil(s.points.length / 120);
          const pts = s.points.filter((_, i) => i % step === 0 || i === s.points.length - 1);
          const line = pts
            .map((p, i) => `${i ? 'L' : 'M'}${X(p.x).toFixed(1)},${Y(p.y).toFixed(1)}`)
            .join(' ');
          const last = pts[pts.length - 1];
          const color = printColor(s.color);
          return (
            <g key={s.label}>
              <path
                d={line}
                fill="none"
                stroke={color}
                strokeWidth="2.6"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              <circle cx={X(last.x)} cy={Y(last.y)} r="4" fill={color} stroke="#fff" strokeWidth="1.6" />
            </g>
          );
        })}
        <text x={PAD.l} y={H - 8} fill="#54657e" fontSize="13">Now</text>
        <text x={W - PAD.r} y={H - 8} fill="#54657e" fontSize="13" textAnchor="end">
          {years} year{years === 1 ? '' : 's'}
        </text>
        <text x={PAD.l} y="14" fill="#54657e" fontSize="13">{money(maxY)}</text>
      </svg>
      <div className="pr-legend">
        {series.map((s) => (
          <span key={s.label}>
            <i style={{ background: printColor(s.color) }} />
            {s.label}
          </span>
        ))}
      </div>
    </div>
  );
}
