'use client';

import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { Bookmark, Check, Link2, Plus, Printer, Trash2, TriangleAlert } from 'lucide-react';
import type { Calculator as CalculatorDef } from '@/lib/content';
import { COMPUTE, type ChartSeries } from '@/lib/compute';
import { money, clampPercent, MAX_PERCENT, type Debt } from '@/lib/finance';
import { useAuth } from './AuthProvider';
import PrintReport from './PrintReport';
import { useI18n } from '@/lib/i18n';
import { loadLocalInputs, recordRecentCalculator, saveLocalInputs } from '@/lib/local';
import { AdSlot } from './AdBanner';

export default function Calculator({
  calc,
  defaultDebts,
}: {
  calc: CalculatorDef;
  defaultDebts?: Debt[];
}) {
  const { registerCurrent, saveCurrent } = useAuth();
  const { t, fieldLabel } = useI18n();
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(calc.fields.map((f) => [f.id, String(f.def)])),
  );
  const [debts, setDebts] = useState<Debt[] | null>(() =>
    defaultDebts ? structuredClone(defaultDebts) : null,
  );
  const [copyLabel, setCopyLabel] = useState<string | null>(null);
  const [percentWarnings, setPercentWarnings] = useState<Record<string, string>>({});
  const [debtAprWarning, setDebtAprWarning] = useState('');
  const hydrated = useRef(false);
  const layoutRef = useRef<HTMLDivElement>(null);

  // Both blocks stick on desktop. A block shorter than the viewport
  // sticks under the header (top:92px); a taller block sticks by its
  // bottom edge instead, so its end stays reachable while the other
  // column scrolls. Whichever block is shorter therefore stays in view.
  useEffect(() => {
    const layout = layoutRef.current;
    if (!layout) return;
    const panels = Array.from(
      layout.querySelectorAll<HTMLElement>('.inputs-panel,.results-panel'),
    );
    const apply = () => {
      const desktop = window.matchMedia('(min-width: 861px)').matches;
      for (const panel of panels) {
        panel.style.top = desktop
          ? `${Math.min(92, window.innerHeight - panel.offsetHeight - 24)}px`
          : '';
      }
    };
    apply();
    const observer = new ResizeObserver(apply);
    panels.forEach((panel) => observer.observe(panel));
    window.addEventListener('resize', apply);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', apply);
    };
  }, []);

  // Restore after mount (keeps statically generated HTML identical for
  // every visitor). Precedence: shared-link URL params > inputs saved
  // on this device last visit > defaults. A reopened saved calculation
  // (debtvia-restore-debts) wins over locally saved debts.
  useEffect(() => {
    recordRecentCalculator(calc.slug);
    const local = loadLocalInputs(calc.slug);
    const params = new URLSearchParams(window.location.search);
    setValues((prev) => {
      const next = { ...prev };
      for (const f of calc.fields) {
        const fromLocal = local?.values?.[f.id];
        if (typeof fromLocal === 'string' && fromLocal !== '') next[f.id] = fromLocal;
        const fromUrl = parseFloat(params.get(f.id) ?? '');
        if (Number.isFinite(fromUrl)) next[f.id] = String(fromUrl);
        // Percent fields never restore above 100 (old links / saved inputs).
        if (f.format === 'percent') {
          const v = parseFloat(next[f.id]);
          if (Number.isFinite(v)) next[f.id] = String(clampPercent(v));
        }
      }
      return next;
    });
    if (defaultDebts) {
      let restored: unknown = null;
      try {
        restored = JSON.parse(localStorage.getItem('debtvia-restore-debts') || 'null');
        localStorage.removeItem('debtvia-restore-debts');
      } catch { /* ignore */ }
      const cleanDebts = (list: Debt[]) =>
        list.map((d) => ({ ...d, apr: clampPercent(Number(d.apr) || 0) }));
      if (Array.isArray(restored) && restored.length) setDebts(cleanDebts(restored as Debt[]));
      else if (Array.isArray(local?.debts) && local.debts.length) setDebts(cleanDebts(local.debts as Debt[]));
    }
    hydrated.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-save inputs on this device (debounced) so a revisit picks up
  // exactly where the visitor left off — no account, no server.
  useEffect(() => {
    if (!hydrated.current) return;
    const timer = setTimeout(() => saveLocalInputs(calc.slug, values, debts), 400);
    return () => clearTimeout(timer);
  }, [calc.slug, values, debts]);

  const numeric = useMemo(
    () => Object.fromEntries(calc.fields.map((f) => [f.id, parseFloat(values[f.id])])),
    [calc.fields, values],
  );

  const result = useMemo(
    () => COMPUTE[calc.slug](numeric, debts),
    [calc.slug, numeric, debts],
  );

  // Shareable URL + current calculation for the Save button.
  useEffect(() => {
    if (!hydrated.current) return;
    const qs = new URLSearchParams();
    const langParam = new URLSearchParams(window.location.search).get('lang');
    if (langParam) qs.set('lang', langParam);
    for (const f of calc.fields) {
      if (numeric[f.id] !== f.def && Number.isFinite(numeric[f.id])) {
        qs.set(f.id, String(numeric[f.id]));
      }
    }
    const query = qs.toString();
    window.history.replaceState(null, '', query ? `?${query}` : window.location.pathname);
    if (result.ok) {
      registerCurrent({
        slug: calc.slug,
        calculatorName: calc.name,
        inputs: numeric,
        debts: debts ? structuredClone(debts) : null,
        headline: result.headline,
        headlineSub: result.headlineSub || '',
        url: window.location.pathname + (query ? `?${query}` : ''),
      });
    }
  }, [calc, numeric, debts, result, registerCurrent]);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopyLabel('Link copied');
    } catch {
      setCopyLabel('Copy the URL from your browser');
    }
    setTimeout(() => setCopyLabel(null), 2200);
  };

  return (
    <>
      <div className="calc-layout" ref={layoutRef}>
        <div className="panel inputs-panel">
          <h2>{t('yourNumbers')}</h2>
          <p className="panel-sub">Results update instantly as you type or drag.</p>
          <div>
            {calc.fields.map((f) => {
              const value = numeric[f.id];
              const clamped = Math.min(f.max, Math.max(f.min, Number.isFinite(value) ? value : f.min));
              const fill = ((clamped - f.min) / (f.max - f.min)) * 100;
              const prefix = f.format === 'money' ? '$' : '';
              const suffix = f.format === 'percent' ? '%' : f.suffix || '';
              return (
                <div className="field" key={f.id}>
                  <div className="field-head">
                    <label htmlFor={`in-${f.id}`}>{fieldLabel(f.label)}</label>
                    <div className="input-wrap">
                      {prefix && <span className="prefix">{prefix}</span>}
                      <input
                        id={`in-${f.id}`}
                        type="number"
                        inputMode="decimal"
                        step={f.step}
                        min={f.format === 'percent' ? 0 : undefined}
                        max={f.format === 'percent' ? MAX_PERCENT : undefined}
                        value={values[f.id]}
                        onChange={(e) => {
                          const raw = e.target.value;
                          if (f.format === 'percent') {
                            const num = parseFloat(raw);
                            if (Number.isFinite(num) && (num > MAX_PERCENT || num < 0)) {
                              const clamped = clampPercent(num);
                              setValues((v) => ({ ...v, [f.id]: String(clamped) }));
                              setPercentWarnings((w) => ({
                                ...w,
                                [f.id]: num > MAX_PERCENT
                                  ? `Maximum is ${MAX_PERCENT}% — value set to ${MAX_PERCENT}%.`
                                  : 'Minimum is 0% — value set to 0%.',
                              }));
                              return;
                            }
                            setPercentWarnings((w) => ({ ...w, [f.id]: '' }));
                          }
                          setValues((v) => ({ ...v, [f.id]: raw }));
                        }}
                      />
                      {suffix && <span className="suffix">{suffix}</span>}
                    </div>
                  </div>
                  <input
                    type="range"
                    min={f.min}
                    max={f.format === 'percent' ? Math.min(f.max, MAX_PERCENT) : f.max}
                    step={f.step}
                    value={clamped}
                    aria-label={`${f.label} slider`}
                    style={{ '--fill': `${fill}%` } as CSSProperties}
                    onChange={(e) => setValues((v) => ({ ...v, [f.id]: e.target.value }))}
                  />
                  {percentWarnings[f.id]
                    ? <div className="hint" role="alert" style={{ color: '#e5484d', fontWeight: 600 }}>{percentWarnings[f.id]}</div>
                    : f.hint && <div className="hint">{f.hint}</div>}
                </div>
              );
            })}

            {debts && (
              <>
                <div>
                  {debts.map((d, i) => (
                    <div className="debt-row" key={i}>
                      <div className="debt-row-head">
                        <input
                          type="text"
                          maxLength={40}
                          value={d.name}
                          aria-label="Debt name"
                          onChange={(e) =>
                            setDebts((prev) => prev!.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))
                          }
                        />
                        <button
                          type="button"
                          className="icon-btn"
                          aria-label={`Remove ${d.name}`}
                          data-tooltip="Remove debt"
                          onClick={() => setDebts((prev) => prev!.filter((_, j) => j !== i))}
                        >
                          <Trash2 size={16} strokeWidth={2} aria-hidden="true" />
                        </button>
                      </div>
                      <div className="debt-fields">
                        <div>
                          <label>{t('balance')}</label>
                          <div className="input-wrap">
                            <span className="prefix">$</span>
                            <input
                              type="number"
                              inputMode="decimal"
                              value={d.balance}
                              onChange={(e) =>
                                setDebts((prev) => prev!.map((x, j) => (j === i ? { ...x, balance: parseFloat(e.target.value) || 0 } : x)))
                              }
                            />
                          </div>
                        </div>
                        <div>
                          <label>APR</label>
                          <div className="input-wrap">
                            <input
                              type="number"
                              inputMode="decimal"
                              step="0.1"
                              min={0}
                              max={MAX_PERCENT}
                              value={d.apr}
                              onChange={(e) => {
                                const num = parseFloat(e.target.value) || 0;
                                if (num > MAX_PERCENT || num < 0) {
                                  setDebtAprWarning(`APR maximum is ${MAX_PERCENT}% — value set to ${clampPercent(num)}%.`);
                                } else {
                                  setDebtAprWarning('');
                                }
                                setDebts((prev) => prev!.map((x, j) => (j === i ? { ...x, apr: clampPercent(num) } : x)));
                              }}
                            />
                            <span className="suffix">%</span>
                          </div>
                        </div>
                        <div>
                          <label>Minimum / mo</label>
                          <div className="input-wrap">
                            <span className="prefix">$</span>
                            <input
                              type="number"
                              inputMode="decimal"
                              value={d.minPayment}
                              onChange={(e) =>
                                setDebts((prev) => prev!.map((x, j) => (j === i ? { ...x, minPayment: parseFloat(e.target.value) || 0 } : x)))
                              }
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                {debtAprWarning && (
                  <div className="hint" role="alert" style={{ color: '#e5484d', fontWeight: 600, marginBottom: 10 }}>
                    {debtAprWarning}
                  </div>
                )}
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() =>
                    setDebts((prev) => [
                      ...(prev ?? []),
                      { name: `Debt ${(prev?.length ?? 0) + 1}`, balance: 1000, apr: 19.99, minPayment: 40 },
                    ])
                  }
                >
                  <Plus size={16} strokeWidth={2} aria-hidden="true" /> Add a debt
                </button>
              </>
            )}

            {!result.ok && (
              <div className="error-box show" role="alert">{result.error}</div>
            )}
          </div>
        </div>

        <div className="panel results-panel" aria-live="polite">
          <h2>{t('yourResult')}</h2>
          <p className="panel-sub">Estimate based on your numbers.</p>
          <div className="headline-label">{result.ok ? result.headlineLabel : 'Result'}</div>
          <div className="headline-num">{result.ok ? result.headline : '—'}</div>
          <div className="headline-sub">{result.ok ? result.headlineSub : ''}</div>
          {result.ok && (
            <>
              <div className="result-grid">
                {result.boxes.map((b) => (
                  <div className={`result-box ${b.cls || ''}`} key={b.k}>
                    <div className="k">{b.k}</div>
                    <div className="v">{b.v}</div>
                    {b.s && <div className="s">{b.s}</div>}
                  </div>
                ))}
              </div>
              {result.verdict && (
                <div className={`verdict ${result.verdict.type}`}>
                  {result.verdict.type === 'good'
                    ? <Check size={19} strokeWidth={2.2} aria-hidden="true" />
                    : <TriangleAlert size={19} strokeWidth={2.2} aria-hidden="true" />}
                  <span>{result.verdict.text}</span>
                </div>
              )}
              {result.chart && <Chart title={result.chart.title} series={result.chart.series} />}
            </>
          )}
          <div className="result-actions">
            <button type="button" className="btn btn-sm" onClick={saveCurrent}>
              <Bookmark size={16} strokeWidth={2} aria-hidden="true" /> {t('saveCalc')}
            </button>
            <button type="button" className="btn btn-sm btn-dark" onClick={copyLink}>
              <Link2 size={16} strokeWidth={2} aria-hidden="true" /> {copyLabel || t('copyLink')}
            </button>
            <button type="button" className="btn btn-sm btn-dark" onClick={() => window.print()}>
              <Printer size={16} strokeWidth={2} aria-hidden="true" /> {t('printReport')}
            </button>
          </div>
        </div>
      </div>

      {/* Leaderboard sits OUTSIDE and above the payoff schedule
          panel (never inside it); on the refinance calculators,
          which have no schedule, it stays right after the result
          block. One slot only, so it never remounts/reloads when
          the schedule appears or disappears while typing. */}
      <div style={{ marginTop: 28 }}>
        <AdSlot kind="leaderboard" />
      </div>

      {result.ok && result.table && (
        <div className="panel" style={{ marginTop: 22 }}>
          <h2>{result.table.title}</h2>
          <p className="panel-sub">{result.table.sub || ''}</p>
          <div className="table-wrap schedule-scroll" tabIndex={0} aria-label={`${result.table.title} — scrollable table`}>
            <table>
              <thead>
                <tr>{result.table.head.map((h) => <th key={h}>{h}</th>)}</tr>
              </thead>
              <tbody>
                {result.table.rows.map((r, i) => (
                  <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <PrintReport calc={calc} numeric={numeric} debts={debts} result={result} />
    </>
  );
}

function Chart({ title, series }: { title: string; series: ChartSeries[] }) {
  const W = 560;
  const H = 210;
  const PAD = { l: 8, r: 8, t: 14, b: 26 };
  const all = series.flatMap((s) => s.points);
  const maxX = Math.max(...all.map((p) => p.x), 1);
  const maxY = Math.max(...all.map((p) => p.y), 1);
  const X = (x: number) => PAD.l + (x / maxX) * (W - PAD.l - PAD.r);
  const Y = (y: number) => H - PAD.b - (y / maxY) * (H - PAD.t - PAD.b);
  const years = Math.max(1, Math.round(maxX / 12));

  return (
    <div className="chart-box">
      <div className="k">{title}</div>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={title}>
        <defs>
          {series.map((s, i) => (
            <linearGradient key={s.label} id={`chart-fill-${i}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={s.color} stopOpacity="0.32" />
              <stop offset="100%" stopColor={s.color} stopOpacity="0" />
            </linearGradient>
          ))}
        </defs>
        {[0.25, 0.5, 0.75].map((f) => (
          <line
            key={f}
            x1={PAD.l} y1={PAD.t + f * (H - PAD.t - PAD.b)}
            x2={W - PAD.r} y2={PAD.t + f * (H - PAD.t - PAD.b)}
            stroke="rgba(255,255,255,.08)" strokeDasharray="3 6"
          />
        ))}
        <line x1={PAD.l} y1={H - PAD.b} x2={W - PAD.r} y2={H - PAD.b} stroke="rgba(255,255,255,.18)" />
        {series.map((s, si) => {
          const step = Math.ceil(s.points.length / 90);
          const pts = s.points.filter((_, i) => i % step === 0 || i === s.points.length - 1);
          const line = pts.map((p, i) => `${i ? 'L' : 'M'}${X(p.x).toFixed(1)},${Y(p.y).toFixed(1)}`).join(' ');
          const area = `${line} L${X(pts[pts.length - 1].x).toFixed(1)},${H - PAD.b} L${X(pts[0].x).toFixed(1)},${H - PAD.b} Z`;
          const last = pts[pts.length - 1];
          return (
            <g key={s.label}>
              <path d={area} fill={`url(#chart-fill-${si})`} />
              <path
                className="chart-line" pathLength={1} d={line} fill="none" stroke={s.color}
                strokeWidth="2.8" strokeLinejoin="round" strokeLinecap="round"
              />
              <circle cx={X(last.x)} cy={Y(last.y)} r="4.5" fill={s.color} stroke="#0d1f3a" strokeWidth="2" />
            </g>
          );
        })}
        <text x={PAD.l} y={H - 6} fill="#93a8c2" fontSize="12">Now</text>
        <text x={W - PAD.r} y={H - 6} fill="#93a8c2" fontSize="12" textAnchor="end">
          {years} year{years === 1 ? '' : 's'}
        </text>
        <text x={PAD.l} y="12" fill="#93a8c2" fontSize="12">{money(maxY)}</text>
      </svg>
      <div className="legend">
        {series.map((s) => (
          <span key={s.label}>
            <i style={{ background: s.color }} />
            {s.label}
          </span>
        ))}
      </div>
    </div>
  );
}
